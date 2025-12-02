import { z } from 'zod';

export const createTicketSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  category: z.string().min(2).max(50),
  assignedTo: z.string().uuid().optional(),
});

export const updateTicketSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).optional(),
  assignedTo: z.string().uuid().optional(),
});

export const addCommentSchema = z.object({
  ticketId: z.string().uuid(),
  comment: z.string().min(1),
});

export default {
  createTicketSchema,
  updateTicketSchema,
  addCommentSchema,
};
