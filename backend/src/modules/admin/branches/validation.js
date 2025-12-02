import { z } from 'zod';

// Branch type enum
export const BranchType = z.enum(['BRANCH', 'FRANCHISE', 'HEADQUARTERS']);

// Create branch schema
export const createBranchSchema = z.object({
  name: z.string().min(2, 'Branch name must be at least 2 characters').max(100),
  code: z.string().min(2, 'Branch code must be at least 2 characters').max(20).regex(/^[A-Z0-9]+$/, 'Branch code must be uppercase alphanumeric'),
  type: BranchType.default('BRANCH'),
  
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  country: z.string().max(100).default('India'),
  pincode: z.string().max(10).optional(),
  
  phone: z.string().min(10).max(15).optional(),
  email: z.string().email().optional(),
  
  managerId: z.string().uuid().optional(),
});

// Update branch schema
export const updateBranchSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  code: z.string().min(2).max(20).regex(/^[A-Z0-9]+$/).optional(),
  type: BranchType.optional(),
  
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  pincode: z.string().max(10).optional(),
  
  phone: z.string().min(10).max(15).optional(),
  email: z.string().email().optional(),
  
  managerId: z.string().uuid().optional(),
  isActive: z.boolean().optional(),
});

// Search/filter schema
export const searchBranchSchema = z.object({
  search: z.string().optional(),
  type: BranchType.optional(),
  city: z.string().optional(),
  isActive: z.boolean().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
  sortBy: z.enum(['name', 'code', 'type', 'createdAt']).optional().default('name'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
});
