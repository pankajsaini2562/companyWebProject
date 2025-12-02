import * as quotationService from './service.js';
import { createQuotationSchema, updateQuotationSchema, searchQuotationSchema, convertToInvoiceSchema } from './validation.js';
import logger from '../../../utils/logger.js';

/**
 * @route   POST /api/accounting/quotations
 * @desc    Create a new quotation
 * @access  Private (ADMIN, ACCOUNTS, EMPLOYEE, PARTNER)
 */
export const createQuotation = async (req, res, next) => {
  try {
    const validatedData = createQuotationSchema.parse(req.body);
    const quotation = await quotationService.createQuotation(validatedData, req.user.id, req.user.role);

    logger.info(`Quotation created: ${quotation.id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Quotation created successfully',
      data: quotation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/accounting/quotations
 * @desc    Get all quotations with filters
 * @access  Private (ADMIN, ACCOUNTS, EMPLOYEE, PARTNER)
 */
export const getQuotations = async (req, res, next) => {
  try {
    const validatedQuery = searchQuotationSchema.parse(req.query);

    const filters = {
      search: validatedQuery.search,
      status: validatedQuery.status,
      leadId: validatedQuery.leadId,
      fromDate: validatedQuery.fromDate,
      toDate: validatedQuery.toDate,
    };

    const pagination = {
      page: validatedQuery.page,
      limit: validatedQuery.limit,
      sortBy: validatedQuery.sortBy,
      sortOrder: validatedQuery.sortOrder,
    };

    const result = await quotationService.getQuotations(filters, pagination, req.user.id, req.user.role);

    res.json({
      success: true,
      message: 'Quotations fetched successfully',
      data: result.quotations,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/accounting/quotations/:id
 * @desc    Get quotation by ID
 * @access  Private (ADMIN, ACCOUNTS, EMPLOYEE, PARTNER)
 */
export const getQuotationById = async (req, res, next) => {
  try {
    const quotation = await quotationService.getQuotationById(req.params.id, req.user.id, req.user.role);

    res.json({
      success: true,
      message: 'Quotation fetched successfully',
      data: quotation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/accounting/quotations/:id
 * @desc    Update quotation
 * @access  Private (ADMIN, ACCOUNTS, EMPLOYEE, PARTNER)
 */
export const updateQuotation = async (req, res, next) => {
  try {
    const validatedData = updateQuotationSchema.parse(req.body);
    const quotation = await quotationService.updateQuotation(req.params.id, validatedData, req.user.id, req.user.role);

    logger.info(`Quotation updated: ${quotation.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Quotation updated successfully',
      data: quotation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/accounting/quotations/:id
 * @desc    Delete quotation
 * @access  Private (ADMIN, ACCOUNTS only)
 */
export const deleteQuotation = async (req, res, next) => {
  try {
    await quotationService.deleteQuotation(req.params.id, req.user.id, req.user.role);

    logger.info(`Quotation deleted: ${req.params.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Quotation deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/accounting/quotations/statistics/summary
 * @desc    Get quotation statistics
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getQuotationStatistics = async (req, res, next) => {
  try {
    const stats = await quotationService.getQuotationStatistics(req.user.id, req.user.role);

    res.json({
      success: true,
      message: 'Quotation statistics fetched successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/accounting/quotations/:id/convert-to-invoice
 * @desc    Convert quotation to invoice
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const convertToInvoice = async (req, res, next) => {
  try {
    const validatedData = convertToInvoiceSchema.parse(req.body);
    const invoice = await quotationService.convertToInvoice(
      req.params.id,
      validatedData,
      req.user.id,
      req.user.role
    );

    logger.info(`Quotation ${req.params.id} converted to invoice ${invoice.id} by user ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Quotation converted to invoice successfully',
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/accounting/quotations/:id/pdf
 * @desc    Generate and download quotation PDF
 * @access  Private (ADMIN, ACCOUNTS, EMPLOYEE, PARTNER)
 */
export const downloadQuotationPDF = async (req, res, next) => {
  try {
    const { filename, filepath } = await quotationService.generateQuotationPDF(
      req.params.id,
      req.user.id,
      req.user.role
    );

    res.download(filepath, filename, (err) => {
      if (err) {
        logger.error('Error downloading quotation PDF:', err);
        next(err);
      }
    });
  } catch (error) {
    next(error);
  }
};
