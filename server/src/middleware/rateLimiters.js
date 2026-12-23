import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const base = { standardHeaders: 'draft-7', legacyHeaders: false };
const tooMany = (message) => ({ success: false, message });

// Whole API: 300 requests / 15 min / IP
export const apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 300, message: tooMany('Too many requests. Please slow down.') });

// Login: only FAILED attempts count. 10 per 15 min per IP slows down password guessing.
export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: env.loginRateLimit,
  skipSuccessfulRequests: true,
  message: tooMany('Too many login attempts. Try again in 15 minutes.'),
});

// Public forms (feedback / contact) in later phases
export const formLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 10, message: tooMany('Too many submissions. Try again later.') });
