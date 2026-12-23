// Reads settings from the .env file and checks them ONCE, at startup.
// If something important is missing we stop immediately with a clear message
// (much easier to debug than a confusing crash later).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// The server folder (…/server), no matter where the command was started from.
// Without this, running `node server/src/server.js` from the project root would silently miss server/.env.
export const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
dotenv.config({ path: path.join(serverRoot, '.env'), quiet: true });

const num = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const nodeEnv = process.env.NODE_ENV || 'development';

export const env = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: num(process.env.PORT, 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rajesh_portfolio',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresHours: num(process.env.JWT_EXPIRES_HOURS, 8),
  cookieName: 'rajesh_admin_token',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()).filter(Boolean),
  uploadDir: path.resolve(serverRoot, process.env.UPLOAD_DIR || 'uploads'), // relative paths are relative to /server
  maxUploadMb: num(process.env.MAX_UPLOAD_MB, 5),
  visitRetentionDays: num(process.env.VISIT_RETENTION_DAYS, 90),
  bcryptRounds: num(process.env.BCRYPT_ROUNDS, 12),
  loginRateLimit: num(process.env.LOGIN_RATE_LIMIT, 10), // failed logins allowed per IP per 15 minutes
  trustProxy: process.env.TRUST_PROXY === 'true',
};

export function assertEnv() {
  const problems = [];
  if (!env.jwtSecret) problems.push('JWT_SECRET is missing. Add a long random value to your .env file.');
  else if (env.jwtSecret.length < 32) problems.push('JWT_SECRET is too short. Use at least 32 characters.');
  if (!/^mongodb(\+srv)?:\/\//.test(env.mongoUri)) problems.push('MONGODB_URI must start with mongodb://');
  if (problems.length) {
    throw new Error(`Configuration problem:\n - ${problems.join('\n - ')}\n(See server/.env.example)`);
  }
}
