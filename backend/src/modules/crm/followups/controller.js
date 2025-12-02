import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as followupService from './service.js';
import { createFollowupSchema, updateFollowupSchema, completeFollowupSchema } from './validation.js';

/**
 * @route   GET /api/crm/followups
 * @desc    Get all followups with filters
 * @access  Private
 */
export const getFollowups = asyncHandler(async (req, res) => {
  const filters = {
    leadId: req.query.leadId,
    type: req.query.type,
    isCompleted: req.query.isCompleted,
    fromDate: req.query.fromDate,
    toDate: req.query.toDate
  };

  const pagination = {
    page: req.query.page,
    limit: req.query.limit,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder
  };

  const result = await followupService.getFollowups(filters, pagination, req.user.id, req.user.role);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/crm/followups/upcoming
 * @desc    Get upcoming followups
 * @access  Private
 */
export const getUpcomingFollowups = asyncHandler(async (req, res) => {
  const days = req.query.days ? parseInt(req.query.days) : 7;
  const followups = await followupService.getUpcomingFollowups(req.user.id, req.user.role, days);

  res.status(200).json({
    success: true,
    data: followups
  });
});

/**
 * @route   GET /api/crm/followups/overdue
 * @desc    Get overdue followups
 * @access  Private
 */
export const getOverdueFollowups = asyncHandler(async (req, res) => {
  const followups = await followupService.getOverdueFollowups(req.user.id, req.user.role);

  res.status(200).json({
    success: true,
    data: followups
  });
});

/**
 * @route   GET /api/crm/followups/:id
 * @desc    Get followup by ID
 * @access  Private
 */
export const getFollowupById = asyncHandler(async (req, res) => {
  const followup = await followupService.getFollowupById(req.params.id);

  res.status(200).json({
    success: true,
    data: followup
  });
});

/**
 * @route   POST /api/crm/followups
 * @desc    Create new followup
 * @access  Private
 */
export const createFollowup = asyncHandler(async (req, res) => {
  const validatedData = createFollowupSchema.parse(req.body);
  const followup = await followupService.createFollowup(validatedData, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Followup created successfully',
    data: followup
  });
});

/**
 * @route   PUT /api/crm/followups/:id
 * @desc    Update followup
 * @access  Private
 */
export const updateFollowup = asyncHandler(async (req, res) => {
  const validatedData = updateFollowupSchema.parse(req.body);
  const followup = await followupService.updateFollowup(req.params.id, validatedData, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Followup updated successfully',
    data: followup
  });
});

/**
 * @route   DELETE /api/crm/followups/:id
 * @desc    Delete followup
 * @access  Private
 */
export const deleteFollowup = asyncHandler(async (req, res) => {
  const result = await followupService.deleteFollowup(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   PATCH /api/crm/followups/:id/complete
 * @desc    Mark followup as completed
 * @access  Private
 */
export const completeFollowup = asyncHandler(async (req, res) => {
  const { notes } = completeFollowupSchema.parse(req.body);
  const followup = await followupService.completeFollowup(req.params.id, notes, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Followup marked as completed',
    data: followup
  });
});
