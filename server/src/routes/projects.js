import { Router } from 'express';
import * as c from '../controllers/projectController.js';
import { requireAuth } from '../middleware/auth.js';
import { imageUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { createProjectSchema, listQuerySchema, toggleSchema, updateProjectSchema } from '../validators/project.js';

const router = Router();
const upload = imageUpload('projects', [
  { name: 'thumbnail', maxCount: 1 },
  { name: 'images', maxCount: 8 },
]);

// ── Public (visitors): only PUBLISHED projects ──
router.get('/', validate(listQuerySchema, 'query'), c.listPublic);

// ── Admin (login required). These come BEFORE '/:idOrSlug' so "admin" is not mistaken for a slug ──
router.get('/admin/list', requireAuth, validate(listQuerySchema, 'query'), c.listAdmin);
router.get('/admin/:id', requireAuth, c.getAdmin);
router.post('/', requireAuth, upload, validate(createProjectSchema), c.create);
router.put('/:id', requireAuth, upload, validate(updateProjectSchema), c.update);
router.patch('/:id/publish', requireAuth, validate(toggleSchema), c.togglePublish);
router.patch('/:id/feature', requireAuth, validate(toggleSchema), c.toggleFeatured);
router.delete('/:id', requireAuth, c.remove);

router.get('/:idOrSlug', c.getPublic);
export default router;
