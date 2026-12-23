import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function signToken(admin) {
  return jwt.sign({ sub: String(admin._id), tv: admin.tokenVersion, role: admin.role }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: `${env.jwtExpiresHours}h`,
  });
}

// The token lives in an httpOnly cookie, so JavaScript on the page can never read (or steal) it.
export function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: env.isProd, // HTTPS only in production
    maxAge: env.jwtExpiresHours * 3600 * 1000,
    path: '/',
  });
}
export const clearAuthCookie = (res) =>
  res.clearCookie(env.cookieName, { httpOnly: true, sameSite: 'strict', secure: env.isProd, path: '/' });

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const fromCookie = req.cookies?.[env.cookieName];
  const header = req.headers.authorization || '';
  const token = fromCookie || (header.startsWith('Bearer ') ? header.slice(7) : null);
  if (!token) throw new ApiError(401, 'Please log in');

  // CSRF defence: browsers will not let another website add a custom header,
  // so requiring one on state-changing requests blocks forged cross-site requests.
  if (fromCookie && UNSAFE.has(req.method) && req.headers['x-requested-with'] !== 'XMLHttpRequest') {
    throw new ApiError(403, 'Missing X-Requested-With header');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Session expired. Please log in again');
  }

  const admin = await Admin.findById(payload.sub);
  // tokenVersion mismatch = the admin logged out or changed password since this token was issued.
  if (!admin || admin.tokenVersion !== payload.tv) throw new ApiError(401, 'Session expired. Please log in again');

  req.admin = admin;
  next();
});

// Role-based authorization: requireRole('superadmin') etc.
export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.admin?.role) ? next() : next(new ApiError(403, 'You do not have permission to do that'));
