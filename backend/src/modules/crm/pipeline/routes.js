import express from 'express';
import * as pipelineController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();
router.use(authenticate);

router.get('/', pipelineController.getPipelineStages);
router.get('/statistics', pipelineController.getPipelineStatistics);
router.post('/', requireRole('ADMIN'), pipelineController.createPipelineStage);
router.get('/:id/leads', pipelineController.getLeadsByStage);
router.put('/:id', requireRole('ADMIN'), pipelineController.updatePipelineStage);
router.delete('/:id', requireRole('ADMIN'), pipelineController.deletePipelineStage);

export default router;
