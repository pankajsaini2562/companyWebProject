import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';
import * as workLogController from './controller.js';

const router = express.Router();

/**
 * @swagger
 * /api/wfh/worklogs:
 *   get:
 *     summary: Get all work logs
 *     tags: [WFH - Work Logs]
 */
router.get('/', authenticate, workLogController.getWorkLogs);

/**
 * @swagger
 * /api/wfh/worklogs/statistics:
 *   get:
 *     summary: Get work log statistics
 *     tags: [WFH - Work Logs]
 */
router.get('/statistics', authenticate, authorize(['ADMIN', 'HR']), workLogController.getWorkLogStatistics);

/**
 * @swagger
 * /api/wfh/worklogs/:id:
 *   get:
 *     summary: Get work log by ID
 *     tags: [WFH - Work Logs]
 */
router.get('/:id', authenticate, workLogController.getWorkLogById);

/**
 * @swagger
 * /api/wfh/worklogs:
 *   post:
 *     summary: Create work log
 *     tags: [WFH - Work Logs]
 */
router.post('/', authenticate, workLogController.createWorkLog);

/**
 * @swagger
 * /api/wfh/worklogs/:id:
 *   put:
 *     summary: Update work log
 *     tags: [WFH - Work Logs]
 */
router.put('/:id', authenticate, workLogController.updateWorkLog);

/**
 * @swagger
 * /api/wfh/worklogs/:id:
 *   delete:
 *     summary: Delete work log
 *     tags: [WFH - Work Logs]
 */
router.delete('/:id', authenticate, workLogController.deleteWorkLog);

export default router;
