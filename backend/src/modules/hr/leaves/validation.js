import { z } from 'zod';

/**
 * Validation schemas for Leave Management
 */

export const createLeaveSchema = z.object({
  type: z.enum(['CASUAL', 'SICK', 'EARNED', 'UNPAID', 'MATERNITY', 'PATERNITY', 'COMPENSATORY']),
  fromDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid from date'
  }),
  toDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid to date'
  }),
  days: z.number().positive(),
  reason: z.string().min(10, 'Reason must be at least 10 characters')
});

export const updateLeaveSchema = z.object({
  type: z.enum(['CASUAL', 'SICK', 'EARNED', 'UNPAID', 'MATERNITY', 'PATERNITY', 'COMPENSATORY']).optional(),
  fromDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid from date'
  }).optional(),
  toDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid to date'
  }).optional(),
  days: z.number().positive().optional(),
  reason: z.string().min(10).optional()
});

export const approveRejectLeaveSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT']),
  comments: z.string().optional()
});
