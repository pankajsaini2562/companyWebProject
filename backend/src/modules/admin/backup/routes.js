import express from 'express';
const router = express.Router();
import * as controller from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';

router.get('/', authenticate, authorize(['ADMIN']), controller.getAll);
router.post('/', authenticate, authorize(['ADMIN']), controller.create);
router.post('/:id/restore', authenticate, authorize(['ADMIN']), controller.restore);
router.get('/:id/download', authenticate, authorize(['ADMIN']), controller.download);
router.delete('/:id', authenticate, authorize(['ADMIN']), controller.deleteBackup);

export default router;
