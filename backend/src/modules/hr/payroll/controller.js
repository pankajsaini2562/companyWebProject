import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as payrollService from './service.js';
import { createPayrollSchema, updatePayrollSchema, processPayrollSchema } from './validation.js';

/**
 * @route   GET /api/hr/payroll
 * @desc    Get all payroll records with filters
 * @access  Private (HR, ADMIN)
 */
export const getPayrollRecords = asyncHandler(async (req, res) => {
  const filters = {
    employeeId: req.query.employeeId,
    month: req.query.month,
    year: req.query.year,
    status: req.query.status
  };

  const pagination = {
    page: req.query.page,
    limit: req.query.limit,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder
  };

  const result = await payrollService.getPayrollRecords(filters, pagination);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/hr/payroll/:id
 * @desc    Get payroll by ID
 * @access  Private
 */
export const getPayrollById = asyncHandler(async (req, res) => {
  const payroll = await payrollService.getPayrollById(req.params.id);

  res.status(200).json({
    success: true,
    data: payroll
  });
});

/**
 * @route   POST /api/hr/payroll
 * @desc    Create payroll record
 * @access  Private (HR, ADMIN)
 */
export const createPayroll = asyncHandler(async (req, res) => {
  const validatedData = createPayrollSchema.parse(req.body);
  const payroll = await payrollService.createPayroll(validatedData);

  res.status(201).json({
    success: true,
    message: 'Payroll record created successfully',
    data: payroll
  });
});

/**
 * @route   PUT /api/hr/payroll/:id
 * @desc    Update payroll record
 * @access  Private (HR, ADMIN)
 */
export const updatePayroll = asyncHandler(async (req, res) => {
  const validatedData = updatePayrollSchema.parse(req.body);
  const payroll = await payrollService.updatePayroll(req.params.id, validatedData);

  res.status(200).json({
    success: true,
    message: 'Payroll record updated successfully',
    data: payroll
  });
});

/**
 * @route   DELETE /api/hr/payroll/:id
 * @desc    Delete payroll record
 * @access  Private (HR, ADMIN)
 */
export const deletePayroll = asyncHandler(async (req, res) => {
  const result = await payrollService.deletePayroll(req.params.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   PATCH /api/hr/payroll/:id/process
 * @desc    Process payroll
 * @access  Private (HR, ADMIN)
 */
export const processPayroll = asyncHandler(async (req, res) => {
  const payroll = await payrollService.processPayroll(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Payroll processed successfully',
    data: payroll
  });
});

/**
 * @route   PATCH /api/hr/payroll/:id/pay
 * @desc    Mark payroll as paid
 * @access  Private (HR, ADMIN)
 */
export const markAsPaid = asyncHandler(async (req, res) => {
  const { paidOn } = processPayrollSchema.parse(req.body);
  const payroll = await payrollService.markAsPaid(req.params.id, paidOn);

  res.status(200).json({
    success: true,
    message: 'Payroll marked as paid successfully',
    data: payroll
  });
});

/**
 * @route   POST /api/hr/payroll/generate-bulk
 * @desc    Generate bulk payroll for all employees
 * @access  Private (HR, ADMIN)
 */
export const generateBulkPayroll = asyncHandler(async (req, res) => {
  const { month, year } = req.body;

  if (!month || !year) {
    throw new Error('Month and year are required');
  }

  const result = await payrollService.generateBulkPayroll(parseInt(month), parseInt(year));

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/hr/payroll/statistics
 * @desc    Get payroll statistics
 * @access  Private (HR, ADMIN)
 */
export const getPayrollStatistics = asyncHandler(async (req, res) => {
  const filters = {
    month: req.query.month,
    year: req.query.year
  };

  const stats = await payrollService.getPayrollStatistics(filters);

  res.status(200).json({
    success: true,
    data: stats
  });
});
