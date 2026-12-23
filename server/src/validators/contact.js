import { z } from 'zod';

export const contactSchema = z.object({
  name: z.string({ error: 'Name is required' }).trim().min(2, 'Enter at least 2 characters').max(80),
  email: z.string({ error: 'Email is required' }).trim().toLowerCase().email('Enter a valid email').max(160),
  subject: z.string({ error: 'Subject is required' }).trim().min(3, 'Subject must be at least 3 characters').max(140),
  message: z.string({ error: 'Message is required' }).trim().min(10, 'Message must be at least 10 characters').max(4000),
});

export const updateMessageSchema = z.object({
  isRead: z.boolean().optional(),
  status: z.enum(['new', 'in-progress', 'replied', 'closed']).optional(),
}).refine((d) => d.isRead !== undefined || d.status !== undefined, {
  message: 'Provide isRead or status to update',
});
