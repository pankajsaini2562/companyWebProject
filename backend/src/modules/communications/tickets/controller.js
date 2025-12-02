import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as ticketService from './service.js';
import { createTicketSchema, updateTicketSchema, addCommentSchema } from './validation.js';

export const createTicket = asyncHandler(async (req, res) => {
  const validatedData = createTicketSchema.parse(req.body);
  const ticket = await ticketService.createTicket(validatedData, req.user.id);
  res.status(201).json({ success: true, message: 'Ticket created', data: ticket });
});

export const getTickets = asyncHandler(async (req, res) => {
  const result = await ticketService.getTickets(req.query);
  res.json({ success: true, data: result.tickets, pagination: result.pagination });
});

export const getTicketById = asyncHandler(async (req, res) => {
  const ticket = await ticketService.getTicketById(req.params.id);
  if (!ticket) {
    return res.status(404).json({ success: false, message: 'Ticket not found' });
  }
  res.json({ success: true, data: ticket });
});

export const updateTicket = asyncHandler(async (req, res) => {
  const validatedData = updateTicketSchema.parse(req.body);
  const ticket = await ticketService.updateTicket(req.params.id, validatedData);
  res.json({ success: true, message: 'Ticket updated', data: ticket });
});

export const deleteTicket = asyncHandler(async (req, res) => {
  await ticketService.deleteTicket(req.params.id);
  res.json({ success: true, message: 'Ticket deleted' });
});

export const addComment = asyncHandler(async (req, res) => {
  const { ticketId, comment } = addCommentSchema.parse(req.body);
  const result = await ticketService.addComment(ticketId, req.user.id, comment);
  res.status(201).json({ success: true, message: 'Comment added', data: result });
});

export const getStatistics = asyncHandler(async (req, res) => {
  const stats = await ticketService.getTicketStatistics(req.query.userId);
  res.json({ success: true, data: stats });
});

export default {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  addComment,
  getStatistics,
};
