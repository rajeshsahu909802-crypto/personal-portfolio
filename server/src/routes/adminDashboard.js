import { Router } from 'express';
import { overview } from '../controllers/dashboardController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin', 'superadmin')); // everything under /api/admin needs a logged-in admin
router.get('/dashboard', overview);
export default router;
