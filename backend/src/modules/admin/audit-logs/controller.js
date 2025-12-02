import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as auditLogService from './service.js';

/**
 * @route   GET /api/v1/admin/audit-logs
 * @desc    Get audit logs with filters
 * @access  Private (Admin only)
 */
export const getAuditLogs = asyncHandler(async (req, res) => {
  const filters = {
    page: req.query.page ? parseInt(req.query.page, 10) : 1,
    limit: req.query.limit ? parseInt(req.query.limit, 10) : 20,
    userId: req.query.userId,
    action: req.query.action,
    resource: req.query.resource,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  };

  const result = await auditLogService.getAuditLogs(filters);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @route   GET /api/v1/admin/audit-logs/:id
 * @desc    Get audit log by ID
 * @access  Private (Admin only)
 */
export const getAuditLogById = asyncHandler(async (req, res) => {
  const log = await auditLogService.getAuditLogById(req.params.id);

  res.json({
    success: true,
    data: log
  });
});
