import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as leadService from './service.js';
import {
  createLeadSchema,
  updateLeadSchema,
  updateStatusSchema,
  assignLeadSchema
} from './validation.js';

/**
 * @route   GET /api/v1/crm/leads
 * @desc    Get all leads with filters and pagination
 * @access  Private
 */
export const getLeads = asyncHandler(async (req, res) => {
  const { page, limit, sortBy, sortOrder, status, source, search } = req.query;

  const filters = { status, source, search };
  const pagination = { page, limit, sortBy, sortOrder };

  const result = await leadService.getLeads(
    filters,
    pagination,
    req.user.id,
    req.user.role
  );

  res.json({
    success: true,
    data: result
  });
});

/**
 * @route   GET /api/v1/crm/leads/:id
 * @desc    Get lead by ID
 * @access  Private
 */
export const getLeadById = asyncHandler(async (req, res) => {
  const lead = await leadService.getLeadById(
    req.params.id,
    req.user.id,
    req.user.role
  );

  res.json({
    success: true,
    data: lead
  });
});

/**
 * @route   POST /api/v1/crm/leads
 * @desc    Create new lead
 * @access  Private
 */
export const createLead = asyncHandler(async (req, res) => {
  // Validate request body
  const validatedData = createLeadSchema.parse(req.body);

  const lead = await leadService.createLead(validatedData, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Lead created successfully',
    data: lead
  });
});

/**
 * @route   PUT /api/v1/crm/leads/:id
 * @desc    Update lead
 * @access  Private
 */
export const updateLead = asyncHandler(async (req, res) => {
  // Validate request body
  const validatedData = updateLeadSchema.parse(req.body);

  const lead = await leadService.updateLead(
    req.params.id,
    validatedData,
    req.user.id,
    req.user.role
  );

  res.json({
    success: true,
    message: 'Lead updated successfully',
    data: lead
  });
});

/**
 * @route   DELETE /api/v1/crm/leads/:id
 * @desc    Delete lead
 * @access  Private (Admin, HR only)
 */
export const deleteLead = asyncHandler(async (req, res) => {
  const result = await leadService.deleteLead(
    req.params.id,
    req.user.id,
    req.user.role
  );

  res.json({
    success: true,
    message: result.message
  });
});

/**
 * @route   PATCH /api/v1/crm/leads/:id/status
 * @desc    Update lead status
 * @access  Private
 */
export const updateLeadStatus = asyncHandler(async (req, res) => {
  // Validate request body
  const { status } = updateStatusSchema.parse(req.body);

  const lead = await leadService.updateLeadStatus(
    req.params.id,
    status,
    req.user.id,
    req.user.role
  );

  res.json({
    success: true,
    message: 'Lead status updated successfully',
    data: lead
  });
});

/**
 * @route   PATCH /api/v1/crm/leads/:id/assign
 * @desc    Assign lead to user
 * @access  Private (Admin, HR only)
 */
export const assignLead = asyncHandler(async (req, res) => {
  // Validate request body
  const { assignToId } = assignLeadSchema.parse(req.body);

  const lead = await leadService.assignLead(
    req.params.id,
    assignToId,
    req.user.id,
    req.user.role
  );

  res.json({
    success: true,
    message: 'Lead assigned successfully',
    data: lead
  });
});

/**
 * @route   GET /api/v1/crm/leads/pipeline
 * @desc    Get lead pipeline view
 * @access  Private
 */
export const getLeadPipeline = asyncHandler(async (req, res) => {
  const pipeline = await leadService.getLeadPipeline(
    req.user.id,
    req.user.role
  );

  res.json({
    success: true,
    data: pipeline
  });
});
