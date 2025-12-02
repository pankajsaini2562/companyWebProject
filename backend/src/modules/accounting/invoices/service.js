import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all invoices with pagination and filters
 */
export const getInvoices = async (filters, pagination) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const { status, fromDate, toDate, search } = filters;

  const skip = (page - 1) * limit;

  const where = {};
  
  if (status) where.status = status;
  
  if (fromDate && toDate) {
    where.createdAt = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }
  
  if (search) {
    where.OR = [
      { invoiceNumber: { contains: search, mode: 'insensitive' } },
      { clientName: { contains: search, mode: 'insensitive' } },
      { clientEmail: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: sortOrder },
      include: {
        items: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    }),
    prisma.invoice.count({ where })
  ]);

  return {
    invoices,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get invoice by ID
 */
export const getInvoiceById = async (invoiceId) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      items: true,
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  if (!invoice) {
    throw new ApiError(404, 'Invoice not found');
  }

  return invoice;
};

/**
 * Create new invoice
 */
export const createInvoice = async (invoiceData, userId) => {
  const { items, ...invoiceInfo } = invoiceData;

  // Generate invoice number
  const count = await prisma.invoice.count();
  const invoiceNumber = `INV-${new Date().getFullYear()}-${(count + 1).toString().padStart(5, '0')}`;

  // Calculate totals
  const itemsWithTotal = items.map(item => ({
    ...item,
    amount: item.quantity * item.rate
  }));

  const subtotal = itemsWithTotal.reduce((sum, item) => sum + item.amount, 0);
  
  const total = subtotal + 
    (invoiceInfo.cgst || 0) + 
    (invoiceInfo.sgst || 0) + 
    (invoiceInfo.igst || 0) - 
    (invoiceInfo.discount || 0);

  const invoice = await prisma.invoice.create({
    data: {
      ...invoiceInfo,
      invoiceNumber,
      subtotal,
      total,
      createdById: userId,
      items: {
        create: itemsWithTotal
      }
    },
    include: {
      items: true
    }
  });

  return invoice;
};

/**
 * Update invoice
 */
export const updateInvoice = async (invoiceId, updateData) => {
  const { items, ...invoiceInfo } = updateData;

  let data = invoiceInfo;

  // Recalculate if items are being updated
  if (items) {
    const itemsWithTotal = items.map(item => ({
      description: item.description,
      quantity: item.quantity,
      rate: item.rate,
      amount: item.quantity * item.rate
    }));

    const subtotal = itemsWithTotal.reduce((sum, item) => sum + item.amount, 0);
    
    const total = subtotal + 
      (invoiceInfo.cgst || 0) + 
      (invoiceInfo.sgst || 0) + 
      (invoiceInfo.igst || 0) - 
      (invoiceInfo.discount || 0);

    data = {
      ...invoiceInfo,
      subtotal,
      total
    };
  }

  // Delete existing items if updating items
  if (items) {
    await prisma.invoiceItem.deleteMany({
      where: { invoiceId }
    });
  }

  const invoice = await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      ...data,
      ...(items && {
        items: {
          create: items.map(item => ({
            description: item.description,
            quantity: item.quantity,
            rate: item.rate,
            amount: item.quantity * item.rate
          }))
        }
      })
    },
    include: {
      items: true
    }
  });

  return invoice;
};

/**
 * Delete invoice
 */
export const deleteInvoice = async (invoiceId) => {
  await prisma.invoice.delete({
    where: { id: invoiceId }
  });

  return { message: 'Invoice deleted successfully' };
};

/**
 * Mark invoice as paid
 */
export const markAsPaid = async (invoiceId) => {
  const invoice = await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: 'PAID',
      paidDate: new Date()
    }
  });

  // TODO: Create transaction entry in ledger

  return invoice;
};
