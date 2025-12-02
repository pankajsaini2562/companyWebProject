import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as leaveService from './service.js';
import { createLeaveSchema, updateLeaveSchema, approveRejectLeaveSchema } from './validation.js';

/**
 * @route   GET /api/hr/leaves
 * @desc    Get all leaves with filters
 * @access  Private (HR, ADMIN)
 */
export const getLeaves = asyncHandler(async (req, res) => {
  const filters = {
    employeeId: req.query.employeeId,
    status: req.query.status,
    type: req.query.type,
    fromDate: req.query.fromDate,
    toDate: req.query.toDate
  };

  const pagination = {
    page: req.query.page,
    limit: req.query.limit,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder
  };

  const result = await leaveService.getLeaves(filters, pagination, req.user.role, req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/hr/leaves/:id
 * @desc    Get leave by ID
 * @access  Private
 */
export const getLeaveById = asyncHandler(async (req, res) => {
  const leave = await leaveService.getLeaveById(req.params.id);

  res.status(200).json({
    success: true,
    data: leave
  });
});

/**
 * @route   POST /api/hr/leaves
 * @desc    Create new leave request
 * @access  Private
 */
export const createLeave = asyncHandler(async (req, res) => {
  const validatedData = createLeaveSchema.parse(req.body);
  const leave = await leaveService.createLeave(validatedData, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Leave request submitted successfully',
    data: leave
  });
});

/**
 * @route   PUT /api/hr/leaves/:id
 * @desc    Update leave request
 * @access  Private
 */
export const updateLeave = asyncHandler(async (req, res) => {
  const validatedData = updateLeaveSchema.parse(req.body);
  const leave = await leaveService.updateLeave(req.params.id, validatedData, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Leave request updated successfully',
    data: leave
  });
});

/**
 * @route   PATCH /api/hr/leaves/:id/approve-reject
 * @desc    Approve or reject leave
 * @access  Private (HR, ADMIN)
 */
export const approveRejectLeave = asyncHandler(async (req, res) => {
  const { action, comments } = approveRejectLeaveSchema.parse(req.body);
  const leave = await leaveService.approveRejectLeave(
    req.params.id,
    action,
    req.user.id,
    comments
  );

  res.status(200).json({
    success: true,
    message: `Leave request ${action.toLowerCase()}d successfully`,
    data: leave
  });
});

/**
 * @route   PATCH /api/hr/leaves/:id/cancel
 * @desc    Cancel leave request
 * @access  Private
 */
export const cancelLeave = asyncHandler(async (req, res) => {
  const leave = await leaveService.cancelLeave(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Leave request cancelled successfully',
    data: leave
  });
});

/**
 * @route   GET /api/hr/leaves/balance/:employeeId
 * @desc    Get leave balance for employee
 * @access  Private
 */
export const getLeaveBalance = asyncHandler(async (req, res) => {
  const balance = await leaveService.getLeaveBalance(req.params.employeeId);

  res.status(200).json({
    success: true,
    data: balance
  });
});

/**
 * @route   GET /api/hr/leaves/statistics
 * @desc    Get leave statistics
 * @access  Private (HR, ADMIN)
 */
export const getLeaveStatistics = asyncHandler(async (req, res) => {
  const filters = {
    fromDate: req.query.fromDate,
    toDate: req.query.toDate,
    department: req.query.department
  };

  const stats = await leaveService.getLeaveStatistics(filters);

  res.status(200).json({
    success: true,
    data: stats
  });
});
