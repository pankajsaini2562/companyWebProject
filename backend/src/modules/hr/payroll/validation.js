import { z } from 'zod';

/**
 * Validation schemas for Payroll Management
 */

export const createPayrollSchema = z.object({
  employeeId: z.string().uuid('Invalid employee ID'),
  month: z.number().int().min(1).max(12, 'Month must be between 1 and 12'),
  year: z.number().int().min(2020).max(2100),
  basicSalary: z.number().positive('Basic salary must be positive'),
  hra: z.number().min(0).default(0),
  travelAllowance: z.number().min(0).default(0),
  otherAllowances: z.number().min(0).default(0),
  deductions: z.number().min(0).default(0),
  tax: z.number().min(0).default(0),
  remarks: z.string().optional()
});

export const updatePayrollSchema = z.object({
  basicSalary: z.number().positive().optional(),
  hra: z.number().min(0).optional(),
  travelAllowance: z.number().min(0).optional(),
  otherAllowances: z.number().min(0).optional(),
  deductions: z.number().min(0).optional(),
  tax: z.number().min(0).optional(),
  remarks: z.string().optional()
});

export const processPayrollSchema = z.object({
  paidOn: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid payment date'
  })
});
