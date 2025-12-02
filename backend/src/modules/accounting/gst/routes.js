import express from 'express';
import * as gstController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// All routes require authentication and ADMIN/ACCOUNTS role
router.use(authenticate);
router.use(requireRole('ADMIN', 'ACCOUNTS'));

// GST Reports
router.get('/gstr-1', gstController.getGSTR1);
router.get('/gstr-3b', gstController.getGSTR3B);
router.get('/summary', gstController.getGSTSummary);

export default router;
