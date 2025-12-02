import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as notificationService from './service.js';
import { createNotificationSchema, markAsReadSchema } from './validation.js';

/**
 * @route   GET /api/communications/notifications
 * @desc    Get user notifications
 * @access  Private
 */
export const getUserNotifications = asyncHandler(async (req, res) => {
  const filters = {
    isRead: req.query.isRead
  };

  const pagination = {
    page: req.query.page,
    limit: req.query.limit
  };

  const result = await notificationService.getUserNotifications(req.user.id, filters, pagination);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/communications/notifications/unread-count
 * @desc    Get unread notification count
 * @access  Private
 */
export const getUnreadCount = asyncHandler(async (req, res) => {
  const result = await notificationService.getUnreadCount(req.user.id);

  res.status(200).json({
    success: true,
    data: result
  });
});

/**
 * @route   POST /api/communications/notifications
 * @desc    Create notification
 * @access  Private (ADMIN)
 */
export const createNotification = asyncHandler(async (req, res) => {
  const validatedData = createNotificationSchema.parse(req.body);
  const notification = await notificationService.createNotification(validatedData);

  res.status(201).json({
    success: true,
    message: 'Notification created successfully',
    data: notification
  });
});

/**
 * @route   POST /api/communications/notifications/bulk
 * @desc    Create bulk notifications for all users
 * @access  Private (ADMIN)
 */
export const createBulkNotifications = asyncHandler(async (req, res) => {
  const validatedData = createNotificationSchema.parse(req.body);
  const result = await notificationService.createBulkNotifications(validatedData);

  res.status(201).json({
    success: true,
    ...result
  });
});

/**
 * @route   PATCH /api/communications/notifications/mark-read
 * @desc    Mark notifications as read
 * @access  Private
 */
export const markAsRead = asyncHandler(async (req, res) => {
  const { notificationIds } = markAsReadSchema.parse(req.body);
  const result = await notificationService.markAsRead(notificationIds, req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   PATCH /api/communications/notifications/mark-all-read
 * @desc    Mark all notifications as read
 * @access  Private
 */
export const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   DELETE /api/communications/notifications/:id
 * @desc    Delete notification
 * @access  Private
 */
export const deleteNotification = asyncHandler(async (req, res) => {
  const result = await notificationService.deleteNotification(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
});
