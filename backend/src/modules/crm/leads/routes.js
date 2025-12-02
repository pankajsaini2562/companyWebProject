import express from 'express';
import * as leadController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole, requirePermission } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// Get lead pipeline
router.get('/pipeline', authenticate, leadController.getLeadPipeline);

// CRUD operations
router.get('/', authenticate, leadController.getLeads);
router.post('/', authenticate, leadController.createLead);
router.get('/:id', authenticate, leadController.getLeadById);
router.put('/:id', authenticate, leadController.updateLead);
router.delete('/:id', authenticate, requireRole('ADMIN', 'HR'), leadController.deleteLead);

// Status and assignment
router.patch('/:id/status', authenticate, leadController.updateLeadStatus);
router.patch('/:id/assign', authenticate, requireRole('ADMIN', 'HR'), leadController.assignLead);

export default router;
