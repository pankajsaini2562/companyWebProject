import * as quotationRepository from './repository.js';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../../utils/errors.js';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

/**
 * Calculate quotation totals
 */
const calculateTotals = (items, discount = 0, cgstRate = 0, sgstRate = 0, igstRate = 0) => {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discountAmount = (subtotal * discount) / 100;
  const taxableAmount = subtotal - discountAmount;
  
  const cgst = (taxableAmount * cgstRate) / 100;
  const sgst = (taxableAmount * sgstRate) / 100;
  const igst = (taxableAmount * igstRate) / 100;
  
  const total = taxableAmount + cgst + sgst + igst;

  return {
    subtotal,
    discount: discountAmount,
    cgst,
    sgst,
    igst,
    total,
  };
};

/**
 * Create a new quotation
 */
export const createQuotation = async (quotationData, userId, userRole) => {
  const { items, discount, cgstRate, sgstRate, igstRate, ...restData } = quotationData;

  // Calculate amounts for each item
  const processedItems = items.map(item => ({
    ...item,
    amount: item.quantity * item.rate,
  }));

  // Calculate totals
  const totals = calculateTotals(processedItems, discount, cgstRate, sgstRate, igstRate);

  const quotationPayload = {
    ...restData,
    subtotal: totals.subtotal,
    discount: totals.discount,
    cgst: totals.cgst,
    sgst: totals.sgst,
    igst: totals.igst,
    total: totals.total,
  };

  return await quotationRepository.createQuotation(quotationPayload, processedItems, userId);
};

/**
 * Get quotation by ID
 */
export const getQuotationById = async (id, userId, userRole) => {
  const quotation = await quotationRepository.findQuotationById(id);

  if (!quotation) {
    throw new AppError('Quotation not found', 404);
  }

  // Check permissions
  if ((userRole === 'EMPLOYEE' || userRole === 'PARTNER') && quotation.createdById !== userId) {
    throw new AppError('You do not have permission to view this quotation', 403);
  }

  return quotation;
};

/**
 * Get all quotations with filters
 */
export const getQuotations = async (filters, pagination, userId, userRole) => {
  return await quotationRepository.findQuotations(filters, pagination, userId, userRole);
};

/**
 * Update quotation
 */
export const updateQuotation = async (id, updateData, userId, userRole) => {
  const quotation = await quotationRepository.findQuotationById(id);

  if (!quotation) {
    throw new AppError('Quotation not found', 404);
  }

  // Check permissions
  if ((userRole === 'EMPLOYEE' || userRole === 'PARTNER') && quotation.createdById !== userId) {
    throw new AppError('You do not have permission to update this quotation', 403);
  }

  // Cannot update converted quotations
  if (quotation.status === 'CONVERTED') {
    throw new AppError('Cannot update a converted quotation', 400);
  }

  const { items, discount, cgstRate, sgstRate, igstRate, ...restData } = updateData;

  let payload = restData;
  let processedItems = null;

  // Recalculate if items or rates changed
  if (items || discount !== undefined || cgstRate !== undefined || sgstRate !== undefined || igstRate !== undefined) {
    const finalItems = items || quotation.items;
    const finalDiscount = discount !== undefined ? discount : quotation.discount;
    const finalCgstRate = cgstRate !== undefined ? cgstRate : (quotation.cgst / quotation.subtotal) * 100;
    const finalSgstRate = sgstRate !== undefined ? sgstRate : (quotation.sgst / quotation.subtotal) * 100;
    const finalIgstRate = igstRate !== undefined ? igstRate : (quotation.igst / quotation.subtotal) * 100;

    processedItems = items ? items.map(item => ({
      ...item,
      amount: item.quantity * item.rate,
    })) : null;

    const totals = calculateTotals(
      processedItems || finalItems,
      finalDiscount,
      finalCgstRate,
      finalSgstRate,
      finalIgstRate
    );

    payload = {
      ...payload,
      subtotal: totals.subtotal,
      discount: totals.discount,
      cgst: totals.cgst,
      sgst: totals.sgst,
      igst: totals.igst,
      total: totals.total,
    };
  }

  return await quotationRepository.updateQuotation(id, payload, processedItems);
};

/**
 * Delete quotation
 */
export const deleteQuotation = async (id, userId, userRole) => {
  const quotation = await quotationRepository.findQuotationById(id);

  if (!quotation) {
    throw new AppError('Quotation not found', 404);
  }

  // Only admins and accounts can delete
  if (!['ADMIN', 'ACCOUNTS'].includes(userRole)) {
    throw new AppError('You do not have permission to delete quotations', 403);
  }

  return await quotationRepository.deleteQuotation(id);
};

/**
 * Get quotation statistics
 */
export const getQuotationStatistics = async (userId, userRole) => {
  return await quotationRepository.getQuotationStats(userId, userRole);
};

/**
 * Convert quotation to invoice
 */
