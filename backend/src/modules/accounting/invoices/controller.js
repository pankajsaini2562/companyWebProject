import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as invoiceService from './service.js';
import { createInvoiceSchema, updateInvoiceSchema } from './validation.js';

export const getInvoices = asyncHandler(async (req, res) => {
  const { page, limit, sortBy, sortOrder, status, fromDate, toDate, search } = req.query;

  const filters = { status, fromDate, toDate, search };
  const pagination = { page, limit, sortBy, sortOrder };

  const result = await invoiceService.getInvoices(filters, pagination);

  res.json({
    success: true,
    data: result
  });
});

export const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.getInvoiceById(req.params.id);

  res.json({
    success: true,
    data: invoice
  });
});

export const createInvoice = asyncHandler(async (req, res) => {
  const validatedData = createInvoiceSchema.parse(req.body);

  const invoice = await invoiceService.createInvoice(validatedData, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Invoice created successfully',
    data: invoice
  });
});

export const updateInvoice = asyncHandler(async (req, res) => {
  const validatedData = updateInvoiceSchema.parse(req.body);

  const invoice = await invoiceService.updateInvoice(req.params.id, validatedData);

  res.json({
    success: true,
    message: 'Invoice updated successfully',
    data: invoice
  });
});

export const deleteInvoice = asyncHandler(async (req, res) => {
  const result = await invoiceService.deleteInvoice(req.params.id);

  res.json({
    success: true,
    message: result.message
  });
});

export const markAsPaid = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.markAsPaid(req.params.id);

  res.json({
    success: true,
    message: 'Invoice marked as paid',
    data: invoice
  });
});
