import { z } from 'zod';

/**
 * Validation schemas for Followup Management
 */

export const createFollowupSchema = z.object({
  leadId: z.string().uuid('Invalid lead ID'),
  type: z.enum(['CALL', 'EMAIL', 'MEETING', 'VISIT'], {
    errorMap: () => ({ message: 'Type must be CALL, EMAIL, MEETING, or VISIT' })
  }),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  notes: z.string().optional(),
  scheduledAt: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid scheduled date'
  }).optional()
});

export const updateFollowupSchema = z.object({
  type: z.enum(['CALL', 'EMAIL', 'MEETING', 'VISIT']).optional(),
  subject: z.string().min(5).optional(),
  notes: z.string().optional(),
  scheduledAt: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid scheduled date'
  }).optional()
});

export const completeFollowupSchema = z.object({
  notes: z.string().min(10, 'Completion notes must be at least 10 characters')
});
