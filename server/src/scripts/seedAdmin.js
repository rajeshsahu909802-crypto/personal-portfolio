// Creates (or updates) the ONE initial admin account.
//   1. Put ADMIN_EMAIL and ADMIN_PASSWORD in server/.env
//   2. npm run seed:admin
//   3. Delete ADMIN_PASSWORD from .env afterwards
// The password is hashed with bcrypt; it is never stored or logged in plain text.
import bcrypt from 'bcryptjs';
import { assertEnv, env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/index.js';

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const name = process.env.ADMIN_NAME || 'Admin';

try {
  assertEnv();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Set a valid ADMIN_EMAIL in .env');
  if (password.length < 12 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password))
    throw new Error('ADMIN_PASSWORD must be at least 12 characters and include lowercase, uppercase and a number.');

  await connectDB();
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const existing = await Admin.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.name = name;
    existing.tokenVersion += 1;
    existing.failedLoginAttempts = 0;
    existing.lockUntil = undefined;
    await existing.save();
    console.log(`✔ Updated admin ${email} (password reset, old sessions signed out)`);
  } else {
    await Admin.create({ email, passwordHash, name, role: 'superadmin' });
    console.log(`✔ Created admin ${email}`);
  }
  console.log('→ Now remove ADMIN_PASSWORD from your .env file.');
} catch (err) {
  console.error(`✖ ${err.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDB().catch(() => {});
}
