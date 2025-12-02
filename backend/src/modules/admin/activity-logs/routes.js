import express from 'express';
const router = express.Router();
import * as controller from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';

/**
 * @swagger
 * /api/admin/activity-logs:
 *   get:
 *     summary: Get all activity logs
 *     tags: [Admin - Activity Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *       - in: query
 *         name: module
 *         schema:
 *           type: string
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Activity logs retrieved successfully
 */
router.get('/', authenticate, authorize(['ADMIN']), controller.getAll);

/**
 * @swagger
 * /api/admin/activity-logs/{id}:
 *   get:
 *     summary: Get activity log by ID
 *     tags: [Admin - Activity Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Activity log retrieved successfully
 *       404:
 *         description: Activity log not found
 */
router.get('/:id', authenticate, authorize(['ADMIN']), controller.getById);

/**
 * @swagger
 * /api/admin/activity-logs/export:
 *   get:
 *     summary: Export activity logs to CSV
 *     tags: [Admin - Activity Logs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: CSV file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 */
router.get('/export/csv', authenticate, authorize(['ADMIN']), controller.exportCSV);

export default router;

