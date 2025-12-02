import { z } from 'zod';

/**
 * Validation schemas for Document Management
 */

export const createDocumentSchema = z.object({
  leadId: z.string().uuid('Invalid lead ID').optional(),
  name: z.string().min(3, 'Document name must be at least 3 characters'),
  type: z.enum(['CONTRACT', 'PROPOSAL', 'QUOTATION', 'INVOICE', 'AGREEMENT', 'OTHER']),
  filePath: z.string().min(1, 'File path is required'),
  fileSize: z.number().positive().optional(),
  notes: z.string().optional()
});

export const updateDocumentSchema = z.object({
  name: z.string().min(3).optional(),
  type: z.enum(['CONTRACT', 'PROPOSAL', 'QUOTATION', 'INVOICE', 'AGREEMENT', 'OTHER']).optional(),
  notes: z.string().optional()
});
