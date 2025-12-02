import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import * as followupController from './controller.js';

const router = express.Router();

/**
 * @swagger
 * /api/crm/followups:
 *   get:
 *     summary: Get all followups
 *     tags: [CRM - Followups]
 */
router.get('/', authenticate, followupController.getFollowups);

/**
 * @swagger
 * /api/crm/followups/upcoming:
 *   get:
 *     summary: Get upcoming followups
 *     tags: [CRM - Followups]
 */
router.get('/upcoming', authenticate, followupController.getUpcomingFollowups);

/**
 * @swagger
 * /api/crm/followups/overdue:
 *   get:
 *     summary: Get overdue followups
 *     tags: [CRM - Followups]
 */
router.get('/overdue', authenticate, followupController.getOverdueFollowups);

/**
 * @swagger
 * /api/crm/followups/:id:
 *   get:
 *     summary: Get followup by ID
 *     tags: [CRM - Followups]
 */
router.get('/:id', authenticate, followupController.getFollowupById);

/**
 * @swagger
 * /api/crm/followups:
 *   post:
 *     summary: Create followup
 *     tags: [CRM - Followups]
 */
router.post('/', authenticate, followupController.createFollowup);

/**
 * @swagger
 * /api/crm/followups/:id:
 *   put:
 *     summary: Update followup
 *     tags: [CRM - Followups]
 */
router.put('/:id', authenticate, followupController.updateFollowup);

/**
 * @swagger
 * /api/crm/followups/:id:
 *   delete:
 *     summary: Delete followup
 *     tags: [CRM - Followups]
 */
router.delete('/:id', authenticate, followupController.deleteFollowup);

/**
 * @swagger
 * /api/crm/followups/:id/complete:
 *   patch:
 *     summary: Mark followup as completed
 *     tags: [CRM - Followups]
 */
router.patch('/:id/complete', authenticate, followupController.completeFollowup);

export default router;
