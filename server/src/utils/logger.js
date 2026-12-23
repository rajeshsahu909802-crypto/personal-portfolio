// Tiny logger: prints to the console and appends errors to logs/error.log
// (the Database page in the admin panel will read this file in a later phase).
import fs from 'node:fs';
import path from 'node:path';
import { serverRoot } from '../config/env.js';

const logDir = path.join(serverRoot, 'logs');
const errorFile = path.join(logDir, 'error.log');

const stamp = () => new Date().toISOString();

function writeFile(line) {
  try {
    fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(errorFile, line + '\n');
  } catch {
    /* logging must never crash the app */
  }
}

export const logger = {
  info: (msg) => process.env.NODE_ENV !== 'test' && console.log(`[${stamp()}] INFO  ${msg}`),
  warn: (msg) => process.env.NODE_ENV !== 'test' && console.warn(`[${stamp()}] WARN  ${msg}`),
  error: (msg, err) => {
    const detail = err ? ` | ${err.stack || err.message || err}` : '';
    const line = `[${stamp()}] ERROR ${msg}${detail}`;
    if (process.env.NODE_ENV !== 'test') console.error(line);
    writeFile(line);
  },
  errorLogPath: errorFile,
};
