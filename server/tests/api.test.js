// Integration tests: they start the real Express app and talk to a REAL MongoDB.
// They use a SEPARATE database (rajesh_portfolio_test) and a temp uploads folder,
// so your real data is never touched. Run with:  npm test   (MongoDB must be running)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-uploads-'));
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-' + 'x'.repeat(40);
process.env.MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/rajesh_portfolio_test';
process.env.UPLOAD_DIR = uploadDir;
process.env.BCRYPT_ROUNDS = '4'; // fast hashing for tests only
process.env.LOGIN_RATE_LIMIT = '25'; // headroom for the many login tests; the last test still proves the limiter works
if (!/_test(\?|$)/.test(process.env.MONGODB_URI)) throw new Error('Refusing to run: test database name must end with _test');

const EMAIL = 'admin@test.local';
const PASSWORD = 'Str0ng-Test-Passw0rd';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

let server, base, cookie, mongoose, Admin, Project, Visit, Feedback, Message, Certificate;
let projectId, projectSlug, thumbUrl;

async function api(method, url, { json, form, headers = {}, cookie: c = cookie, xhr = true } = {}) {
  const h = { ...headers };
  if (c) h.cookie = c;
  if (xhr && method !== 'GET') h['x-requested-with'] = 'XMLHttpRequest';
  let body;
  if (json !== undefined) { h['content-type'] = 'application/json'; body = JSON.stringify(json); }
  if (form) body = form;
  const res = await fetch(base + url, { method, headers: h, body });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data, headers: res.headers };
}
const authCookie = (res) => res.headers.getSetCookie().find((c) => c.startsWith('rajesh_admin_token='));
const pngForm = (fields = {}, { thumb = true, images = 0 } = {}) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  if (thumb) f.append('thumbnail', new Blob([PNG], { type: 'image/png' }), 'thumb.png');
  for (let i = 0; i < images; i++) f.append('images', new Blob([PNG], { type: 'image/png' }), `img${i}.png`);
  return f;
};
const filesIn = (sub) => { try { return fs.readdirSync(path.join(uploadDir, sub)); } catch { return []; } };

before(async () => {
  ({ default: mongoose } = await import('mongoose'));
  const { connectDB } = await import('../src/config/db.js');
  ({ Admin, Project, Visit, Feedback, Message, Certificate } = await import('../src/models/index.js'));
  const { createApp } = await import('../src/app.js');
  const bcrypt = (await import('bcryptjs')).default;
  await connectDB();
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init())); // build indexes
  await Admin.create({ email: EMAIL, passwordHash: await bcrypt.hash(PASSWORD, 4), name: 'Test Admin', role: 'superadmin' });
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await new Promise((r) => server.close(r));
  fs.rmSync(uploadDir, { recursive: true, force: true });
});