export const convertToInvoice = async (quotationId, invoiceData, userId, userRole) => {
  const quotation = await quotationRepository.findQuotationById(quotationId);

  if (!quotation) {
    throw new AppError('Quotation not found', 404);
  }

  if (quotation.status === 'CONVERTED') {
    throw new AppError('Quotation is already converted', 400);
  }

  if (quotation.status !== 'ACCEPTED') {
    throw new AppError('Only accepted quotations can be converted to invoices', 400);
  }

  // Create invoice from quotation
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  
  const lastInvoice = await prisma.invoice.findFirst({
    where: { invoiceNumber: { startsWith: `INV-${year}${month}` } },
    orderBy: { invoiceNumber: 'desc' },
  });

  let nextNumber = 1;
  if (lastInvoice) {
    const lastNumber = parseInt(lastInvoice.invoiceNumber.split('-')[2]);
    nextNumber = lastNumber + 1;
  }

  const invoiceNumber = `INV-${year}${month}-${String(nextNumber).padStart(4, '0')}`;

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      quotationId: quotation.id,
      clientName: quotation.clientName,
      clientEmail: quotation.clientEmail,
      clientPhone: quotation.clientPhone,
      clientAddress: quotation.clientAddress,
      subtotal: quotation.subtotal,
      cgst: quotation.cgst,
      sgst: quotation.sgst,
      igst: quotation.igst,
      discount: quotation.discount,
      total: quotation.total,
      status: 'DRAFT',
      dueDate: invoiceData.dueDate,
      notes: invoiceData.notes || quotation.notes,
      createdById: userId,
      items: {
        create: quotation.items.map(item => ({
          description: item.description,
          quantity: item.quantity,
          rate: item.rate,
          amount: item.amount,
        })),
      },
    },
    include: {
      items: true,
    },
  });

  // Update quotation status
  await quotationRepository.updateQuotation(quotationId, { status: 'CONVERTED' }, null);

  return invoice;
};

/**
 * Generate quotation PDF
 */
export const generateQuotationPDF = async (quotationId, userId, userRole) => {
  const quotation = await getQuotationById(quotationId, userId, userRole);

  const uploadsDir = path.join(process.cwd(), 'uploads', 'quotations');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const filename = `${quotation.quotationNumber}.pdf`;
  const filepath = path.join(uploadsDir, filename);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filepath);

    doc.pipe(stream);

    // Header
    doc.fontSize(20).text('QUOTATION', { align: 'center' });
    doc.fontSize(10).text(quotation.quotationNumber, { align: 'center' });
    doc.moveDown();

    // Company info (you can customize this)
    doc.fontSize(12).text('Your Company Name', { align: 'left' });
    doc.fontSize(10).text('Your Address', { align: 'left' });
    doc.moveDown();

    // Client info
    doc.fontSize(12).text(`To: ${quotation.clientName}`);
    if (quotation.clientEmail) doc.fontSize(10).text(quotation.clientEmail);
    if (quotation.clientPhone) doc.fontSize(10).text(quotation.clientPhone);
    if (quotation.clientAddress) doc.fontSize(10).text(quotation.clientAddress);
    doc.moveDown();

    // Date
    doc.fontSize(10).text(`Date: ${new Date(quotation.createdAt).toLocaleDateString()}`);
    if (quotation.validUntil) {
      doc.text(`Valid Until: ${new Date(quotation.validUntil).toLocaleDateString()}`);
    }
    doc.moveDown();

    // Table header
    const tableTop = doc.y;
    doc.fontSize(10).text('Description', 50, tableTop, { width: 200 });
    doc.text('Qty', 260, tableTop, { width: 50 });
    doc.text('Rate', 320, tableTop, { width: 80, align: 'right' });
    doc.text('Amount', 410, tableTop, { width: 100, align: 'right' });
    doc.moveDown();

    // Items
    let y = doc.y;
    quotation.items.forEach(item => {
      doc.fontSize(9)
        .text(item.description, 50, y, { width: 200 })
        .text(item.quantity.toString(), 260, y, { width: 50 })
        .text(parseFloat(item.rate).toFixed(2), 320, y, { width: 80, align: 'right' })
        .text(parseFloat(item.amount).toFixed(2), 410, y, { width: 100, align: 'right' });
      y += 20;
    });

    doc.moveDown();
    y = doc.y + 10;

    // Totals
    doc.fontSize(10)
      .text('Subtotal:', 350, y)
      .text(parseFloat(quotation.subtotal).toFixed(2), 410, y, { width: 100, align: 'right' });
    y += 20;

    if (quotation.discount > 0) {
      doc.text('Discount:', 350, y)
        .text(parseFloat(quotation.discount).toFixed(2), 410, y, { width: 100, align: 'right' });
      y += 20;
    }

    if (quotation.cgst > 0) {
      doc.text('CGST:', 350, y)
        .text(parseFloat(quotation.cgst).toFixed(2), 410, y, { width: 100, align: 'right' });
      y += 20;
    }

    if (quotation.sgst > 0) {
      doc.text('SGST:', 350, y)
        .text(parseFloat(quotation.sgst).toFixed(2), 410, y, { width: 100, align: 'right' });
      y += 20;
    }

    if (quotation.igst > 0) {
      doc.text('IGST:', 350, y)
        .text(parseFloat(quotation.igst).toFixed(2), 410, y, { width: 100, align: 'right' });
      y += 20;
    }

    doc.fontSize(12)
      .text('Total:', 350, y, { bold: true })
      .text(parseFloat(quotation.total).toFixed(2), 410, y, { width: 100, align: 'right', bold: true });

    if (quotation.notes) {
      doc.moveDown(2);
      doc.fontSize(10).text('Notes:', { underline: true });
      doc.fontSize(9).text(quotation.notes);
    }

    doc.end();

    stream.on('finish', () => {
      resolve({ filename, filepath });
    });

    stream.on('error', reject);
  });
};
