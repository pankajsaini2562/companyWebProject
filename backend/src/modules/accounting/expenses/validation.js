import { z } from 'zod';

/**
 * Validation schemas for Expense Management  
 */

export const createExpenseSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  expenseDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid expense date'
  }),
  receipt: z.string().optional()
});

export const updateExpenseSchema = z.object({
  category: z.string().min(1).optional(),
  amount: z.number().positive().optional(),
  description: z.string().min(10).optional(),
  expenseDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid expense date'
  }).optional(),
  receipt: z.string().optional()
});

export const approveRejectExpenseSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT']),
  comments: z.string().optional()
});

export const markPaidSchema = z.object({
  paidOn: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid payment date'
  })
});
