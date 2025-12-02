import express from 'express';
import * as employeeController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// Get all employees
router.get('/', authenticate, employeeController.getEmployees);

// Create new employee
router.post('/', 
  authenticate, 
  requireRole('ADMIN', 'HR'), 
  employeeController.createEmployee
);

// Get employee by ID
router.get('/:id', authenticate, employeeController.getEmployeeById);

// Get employee profile
router.get('/:id/profile', authenticate, employeeController.getEmployeeProfile);

// Update employee
router.put('/:id', 
  authenticate, 
  requireRole('ADMIN', 'HR'), 
  employeeController.updateEmployee
);

// Delete employee (soft delete)
router.delete('/:id', 
  authenticate, 
  requireRole('ADMIN', 'HR'), 
  employeeController.deleteEmployee
);

export default router;