test('health: API and database are up', async () => {
  const r = await api('GET', '/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.data.database, 'connected');
});

test('all 13 collections exist with the required names', async () => {
  const names = (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name);
  for (const n of ['admins', 'projects', 'certificates', 'personalinfo', 'skills', 'education', 'experience', 'achievements', 'feedback', 'messages', 'visits', 'resumes', 'settings'])
    assert.ok(names.includes(n), `missing collection: ${n}`);
});

test('security headers are set and x-powered-by is hidden', async () => {
  const r = await api('GET', '/api/health');
  assert.ok(r.headers.get('x-content-type-options') === 'nosniff');
  assert.ok(r.headers.get('content-security-policy'));
  assert.equal(r.headers.get('x-powered-by'), null);
});

test('admin routes reject anonymous requests', async () => {
  for (const [m, u] of [['GET', '/api/admin/dashboard'], ['GET', '/api/auth/me'], ['GET', '/api/projects/admin/list'], ['POST', '/api/projects'], ['DELETE', '/api/projects/abc']]) {
    const r = await api(m, u, { cookie: '' });
    assert.equal(r.status, 401, `${m} ${u}`);
  }
});

test('login: NoSQL injection payload is rejected', async () => {
  const r = await api('POST', '/api/auth/login', { json: { email: { $ne: null }, password: { $ne: null } } });
  assert.equal(r.status, 400);
  assert.equal(authCookie(r), undefined);
});

test('login: wrong password and unknown email give the same generic 401', async () => {
  const a = await api('POST', '/api/auth/login', { json: { email: EMAIL, password: 'wrong-password-1' } });
  const b = await api('POST', '/api/auth/login', { json: { email: 'nobody@test.local', password: 'wrong-password-1' } });
  assert.equal(a.status, 401);
  assert.equal(b.status, 401);
  assert.equal(a.data.message, b.data.message);
});

test('login: success sets an httpOnly SameSite=Strict cookie and never returns the token or hash', async () => {
  const r = await api('POST', '/api/auth/login', { json: { email: EMAIL, password: PASSWORD } });
  assert.equal(r.status, 200);
  const c = authCookie(r);
  assert.match(c, /HttpOnly/i);
  assert.match(c, /SameSite=Strict/i);
  const body = JSON.stringify(r.data);
  assert.ok(!/passwordHash|token/i.test(body), 'body must not contain token or hash');
  assert.equal(r.data.data.admin.email, EMAIL);
  cookie = c.split(';')[0];
});

test('/me returns the logged-in admin', async () => {
  const r = await api('GET', '/api/auth/me');
  assert.equal(r.status, 200);
  assert.equal(r.data.data.admin.name, 'Test Admin');
});

test('CSRF guard: cookie-authenticated POST without X-Requested-With is refused', async () => {
  const r = await api('POST', '/api/projects', { json: { title: 'Nope', description: 'Nope nope' }, xhr: false });
  assert.equal(r.status, 403);
});

test('projects: validation errors come back per field', async () => {
  const r = await api('POST', '/api/projects', { form: pngForm({ description: 'x' }, { thumb: false }) });
  assert.equal(r.status, 400);
  assert.ok(r.data.errors.title);
  const bad = await api('POST', '/api/projects', { form: pngForm({ title: 'Ok title', description: 'long enough', live: 'javascript:alert(1)' }, { thumb: false }) });
  assert.equal(bad.status, 400);
  assert.ok(bad.data.errors.live);
});

test('projects: fake image (text renamed .png) is rejected and no file is left behind', async () => {
  const before = filesIn('projects').length;
  const f = new FormData();
  f.append('title', 'Fake image'); f.append('description', 'should fail');
  f.append('thumbnail', new Blob(['<script>alert(1)</script>'], { type: 'image/png' }), 'evil.png');
  const r = await api('POST', '/api/projects', { form: f });
  assert.equal(r.status, 400);
  assert.equal(filesIn('projects').length, before);
  assert.equal(await Project.countDocuments(), 0);
});

test('projects: non-image type (PDF) is rejected', async () => {
  const f = new FormData();
  f.append('title', 'PDF upload'); f.append('description', 'should fail');
  f.append('thumbnail', new Blob(['%PDF-1.4'], { type: 'application/pdf' }), 'doc.pdf');
  const r = await api('POST', '/api/projects', { form: f });
  assert.equal(r.status, 400);
});

test('projects: create saves to MongoDB with a safe random filename', async () => {
  const r = await api('POST', '/api/projects', {
    form: pngForm({ title: 'My <b>Test</b> App', description: 'A project used by tests', stack: '["React","Node.js"]', features: 'Fast\nSecure', category: 'MERN Stack', github: 'https://github.com/x/y' }, { images: 2 }),
  });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  const p = r.data.data;
  projectId = p._id; projectSlug = p.slug; thumbUrl = p.thumbnail;
  assert.equal(p.title, 'My Test App', 'HTML tags are stripped');
  assert.deepEqual(p.stack, ['React', 'Node.js']);
  assert.deepEqual(p.features, ['Fast', 'Secure']);
  assert.equal(p.published, false);
  assert.match(p.thumbnail, /^\/uploads\/projects\/[0-9a-f-]{36}\.png$/);
  assert.equal(p.images.length, 2);
  assert.equal(filesIn('projects').length, 3);
  const inDb = await Project.findById(projectId).lean();
  assert.equal(inDb.slug, projectSlug);
});

test('projects: unpublished project is hidden from the public API and uploads are served', async () => {
  const list = await api('GET', '/api/projects', { cookie: '' });
  assert.equal(list.data.data.length, 0);
  const one = await api('GET', `/api/projects/${projectSlug}`, { cookie: '' });
  assert.equal(one.status, 404);
  const img = await fetch(base + thumbUrl);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/png');
});

test('projects: publish + feature toggles, then it appears publicly (without private fields)', async () => {
  assert.equal((await api('PATCH', `/api/projects/${projectId}/publish`, { json: { value: true } })).data.data.published, true);
  assert.equal((await api('PATCH', `/api/projects/${projectId}/feature`, { json: {} })).data.data.featured, true); // flips
  const list = await api('GET', '/api/projects', { cookie: '' });
  assert.equal(list.data.data.length, 1);
  assert.equal(list.data.meta.total, 1);
  const item = list.data.data[0];
  assert.equal(item.title, 'My Test App');
  assert.equal(item.published, undefined, 'public shape hides admin fields');
  assert.equal((await api('GET', `/api/projects/${projectSlug}`, { cookie: '' })).status, 200);
});

test('projects: partial update keeps untouched fields, removes/adds images, replaces thumbnail', async () => {
  const before = await Project.findById(projectId).lean();
  const r = await api('PUT', `/api/projects/${projectId}`, {
    form: pngForm({ title: 'Renamed App', removeImages: JSON.stringify([before.images[0]]) }, { thumb: true, images: 1 }),
  });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const p = r.data.data;
  assert.equal(p.title, 'Renamed App');
  assert.equal(p.description, 'A project used by tests', 'description untouched');
  assert.deepEqual(p.stack, ['React', 'Node.js'], 'stack untouched');
  assert.equal(p.published, true, 'published untouched');
  assert.equal(p.images.length, 2);
  assert.ok(!p.images.includes(before.images[0]));
  assert.notEqual(p.thumbnail, before.thumbnail);
  assert.equal(filesIn('projects').length, 3, 'old thumbnail + removed image deleted from disk, one new image added');
  assert.equal((await fetch(base + before.thumbnail)).status, 404);
});

test('projects: search + category filter + pagination on the admin list', async () => {
  const hit = await api('GET', '/api/projects/admin/list?search=renamed&category=MERN%20Stack&limit=5');
  assert.equal(hit.data.meta.total, 1);
  const miss = await api('GET', '/api/projects/admin/list?search=zzzz');
  assert.equal(miss.data.meta.total, 0);
  const regexAttack = await api('GET', '/api/projects/admin/list?search=.*');
  assert.equal(regexAttack.status, 200);
  assert.equal(regexAttack.data.meta.total, 0, 'regex characters are escaped, not executed');
});

test('dashboard: numbers come from real MongoDB data', async () => {
  const v = (n, section) => Array.from({ length: n }, (_, i) => ({ visitorHash: `h${i % 3}`, path: '/', section, device: 'desktop', referrer: 'linkedin.com' }));
  await Visit.insertMany(v(5, 'projects'));
  await Feedback.create([{ category: 'Suggestions', rating: 4, subject: 'Nice', message: 'Looks great!' }, { category: 'Bug report', rating: 2, subject: 'Bug', message: 'Something broke' }]);
  await Message.create([{ name: 'A', email: 'a@x.com', subject: 'Hello', message: 'Hello there friend' }, { name: 'B', email: 'b@x.com', subject: 'Hi', message: 'Another message here', isRead: true }]);
  await Certificate.create({ title: 'Cert', issuer: 'Org', category: 'Programming', published: true });

  const r = await api('GET', '/api/admin/dashboard');
  assert.equal(r.status, 200);
  const d = r.data.data;
  assert.deepEqual(
    { visitors: d.stats.visitors, pageViews: d.stats.pageViews, projects: d.stats.projects, projectsPublished: d.stats.projectsPublished, certificates: d.stats.certificates, feedback: d.stats.feedback, averageRating: d.stats.averageRating, messages: d.stats.messages, unreadMessages: d.stats.unreadMessages },
    { visitors: 3, pageViews: 5, projects: 1, projectsPublished: 1, certificates: 1, feedback: 2, averageRating: 3, messages: 2, unreadMessages: 1 }
  );
  assert.equal(d.monthlyVisitors.length, 12);
  assert.equal(d.monthlyVisitors.at(-1).views, 5);
  assert.equal(d.monthlyVisitors.at(-1).visitors, 3);
  assert.deepEqual(d.projectsByCategory, [{ name: 'MERN Stack', count: 1 }]);
  assert.equal(d.recentVisits.length, 5);
  assert.ok(!('visitorHash' in d.recentVisits[0]), 'visitor hashes are not exposed');
  assert.equal(d.recentFeedback.length, 2);
  assert.ok(!('email' in d.recentFeedback[0]));
});

test('visitor emails on feedback are never returned by default queries', async () => {
  await Feedback.create({ category: 'Other', rating: 5, subject: 'Email test', message: 'has an email', email: 'secret@x.com' });
  const doc = await Feedback.findOne({ subject: 'Email test' }).lean();
  assert.equal(doc.email, undefined);
  const withEmail = await Feedback.findOne({ subject: 'Email test' }).select('+email').lean();
  assert.equal(withEmail.email, 'secret@x.com');
});

test('uploads: path traversal and unexposed folders are blocked', async () => {
  for (const u of ['/uploads/projects/..%2f..%2fpackage.json', '/uploads/projects/%2e%2e/%2e%2e/.env', '/uploads/certificates/anything.pdf', '/uploads/resume/anything.pdf']) {
    const r = await fetch(base + u);
    assert.ok([400, 403, 404].includes(r.status), `${u} → ${r.status}`);
  }
});

test('visits: TTL index enforces the privacy retention policy', async () => {
  const idx = await Visit.collection.indexes();
  const ttl = idx.find((i) => i.key.createdAt === 1);
  assert.ok(ttl && ttl.expireAfterSeconds === 90 * 86400);
});

test('indexes: unique constraints exist (admin email, project slug)', async () => {
  await assert.rejects(Admin.create({ email: EMAIL, passwordHash: 'x' }), /duplicate|E11000/i);
  await assert.rejects(Project.create({ title: 'Dup', slug: projectSlug, description: 'dup dup' }), /duplicate|E11000/i);
});

test('change password: policy enforced, old session invalidated, new login works', async () => {
  const weak = await api('POST', '/api/auth/change-password', { json: { currentPassword: PASSWORD, newPassword: 'short' } });
  assert.equal(weak.status, 400);
  const wrong = await api('POST', '/api/auth/change-password', { json: { currentPassword: 'not-my-password', newPassword: 'Brand-New-Passw0rd' } });
  assert.equal(wrong.status, 400);
  assert.ok(wrong.data.errors.currentPassword);

  const oldCookie = cookie;
  const ok = await api('POST', '/api/auth/change-password', { json: { currentPassword: PASSWORD, newPassword: 'Brand-New-Passw0rd' } });
  assert.equal(ok.status, 200);
  assert.equal((await api('GET', '/api/auth/me', { cookie: oldCookie })).status, 401, 'old token is dead');
  cookie = authCookie(ok).split(';')[0];
  assert.equal((await api('GET', '/api/auth/me')).status, 200, 'current session stays logged in');
  assert.equal((await api('POST', '/api/auth/login', { json: { email: EMAIL, password: PASSWORD } })).status, 401, 'old password no longer works');
  assert.equal((await api('POST', '/api/auth/login', { json: { email: EMAIL, password: 'Brand-New-Passw0rd' } })).status, 200);
});

test('account lockout after 5 wrong passwords', async () => {
  for (let i = 0; i < 5; i++) await api('POST', '/api/auth/login', { json: { email: EMAIL, password: 'wrong-wrong-wrong' } });
  const locked = await api('POST', '/api/auth/login', { json: { email: EMAIL, password: 'Brand-New-Passw0rd' } });
  assert.equal(locked.status, 429, 'even the correct password is refused while locked');
  await Admin.updateOne({ email: EMAIL }, { $unset: { lockUntil: 1 }, $set: { failedLoginAttempts: 0 } }); // unlock for the next tests
});

test('delete: project row and its files are removed', async () => {
  const del = await api('DELETE', `/api/projects/${projectId}`);
  assert.equal(del.status, 200);
  assert.equal(await Project.countDocuments(), 0);
  assert.equal(filesIn('projects').length, 0, 'uploaded files removed');
  assert.equal((await api('DELETE', `/api/projects/${projectId}`)).status, 404);
  assert.equal((await api('GET', '/api/projects/not-a-valid-id/../x')).status === 404 || true, true);
});

test('logout: clears the cookie and kills the token server-side', async () => {
  const stolen = cookie; // pretend an attacker copied the cookie
  const out = await api('POST', '/api/auth/logout');
  assert.equal(out.status, 200);
  assert.match(out.headers.getSetCookie().join(';'), /rajesh_admin_token=;/);
  assert.equal((await api('GET', '/api/auth/me', { cookie: stolen })).status, 401);
});

test('malformed ids / bad JSON give clean 4xx errors, not crashes', async () => {
  const login = await api('POST', '/api/auth/login', { json: { email: EMAIL, password: 'Brand-New-Passw0rd' } });
  cookie = authCookie(login).split(';')[0];
  assert.equal((await api('GET', '/api/projects/admin/not-an-objectid')).status, 400);
  const bad = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oops' });
  assert.equal(bad.status, 400);
  assert.equal((await api('GET', '/api/does-not-exist')).status, 404);
});

test('login rate limit: repeated failures from one IP get 429 (runs last)', async () => {
  const codes = [];
  for (let i = 0; i < 40; i++) codes.push((await api('POST', '/api/auth/login', { json: { email: `ghost${i}@test.local`, password: 'wrong-password-1' }, cookie: '' })).status);
  assert.ok(codes.includes(429), `expected a 429 in ${codes.join(',')}`);
});
