import { z } from 'zod';

// Create department schema
export const createDepartmentSchema = z.object({
  name: z.string().min(2, 'Department name must be at least 2 characters').max(100),
  description: z.string().max(500).optional(),
  headId: z.string().uuid('Invalid user ID').optional(),
});

// Update department schema
export const updateDepartmentSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
  headId: z.string().uuid().optional(),
  isActive: z.boolean().optional(),
});

// Search/filter schema
export const searchDepartmentSchema = z.object({
  search: z.string().optional(),
  isActive: z.boolean().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
  sortBy: z.enum(['name', 'createdAt']).optional().default('name'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
});
