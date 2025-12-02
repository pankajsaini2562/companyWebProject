import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';
import * as notificationController from './controller.js';

const router = express.Router();

/**
 * @swagger
 * /api/communications/notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Communications - Notifications]
 */
router.get('/', authenticate, notificationController.getUserNotifications);

/**
 * @swagger
 * /api/communications/notifications/unread-count:
 *   get:
 *     summary: Get unread notification count
 *     tags: [Communications - Notifications]
 */
router.get('/unread-count', authenticate, notificationController.getUnreadCount);

/**
 * @swagger
 * /api/communications/notifications:
 *   post:
 *     summary: Create notification
 *     tags: [Communications - Notifications]
 */
router.post('/', authenticate, authorize(['ADMIN']), notificationController.createNotification);

/**
 * @swagger
 * /api/communications/notifications/bulk:
 *   post:
 *     summary: Create bulk notifications
 *     tags: [Communications - Notifications]
 */
router.post('/bulk', authenticate, authorize(['ADMIN']), notificationController.createBulkNotifications);

/**
 * @swagger
 * /api/communications/notifications/mark-read:
 *   patch:
 *     summary: Mark notifications as read
 *     tags: [Communications - Notifications]
 */
router.patch('/mark-read', authenticate, notificationController.markAsRead);

/**
 * @swagger
 * /api/communications/notifications/mark-all-read:
 *   patch:
 *     summary: Mark all notifications as read
 *     tags: [Communications - Notifications]
 */
router.patch('/mark-all-read', authenticate, notificationController.markAllAsRead);

/**
 * @swagger
 * /api/communications/notifications/:id:
 *   delete:
 *     summary: Delete notification
 *     tags: [Communications - Notifications]
 */
router.delete('/:id', authenticate, notificationController.deleteNotification);

export default router;
