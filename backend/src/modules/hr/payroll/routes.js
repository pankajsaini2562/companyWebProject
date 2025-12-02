import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';
import * as payrollController from './controller.js';

const router = express.Router();

/**
 * @swagger
 * /api/hr/payroll:
 *   get:
 *     summary: Get all payroll records
 *     tags: [HR - Payroll]
 */
router.get('/', authenticate, authorize(['ADMIN', 'HR']), payrollController.getPayrollRecords);

/**
 * @swagger
 * /api/hr/payroll/statistics:
 *   get:
 *     summary: Get payroll statistics
 *     tags: [HR - Payroll]
 */
router.get('/statistics', authenticate, authorize(['ADMIN', 'HR']), payrollController.getPayrollStatistics);

/**
 * @swagger
 * /api/hr/payroll/:id:
 *   get:
 *     summary: Get payroll by ID
 *     tags: [HR - Payroll]
 */
router.get('/:id', authenticate, payrollController.getPayrollById);

/**
 * @swagger
 * /api/hr/payroll:
 *   post:
 *     summary: Create payroll record
 *     tags: [HR - Payroll]
 */
router.post('/', authenticate, authorize(['ADMIN', 'HR']), payrollController.createPayroll);

/**
 * @swagger
 * /api/hr/payroll/generate-bulk:
 *   post:
 *     summary: Generate bulk payroll
 *     tags: [HR - Payroll]
 */
router.post('/generate-bulk', authenticate, authorize(['ADMIN', 'HR']), payrollController.generateBulkPayroll);

/**
 * @swagger
 * /api/hr/payroll/:id:
 *   put:
 *     summary: Update payroll record
 *     tags: [HR - Payroll]
 */
router.put('/:id', authenticate, authorize(['ADMIN', 'HR']), payrollController.updatePayroll);

/**
 * @swagger
 * /api/hr/payroll/:id:
 *   delete:
 *     summary: Delete payroll record
 *     tags: [HR - Payroll]
 */
router.delete('/:id', authenticate, authorize(['ADMIN', 'HR']), payrollController.deletePayroll);

/**
 * @swagger
 * /api/hr/payroll/:id/process:
 *   patch:
 *     summary: Process payroll
 *     tags: [HR - Payroll]
 */
router.patch('/:id/process', authenticate, authorize(['ADMIN', 'HR']), payrollController.processPayroll);

/**
 * @swagger
 * /api/hr/payroll/:id/pay:
 *   patch:
 *     summary: Mark payroll as paid
 *     tags: [HR - Payroll]
 */
router.patch('/:id/pay', authenticate, authorize(['ADMIN', 'HR']), payrollController.markAsPaid);

export default router;
