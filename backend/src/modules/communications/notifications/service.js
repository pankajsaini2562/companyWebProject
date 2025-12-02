import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all notifications for a user
 */
export const getUserNotifications = async (userId, filters, pagination) => {
  const { page = 1, limit = 20, isRead } = { ...pagination, ...filters };
  const skip = (page - 1) * limit;

  const where = { userId };
  
  if (isRead !== undefined) {
    where.isRead = isRead === 'true';
  }

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' }
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, isRead: false } })
  ]);

  return {
    notifications,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    },
    unreadCount
  };
};

/**
 * Create notification
 */
export const createNotification = async (notificationData) => {
  const { userId, type, title, message, link } = notificationData;

  // If userId is provided, verify user exists
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }
  }

  const notification = await prisma.notification.create({
    data: {
      userId,
      type,
      title,
      message,
      link,
      isRead: false
    }
  });

  return notification;
};

/**
 * Create bulk notifications for all users
 */
export const createBulkNotifications = async (notificationData) => {
  const { type, title, message, link } = notificationData;

  // Get all active users
  const users = await prisma.user.findMany({
    where: { isActive: true },
    select: { id: true }
  });

  const notifications = users.map(user => ({
    userId: user.id,
    type,
    title,
    message,
    link,
    isRead: false
  }));

  await prisma.notification.createMany({
    data: notifications
  });

  return {
    message: `Notifications sent to ${users.length} users`,
    count: users.length
  };
};

/**
 * Mark notifications as read
 */
export const markAsRead = async (notificationIds, userId) => {
  // Verify all notifications belong to the user
  const notifications = await prisma.notification.findMany({
    where: {
      id: { in: notificationIds },
      userId
    }
  });

  if (notifications.length !== notificationIds.length) {
    throw new ApiError(403, 'Some notifications do not belong to you');
  }

  await prisma.notification.updateMany({
    where: {
      id: { in: notificationIds }
    },
    data: {
      isRead: true,
      readAt: new Date()
    }
  });

  return { message: `Marked ${notificationIds.length} notifications as read` };
};

/**
 * Mark all notifications as read for a user
 */
export const markAllAsRead = async (userId) => {
  const result = await prisma.notification.updateMany({
    where: {
      userId,
      isRead: false
    },
    data: {
      isRead: true,
      readAt: new Date()
    }
  });

  return { message: `Marked ${result.count} notifications as read` };
};

/**
 * Delete notification
 */
export const deleteNotification = async (notificationId, userId) => {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId }
  });

  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  if (notification.userId !== userId) {
    throw new ApiError(403, 'Not authorized to delete this notification');
  }

  await prisma.notification.delete({
    where: { id: notificationId }
  });

  return { message: 'Notification deleted successfully' };
};

/**
 * Get unread count for a user
 */
export const getUnreadCount = async (userId) => {
  const count = await prisma.notification.count({
    where: {
      userId,
      isRead: false
    }
  });

  return { unreadCount: count };
};
