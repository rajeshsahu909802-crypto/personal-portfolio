import { Router } from 'express';
import { dbState } from '../config/db.js';
import authRoutes from './auth.js';
import projectRoutes from './projects.js';
import adminDashboardRoutes from './adminDashboard.js';
import contactRoutes from './contact.js';
import analyticsRoutes from './analytics.js';

const router = Router();

// Safe to expose: tells you whether the API and database are up (no secrets, no counts).
router.get('/health', (_req, res) => {
  const db = dbState();
  res.status(db === 'connected' ? 200 : 503).json({
    success: db === 'connected',
    status: db === 'connected' ? 'ok' : 'degraded',
    database: db,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/contact', contactRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/admin', adminDashboardRoutes);

export default router;
