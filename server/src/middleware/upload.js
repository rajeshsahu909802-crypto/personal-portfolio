import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { uploadsRoot, resolveUploadPath } from '../utils/files.js';

// Allowed image types → the file extension WE choose (never trust the uploaded filename).
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

// "Magic bytes": the first bytes of a real file identify its true type.
// This stops someone uploading a script renamed to "photo.png".
function detectImageType(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export function imageUpload(subfolder, fields) {
  const dir = path.join(uploadsRoot(), subfolder);

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdir(dir, { recursive: true }).then(() => cb(null, dir), cb);
    },
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}.${IMAGE_TYPES[file.mimetype]}`),
  });

  const uploader = multer({
    storage,
    limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 10, fields: 40 },
    fileFilter: (_req, file, cb) =>
      IMAGE_TYPES[file.mimetype] ? cb(null, true) : cb(new ApiError(400, 'Only JPG, PNG or WebP images are allowed')),
  }).fields(fields);

  return (req, res, next) =>
    uploader(req, res, async (err) => {
      const files = Object.values(req.files || {}).flat();
      const discard = () => Promise.all(files.map((f) => fs.unlink(f.path).catch(() => {})));
      if (err) {
        await discard();
        return next(err);
      }
      // Check the real content of every uploaded file.
      for (const file of files) {
        const handle = await fs.open(file.path, 'r');
        const head = Buffer.alloc(12);
        await handle.read(head, 0, 12, 0);
        await handle.close();
        if (detectImageType(head) !== file.mimetype) {
          await discard();
          return next(new ApiError(400, `"${file.originalname}" is not a valid ${file.mimetype} image`));
        }
      }
      next();
    });
}

// Public URL for a saved file, e.g. /uploads/projects/<uuid>.png
export const publicUrl = (subfolder, file) => `/uploads/${subfolder}/${file.filename}`;
export const discardFiles = (files = []) => Promise.all(files.map((f) => fs.unlink(f.path).catch(() => {})));
export { resolveUploadPath };
