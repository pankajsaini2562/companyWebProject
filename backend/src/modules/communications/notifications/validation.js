import { z } from 'zod';

/**
 * Validation schemas for Notifications
 */

export const createNotificationSchema = z.object({
  userId: z.string().uuid('Invalid user ID').optional(),
  type: z.enum(['INFO', 'SUCCESS', 'WARNING', 'ERROR']),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  message: z.string().min(5, 'Message must be at least 5 characters'),
  link: z.string().optional()
});

export const markAsReadSchema = z.object({
  notificationIds: z.array(z.string().uuid()).min(1, 'At least one notification ID required')
});
