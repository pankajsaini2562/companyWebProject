import { z } from 'zod';

// Create lead validation schema
export const createLeadSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email format').optional(),
  phone: z.string().regex(/^\+?[\d\s-()]+$/, 'Invalid phone number'),
  alternatePhone: z.string().regex(/^\+?[\d\s-()]+$/, 'Invalid phone number').optional(),
  company: z.string().optional(),
  designation: z.string().optional(),
  source: z.enum(['WEBSITE', 'REFERRAL', 'COLD_CALL', 'EMAIL_CAMPAIGN', 'SOCIAL_MEDIA', 'PARTNER', 'ADVERTISEMENT', 'EVENT', 'OTHER']),
  assignedToId: z.string().uuid().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  pincode: z.string().optional(),
  website: z.string().url().optional(),
  estimatedValue: z.number().positive().optional(),
  probability: z.number().min(0).max(100).optional(),
  expectedCloseDate: z.string().datetime().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional()
});

// Update lead validation schema
export const updateLeadSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\+?[\d\s-()]+$/).optional(),
  alternatePhone: z.string().regex(/^\+?[\d\s-()]+$/).optional(),
  company: z.string().optional(),
  designation: z.string().optional(),
  source: z.enum(['WEBSITE', 'REFERRAL', 'COLD_CALL', 'EMAIL_CAMPAIGN', 'SOCIAL_MEDIA', 'PARTNER', 'ADVERTISEMENT', 'EVENT', 'OTHER']).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  pincode: z.string().optional(),
  website: z.string().url().optional(),
  estimatedValue: z.number().positive().optional(),
  probability: z.number().min(0).max(100).optional(),
  expectedCloseDate: z.string().datetime().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional()
});

// Update lead status validation schema
export const updateStatusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST', 'ON_HOLD'])
});

// Assign lead validation schema
export const assignLeadSchema = z.object({
  assignToId: z.string().uuid('Invalid user ID')
});
