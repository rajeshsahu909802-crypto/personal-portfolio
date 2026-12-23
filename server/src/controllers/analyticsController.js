import crypto from 'node:crypto';
import { Visit } from '../models/index.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cleanText } from '../middleware/sanitize.js';

function detectDevice(ua = '') {
  const s = ua.toLowerCase();
  if (/ipad|tablet/.test(s)) return 'tablet';
  if (/mobi|android|iphone/.test(s)) return 'mobile';
  if (/mozilla|chrome|safari|firefox|edg/.test(s)) return 'desktop';
  return 'other';
}

function safeReferrer(ref = '') {
  try {
    return ref ? new URL(ref).hostname.slice(0, 120) : '';
  } catch {
    return '';
  }
}

export const recordVisit = asyncHandler(async (req, res) => {
  const ua = req.headers['user-agent'] || '';
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  const visitorHash = crypto
    .createHash('sha256')
    .update(`${ip}|${ua}|${day}|${env.jwtSecret}`)
    .digest('hex');

  const path = cleanText(req.body?.path || '/').slice(0, 200) || '/';
  const section = cleanText(req.body?.section || '').slice(0, 40);
  const referrer = safeReferrer(req.body?.referrer || req.headers.referer || '');

  await Visit.create({
    visitorHash,
    path,
    section,
    device: detectDevice(ua),
    referrer,
  });

  res.status(201).json({ success: true });
});
