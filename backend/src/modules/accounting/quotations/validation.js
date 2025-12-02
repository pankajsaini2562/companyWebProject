import { z } from 'zod';

// Quotation status enum
export const QuotationStatus = z.enum(['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CONVERTED']);

// Quotation item schema
export const quotationItemSchema = z.object({
  description: z.string().min(1, 'Description is required').max(500),
  quantity: z.number().int().positive('Quantity must be positive'),
  rate: z.number().positive('Rate must be positive'),
  amount: z.number().positive('Amount must be positive'),
});

// Create quotation schema
export const createQuotationSchema = z.object({
  leadId: z.string().uuid().optional(),
  clientName: z.string().min(2, 'Client name must be at least 2 characters').max(200),
  clientEmail: z.string().email('Invalid email address').optional(),
  clientPhone: z.string().min(10).max(15).optional(),
  clientAddress: z.string().max(500).optional(),
  
  items: z.array(quotationItemSchema).min(1, 'At least one item is required'),
  
  discount: z.number().min(0).default(0),
  cgstRate: z.number().min(0).max(100).default(0),
  sgstRate: z.number().min(0).max(100).default(0),
  igstRate: z.number().min(0).max(100).default(0),
  
  validUntil: z.string().datetime().optional(),
  notes: z.string().max(1000).optional(),
  
  status: QuotationStatus.default('DRAFT'),
});

// Update quotation schema
export const updateQuotationSchema = z.object({
  clientName: z.string().min(2).max(200).optional(),
  clientEmail: z.string().email().optional(),
  clientPhone: z.string().min(10).max(15).optional(),
  clientAddress: z.string().max(500).optional(),
  
  items: z.array(quotationItemSchema).min(1).optional(),
  
  discount: z.number().min(0).optional(),
  cgstRate: z.number().min(0).max(100).optional(),
  sgstRate: z.number().min(0).max(100).optional(),
  igstRate: z.number().min(0).max(100).optional(),
  
  validUntil: z.string().datetime().optional(),
  notes: z.string().max(1000).optional(),
  
  status: QuotationStatus.optional(),
});

// Search/filter schema
export const searchQuotationSchema = z.object({
  search: z.string().optional(),
  status: QuotationStatus.optional(),
  leadId: z.string().uuid().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
  sortBy: z.enum(['quotationNumber', 'clientName', 'total', 'createdAt']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Convert to invoice schema
export const convertToInvoiceSchema = z.object({
  dueDate: z.string().datetime().optional(),
  notes: z.string().max(1000).optional(),
});
