import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Ticket CRUD
export const createTicket = async (ticketData, createdBy) => {
  return await prisma.ticket.create({
    data: {
      ...ticketData,
      createdBy,
      status: 'OPEN',
    },
    include: {
      creator: { select: { id: true, firstName: true, lastName: true, email: true } },
      assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });
};

export const getTickets = async (filters = {}) => {
  const { status, priority, assignedTo, createdBy, page = 1, limit = 20 } = filters;
  
  const where = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (assignedTo) where.assignedTo = assignedTo;
  if (createdBy) where.createdBy = createdBy;

  const [tickets, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        creator: { select: { firstName: true, lastName: true } },
        assignee: { select: { firstName: true, lastName: true } },
        _count: { select: { comments: true } },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    }),
    prisma.ticket.count({ where }),
  ]);

  return { tickets, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const getTicketById = async (id) => {
  return await prisma.ticket.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, firstName: true, lastName: true, email: true } },
      assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
      comments: {
        include: {
          user: { select: { firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
};

export const updateTicket = async (id, updates) => {
  return await prisma.ticket.update({
    where: { id },
    data: updates,
    include: {
      creator: { select: { firstName: true, lastName: true } },
      assignee: { select: { firstName: true, lastName: true } },
    },
  });
};

export const deleteTicket = async (id) => {
  return await prisma.ticket.delete({ where: { id } });
};

// Comments
export const addComment = async (ticketId, userId, comment) => {
  return await prisma.ticketComment.create({
    data: {
      ticketId,
      userId,
      comment,
    },
    include: {
      user: { select: { firstName: true, lastName: true } },
    },
  });
};

// Statistics
export const getTicketStatistics = async (userId = null) => {
  const where = userId ? { createdBy: userId } : {};
  
  const [total, open, inProgress, resolved, closed] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.count({ where: { ...where, status: 'OPEN' } }),
    prisma.ticket.count({ where: { ...where, status: 'IN_PROGRESS' } }),
    prisma.ticket.count({ where: { ...where, status: 'RESOLVED' } }),
    prisma.ticket.count({ where: { ...where, status: 'CLOSED' } }),
  ]);

  return { total, open, inProgress, resolved, closed };
};

export default {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  addComment,
  getTicketStatistics,
};
