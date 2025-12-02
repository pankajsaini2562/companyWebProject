import { z } from 'zod';

// Permission create schema
export const createPermissionSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  resource: z.string().min(2).max(50), // e.g., 'leads', 'employees', 'invoices'
  action: z.enum(['create', 'read', 'update', 'delete', 'manage']),
});

// Role create schema
export const createRoleSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  permissions: z.array(z.string().uuid()).optional(), // Array of permission IDs
});

// Update schemas
export const updatePermissionSchema = createPermissionSchema.partial();
export const updateRoleSchema = createRoleSchema.partial();

// Assign permissions to role
export const assignPermissionsSchema = z.object({
  permissionIds: z.array(z.string().uuid()).min(1, 'At least one permission required'),
});

// Search schemas
export const searchRoleSchema = z.object({
  search: z.string().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
});

export const searchPermissionSchema = z.object({
  search: z.string().optional(),
  resource: z.string().optional(),
  action: z.string().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('20'),
});
