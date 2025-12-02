import { z } from 'zod';

// Client status enum
export const ClientStatus = z.enum(['ACTIVE', 'INACTIVE', 'PROSPECT', 'FORMER']);

// Client industry enum
export const ClientIndustry = z.enum([
  'TECHNOLOGY',
  'FINANCE',
  'HEALTHCARE',
  'EDUCATION',
  'RETAIL',
  'MANUFACTURING',
  'REAL_ESTATE',
  'CONSULTING',
  'HOSPITALITY',
  'OTHER'
]);

// Create client schema
export const createClientSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters').max(200),
  contactPerson: z.string().min(2, 'Contact person name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').max(15),
  alternatePhone: z.string().min(10).max(15).optional(),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  country: z.string().max(100).default('India'),
  pincode: z.string().max(10).optional(),
  industry: ClientIndustry.optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  gstNumber: z.string().max(15).optional(),
  panNumber: z.string().max(10).optional(),
  status: ClientStatus.default('PROSPECT'),
  description: z.string().max(1000).optional(),
  leadId: z.string().uuid().optional(), // For converting lead to client
});

// Update client schema (all fields optional)
export const updateClientSchema = z.object({
  companyName: z.string().min(2).max(200).optional(),
  contactPerson: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(10).max(15).optional(),
  alternatePhone: z.string().min(10).max(15).optional(),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  pincode: z.string().max(10).optional(),
  industry: ClientIndustry.optional(),
  website: z.string().url().optional().or(z.literal('')),
  gstNumber: z.string().max(15).optional(),
  panNumber: z.string().max(10).optional(),
  status: ClientStatus.optional(),
  description: z.string().max(1000).optional(),
});

// Search/filter schema
export const searchClientSchema = z.object({
  search: z.string().optional(),
  status: ClientStatus.optional(),
  industry: ClientIndustry.optional(),
  city: z.string().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
  sortBy: z.enum(['companyName', 'createdAt', 'updatedAt']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Convert lead to client schema
export const convertLeadSchema = z.object({
  leadId: z.string().uuid('Invalid lead ID'),
  companyName: z.string().min(2).max(200).optional(),
  gstNumber: z.string().max(15).optional(),
  panNumber: z.string().max(10).optional(),
  status: ClientStatus.default('ACTIVE'),
});
