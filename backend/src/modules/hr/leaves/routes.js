import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';
import * as leaveController from './controller.js';

const router = express.Router();

/**
 * @swagger
 * /api/hr/leaves:
 *   get:
 *     summary: Get all leaves
 *     tags: [HR - Leaves]
 */
router.get('/', authenticate, leaveController.getLeaves);

/**
 * @swagger
 * /api/hr/leaves/statistics:
 *   get:
 *     summary: Get leave statistics
 *     tags: [HR - Leaves]
 */
router.get('/statistics', authenticate, authorize(['ADMIN', 'HR']), leaveController.getLeaveStatistics);

/**
 * @swagger
 * /api/hr/leaves/balance/:employeeId:
 *   get:
 *     summary: Get leave balance
 *     tags: [HR - Leaves]
 */
router.get('/balance/:employeeId', authenticate, leaveController.getLeaveBalance);

/**
 * @swagger
 * /api/hr/leaves/:id:
 *   get:
 *     summary: Get leave by ID
 *     tags: [HR - Leaves]
 */
router.get('/:id', authenticate, leaveController.getLeaveById);

/**
 * @swagger
 * /api/hr/leaves:
 *   post:
 *     summary: Create leave request
 *     tags: [HR - Leaves]
 */
router.post('/', authenticate, leaveController.createLeave);

/**
 * @swagger
 * /api/hr/leaves/:id:
 *   put:
 *     summary: Update leave request
 *     tags: [HR - Leaves]
 */
router.put('/:id', authenticate, leaveController.updateLeave);

/**
 * @swagger
 * /api/hr/leaves/:id/approve-reject:
 *   patch:
 *     summary: Approve or reject leave
 *     tags: [HR - Leaves]
 */
router.patch('/:id/approve-reject', authenticate, authorize(['ADMIN', 'HR']), leaveController.approveRejectLeave);

/**
 * @swagger
 * /api/hr/leaves/:id/cancel:
 *   patch:
 *     summary: Cancel leave request
 *     tags: [HR - Leaves]
 */
router.patch('/:id/cancel', authenticate, leaveController.cancelLeave);

export default router;
