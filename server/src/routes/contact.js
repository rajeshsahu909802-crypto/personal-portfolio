import { Router } from 'express';
import * as c from '../controllers/contactController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { formLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { contactSchema, updateMessageSchema } from '../validators/contact.js';

const router = Router();

// Public contact form submission
router.post('/', formLimiter, validate(contactSchema), c.submitContact);

// Admin message inbox
router.get('/admin', requireAuth, requireRole('admin', 'superadmin'), c.listMessages);
router.patch('/admin/:id', requireAuth, requireRole('admin', 'superadmin'), validate(updateMessageSchema), c.updateMessage);
router.delete('/admin/:id', requireAuth, requireRole('admin', 'superadmin'), c.deleteMessage);

export default router;
