import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string({ error: 'Email is required' }).trim().toLowerCase().email('Enter a valid email').max(160),
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string({ error: 'Current password is required' }).min(1, 'Current password is required').max(200),
  newPassword: z
    .string({ error: 'New password is required' })
    .min(12, 'Use at least 12 characters')
    .max(200)
    .regex(/[a-z]/, 'Include a lowercase letter')
    .regex(/[A-Z]/, 'Include an uppercase letter')
    .regex(/[0-9]/, 'Include a number'),
});
