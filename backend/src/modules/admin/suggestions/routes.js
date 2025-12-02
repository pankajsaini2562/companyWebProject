import express from 'express';
const router = express.Router();
import * as controller from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';

router.get('/', authenticate, controller.getAll);
router.get('/:id', authenticate, controller.getById);
router.post('/', authenticate, controller.create);
router.patch('/:id', authenticate, authorize(['ADMIN']), controller.update);
router.patch('/:id/status', authenticate, authorize(['ADMIN']), controller.updateStatus);
router.delete('/:id', authenticate, authorize(['ADMIN']), controller.deleteSuggestion);

export default router;
