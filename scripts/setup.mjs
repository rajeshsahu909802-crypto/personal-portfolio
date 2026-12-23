// One-command environment setup + health check for your laptop (Windows / macOS / Linux).
//   node scripts/setup.mjs          → creates server/.env (random JWT secret) and .env if missing, then runs the checks
//   node scripts/setup.mjs --check  → only runs the checks, changes nothing
// It never overwrites an existing .env file.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverEnv = path.join(root, 'server', '.env');
const rootEnv = path.join(root, '.env');
const checkOnly = process.argv.includes('--check');
let problems = 0;
const ok = (m) => console.log(`  ✔ ${m}`);
const bad = (m, fix) => { problems++; console.log(`  ✖ ${m}${fix ? `\n      → ${fix}` : ''}`); };

console.log('\nRajesh.dev environment check\n');

// 1) Node version
const [major, minor] = process.versions.node.split('.').map(Number);
major > 18 || (major === 18 && minor >= 18) ? ok(`Node ${process.versions.node}`) : bad(`Node ${process.versions.node} is too old`, 'Install Node 20 or 22 LTS from https://nodejs.org');

// 2) .env files
if (!checkOnly) {
  if (!fs.existsSync(serverEnv)) {
    const example = fs.readFileSync(path.join(root, 'server', '.env.example'), 'utf8');
    const secret = crypto.randomBytes(48).toString('hex');
    const password = `Rs-${crypto.randomBytes(9).toString('base64url')}9a`; // 12+ chars, upper, lower, digit
    const filled = example
      .replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${secret}`)
      .replace(/^ADMIN_EMAIL=.*$/m, 'ADMIN_EMAIL=admin@rajesh.local')
      .replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${password}`);
    fs.writeFileSync(serverEnv, filled);
    console.log(`  + created server/.env  (admin login: admin@rajesh.local / ${password})`);
    console.log('    Change ADMIN_EMAIL/ADMIN_PASSWORD there before `npm run seed:admin` if you want your own, then delete the password line.');
  }
  if (!fs.existsSync(rootEnv)) { fs.copyFileSync(path.join(root, '.env.example'), rootEnv); console.log('  + created .env (frontend)'); }
}

if (fs.existsSync(serverEnv)) {
  const txt = fs.readFileSync(serverEnv, 'utf8');
  const get = (k) => (txt.match(new RegExp(`^${k}=(.*)$`, 'm')) || [])[1]?.trim() || '';
  const secret = get('JWT_SECRET');
  secret.length >= 32 ? ok('server/.env → JWT_SECRET is set') : bad('server/.env → JWT_SECRET is missing or shorter than 32 characters', 'Run: node scripts/setup.mjs (after deleting the JWT_SECRET line)');
  /^mongodb(\+srv)?:\/\//.test(get('MONGODB_URI')) ? ok('server/.env → MONGODB_URI looks valid') : bad('server/.env → MONGODB_URI is missing', 'Use mongodb://127.0.0.1:27017/rajesh_portfolio');
} else bad('server/.env does not exist', 'Run: node scripts/setup.mjs');

// 3) Packages installed?
for (const dir of ['.', 'server']) {
  fs.existsSync(path.join(root, dir, 'node_modules')) ? ok(`${dir === '.' ? 'website' : 'server'} packages installed`) : bad(`${dir === '.' ? 'website' : 'server'} packages not installed`, 'Run: npm run install:all');
}

// 4) Is MongoDB reachable on 127.0.0.1:27017?
await new Promise((resolve) => {
  const s = net.connect({ host: '127.0.0.1', port: 27017, timeout: 2500 });
  s.on('connect', () => { ok('MongoDB is reachable on 127.0.0.1:27017'); s.destroy(); resolve(); });
  const fail = () => { bad('MongoDB is NOT reachable on 127.0.0.1:27017', 'Windows (PowerShell as Administrator): Start-Service MongoDB   |   or no install: docker compose up -d'); s.destroy(); resolve(); };
  s.on('timeout', fail); s.on('error', fail);
});

// 5) Are the ports free?
for (const [port, name] of [[5000, 'API'], [5173, 'website']]) {
  await new Promise((resolve) => {
    const s = net.createServer().once('error', () => { bad(`Port ${port} (${name}) is already in use`, `Windows: netstat -ano | findstr :${port}  then  taskkill /PID <pid> /F`); resolve(); })
      .once('listening', () => s.close(() => { ok(`Port ${port} (${name}) is free`); resolve(); })).listen(port, '127.0.0.1');
  });
}

console.log(problems ? `\n${problems} problem(s) above. Fix them and run: npm run doctor\n` : '\nAll good. Next:\n  npm run seed:admin   (once)\n  npm run dev:all      (starts API + website)\n');
process.exitCode = problems ? 1 : 0;
