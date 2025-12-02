import { z } from 'zod';

const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().int().positive('Quantity must be positive'),
  rate: z.number().positive('Rate must be positive')
});

export const createInvoiceSchema = z.object({
  clientName: z.string().min(1, 'Client name is required'),
  clientEmail: z.string().email('Invalid email').optional(),
  clientPhone: z.string().optional(),
  clientAddress: z.string().optional(),
  leadId: z.string().uuid().optional(),
  items: z.array(invoiceItemSchema).min(1, 'At least one item is required'),
  cgst: z.number().nonnegative().optional(),
  sgst: z.number().nonnegative().optional(),
  igst: z.number().nonnegative().optional(),
  discount: z.number().nonnegative().optional(),
  dueDate: z.string().datetime().optional(),
  notes: z.string().optional()
});

export const updateInvoiceSchema = z.object({
  clientName: z.string().min(1).optional(),
  clientEmail: z.string().email().optional(),
  clientPhone: z.string().optional(),
  clientAddress: z.string().optional(),
  items: z.array(invoiceItemSchema).optional(),
  cgst: z.number().nonnegative().optional(),
  sgst: z.number().nonnegative().optional(),
  igst: z.number().nonnegative().optional(),
  discount: z.number().nonnegative().optional(),
  dueDate: z.string().datetime().optional(),
  notes: z.string().optional()
});
