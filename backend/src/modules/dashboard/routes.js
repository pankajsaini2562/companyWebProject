import express from 'express';
import * as dashboardController from './controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';

const router = express.Router();

// Admin dashboard
router.get('/admin', 
  authenticate, 
  requireRole('ADMIN'), 
  dashboardController.getAdminDashboard
);

// HR dashboard
router.get('/hr', 
  authenticate, 
  requireRole('ADMIN', 'HR'), 
  dashboardController.getHRDashboard
);

// Employee dashboard
router.get('/employee', 
  authenticate, 
  dashboardController.getEmployeeDashboard
);

// Accounts dashboard
router.get('/accounts', 
  authenticate, 
  requireRole('ADMIN', 'ACCOUNTS'), 
  dashboardController.getAccountsDashboard
);

export default router;
