import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

export const uploadsRoot = () => env.uploadDir;

// Turns a public URL like "/uploads/projects/abc.png" into a real disk path,
// but ONLY if it stays inside the uploads folder (blocks "../" path-traversal tricks).
export function resolveUploadPath(publicPath) {
  if (typeof publicPath !== 'string' || !publicPath.startsWith('/uploads/')) return null;
  const root = uploadsRoot();
  const abs = path.resolve(root, publicPath.slice('/uploads/'.length));
  return abs.startsWith(root + path.sep) ? abs : null;
}

export async function deleteUploadedFile(publicPath) {
  const abs = resolveUploadPath(publicPath);
  if (!abs) return;
  try {
    await fs.unlink(abs);
  } catch {
    /* already gone: fine */
  }
}

export const deleteMany = (paths = []) => Promise.all(paths.map(deleteUploadedFile));
