import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as workLogService from './service.js';
import { createWorkLogSchema, updateWorkLogSchema } from './validation.js';

/**
 * @route   GET /api/wfh/worklogs
 * @desc    Get all work logs with filters
 * @access  Private
 */
export const getWorkLogs = asyncHandler(async (req, res) => {
  const filters = {
    employeeId: req.query.employeeId,
    fromDate: req.query.fromDate,
    toDate: req.query.toDate,
    productivity: req.query.productivity
  };

  const pagination = {
    page: req.query.page,
    limit: req.query.limit,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder
  };

  const result = await workLogService.getWorkLogs(filters, pagination, req.user.role, req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/wfh/worklogs/:id
 * @desc    Get work log by ID
 * @access  Private
 */
export const getWorkLogById = asyncHandler(async (req, res) => {
  const workLog = await workLogService.getWorkLogById(req.params.id);

  res.status(200).json({
    success: true,
    data: workLog
  });
});

/**
 * @route   POST /api/wfh/worklogs
 * @desc    Create work log
 * @access  Private
 */
export const createWorkLog = asyncHandler(async (req, res) => {
  const validatedData = createWorkLogSchema.parse(req.body);
  const workLog = await workLogService.createWorkLog(validatedData);

  res.status(201).json({
    success: true,
    message: 'Work log created successfully',
    data: workLog
  });
});

/**
 * @route   PUT /api/wfh/worklogs/:id
 * @desc    Update work log
 * @access  Private
 */
export const updateWorkLog = asyncHandler(async (req, res) => {
  const validatedData = updateWorkLogSchema.parse(req.body);
  const workLog = await workLogService.updateWorkLog(req.params.id, validatedData);

  res.status(200).json({
    success: true,
    message: 'Work log updated successfully',
    data: workLog
  });
});

/**
 * @route   DELETE /api/wfh/worklogs/:id
 * @desc    Delete work log
 * @access  Private
 */
export const deleteWorkLog = asyncHandler(async (req, res) => {
  const result = await workLogService.deleteWorkLog(req.params.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/wfh/worklogs/statistics
 * @desc    Get work log statistics
 * @access  Private (HR, ADMIN)
 */
export const getWorkLogStatistics = asyncHandler(async (req, res) => {
  const filters = {
    employeeId: req.query.employeeId,
    fromDate: req.query.fromDate,
    toDate: req.query.toDate
  };

  const stats = await workLogService.getWorkLogStatistics(filters);

  res.status(200).json({
    success: true,
    data: stats
  });
});
