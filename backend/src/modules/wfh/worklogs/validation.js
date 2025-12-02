import { z } from 'zod';

/**
 * Validation schemas for Work Log Management
 */

export const createWorkLogSchema = z.object({
  employeeId: z.string().uuid('Invalid employee ID'),
  date: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid date'
  }),
  hoursWorked: z.number().positive().max(24, 'Hours cannot exceed 24'),
  taskDescription: z.string().min(20, 'Task description must be at least 20 characters'),
  projectName: z.string().optional(),
  productivity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'EXCELLENT']).optional()
});

export const updateWorkLogSchema = z.object({
  hoursWorked: z.number().positive().max(24).optional(),
  taskDescription: z.string().min(20).optional(),
  projectName: z.string().optional(),
  productivity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'EXCELLENT']).optional()
});
