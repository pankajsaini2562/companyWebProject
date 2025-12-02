import express from 'express';
import * as ledgerController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// All routes require authentication and ADMIN/ACCOUNTS role
router.use(authenticate);
router.use(requireRole('ADMIN', 'ACCOUNTS'));

// Ledger entries
router.post('/', ledgerController.createEntry);
router.get('/', ledgerController.getEntries);

// Reports
router.get('/trial-balance', ledgerController.getTrialBalance);
router.get('/pl-statement', ledgerController.getPLStatement);
router.get('/balance-sheet', ledgerController.getBalanceSheet);

export default router;

