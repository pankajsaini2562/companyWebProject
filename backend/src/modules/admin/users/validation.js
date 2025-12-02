import { z } from 'zod';

/**
 * Validation schema for creating a new user
 */
export const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
  role: z.enum(['ADMIN', 'HR', 'EMPLOYEE', 'ACCOUNTS', 'PARTNER']).default('EMPLOYEE'),
});

/**
 * Validation schema for updating a user
 */
export const updateUserSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
  phone: z.string().optional(),
});

/**
 * Validation schema for updating user status
 */
export const updateStatusSchema = z.object({
  isActive: z.boolean(),
});

/**
 * Validation schema for updating user role
 */
export const updateRoleSchema = z.object({
  role: z.enum(['ADMIN', 'HR', 'EMPLOYEE', 'ACCOUNTS', 'PARTNER']),
});

/**
 * Validation schema for query parameters
 */
export const getUsersQuerySchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 10),
  search: z.string().optional(),
  role: z.enum(['ADMIN', 'HR', 'EMPLOYEE', 'ACCOUNTS', 'PARTNER']).optional(),
  isActive: z.string().optional().transform(val => val === 'true' ? true : val === 'false' ? false : undefined),
});
