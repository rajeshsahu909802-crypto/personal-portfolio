import { assertEnv, env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { logger } from './utils/logger.js';
import './models/index.js'; // registers every model so MongoDB creates the collections and indexes

try {
  assertEnv();
  await connectDB();
} catch (err) {
  console.error(`\n✖ ${err.message}\n`);
  process.exit(1);
}

const server = createApp().listen(env.port, '127.0.0.1', () =>
  logger.info(`API running → http://localhost:${env.port}/api/health  (${env.nodeEnv})`)
);

// A busy port used to crash with a long stack trace. Say what to do instead.
server.on('error', async (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n✖ Port ${env.port} is already in use (another copy of the server is probably still running).`);
    console.error(`→ Windows: netstat -ano | findstr :${env.port}   then   taskkill /PID <pid> /F`);
    console.error('→ Or set a different PORT in server/.env (and the proxy target in vite.config.js).\n');
  } else {
    console.error(`\n✖ Server error: ${err.message}\n`);
  }
  await disconnectDB().catch(() => {});
  process.exit(1);
});

async function shutdown(signal) {
  logger.info(`${signal} received, shutting down…`);
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 8000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (err) => logger.error('Unhandled promise rejection', err));
