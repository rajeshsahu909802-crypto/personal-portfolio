import bcrypt from 'bcryptjs';
import { Admin } from '../models/index.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middleware/auth.js';

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

// Compared against when the email does not exist, so "unknown email" and "wrong password"
// take the same time (attackers cannot discover which emails are real).
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', env.bcryptRounds);

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+passwordHash');

  if (admin?.isLocked()) throw new ApiError(429, 'Account temporarily locked after too many failed attempts. Try again later.');

  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !ok) {
    if (admin) {
      admin.failedLoginAttempts += 1;
      if (admin.failedLoginAttempts >= MAX_FAILED) {
        admin.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
        admin.failedLoginAttempts = 0;
      }
      await admin.save();
    }
    // Same message either way on purpose.
    throw new ApiError(401, 'Invalid email or password');
  }

  admin.failedLoginAttempts = 0;
  admin.lockUntil = undefined;
  admin.lastLoginAt = new Date();
  await admin.save();

  setAuthCookie(res, signToken(admin));
  res.json({ success: true, data: { admin } }); // the token itself is NOT in the body, only in the httpOnly cookie
});

export const logout = asyncHandler(async (req, res) => {
  // Bumping tokenVersion makes the old token useless even if someone copied it.
  req.admin.tokenVersion += 1;
  await req.admin.save();
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out' });
});

export const me = (req, res) => res.json({ success: true, data: { admin: req.admin } });

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select('+passwordHash');
  if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) {
    throw new ApiError(400, 'Please fix the highlighted fields', { currentPassword: 'Current password is incorrect' });
  }
  admin.passwordHash = await bcrypt.hash(newPassword, env.bcryptRounds);
  admin.tokenVersion += 1; // every other session is signed out
  await admin.save();
  setAuthCookie(res, signToken(admin)); // keep THIS session logged in
  res.json({ success: true, message: 'Password updated' });
});
