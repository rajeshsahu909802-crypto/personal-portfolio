import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

mongoose.set('strictQuery', true);

let closing = false; // true when WE close the connection on purpose (no scary warning then)

export async function connectDB() {
  mongoose.connection.on('disconnected', () => !closing && logger.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB error', err));

  try {
    // Fail fast (5s) if MongoDB is not running, instead of hanging forever.
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  } catch (err) {
    throw new Error(
      `Could not connect to MongoDB at ${env.mongoUri}\n` +
        '→ Is MongoDB running?  Windows (PowerShell as Administrator): Get-Service MongoDB / Start-Service MongoDB\n' +
        '→ No MongoDB installed?  Run from the project root: docker compose up -d   (see docs/WINDOWS-SETUP.md)\n' +
        `→ Original error: ${err.message}`
    );
  }
  const { host, port, name } = mongoose.connection;
  logger.info(`MongoDB connected → ${host}:${port}/${name}`);
}

export async function disconnectDB() {
  closing = true;
  await mongoose.disconnect();
}

const STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];
export const dbState = () => STATES[mongoose.connection.readyState] ?? 'unknown';
