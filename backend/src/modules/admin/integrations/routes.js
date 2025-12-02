import express from 'express';
const router = express.Router();
import * as controller from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';

router.get('/', authenticate, authorize(['ADMIN']), controller.getAll);
router.get('/:id', authenticate, authorize(['ADMIN']), controller.getById);
router.put('/:id', authenticate, authorize(['ADMIN']), controller.update);
router.post('/:id/test', authenticate, authorize(['ADMIN']), controller.testConnection);
router.patch('/:id/toggle', authenticate, authorize(['ADMIN']), controller.toggle);

export default router;
