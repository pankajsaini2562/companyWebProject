import { asyncHandler } from '../../middleware/error.middleware.js';
import * as dashboardService from './service.js';

/**
 * @route   GET /api/v1/dashboard/admin
 * @desc    Get admin dashboard statistics
 * @access  Private (Admin only)
 */
export const getAdminDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getAdminDashboard();
  
  res.json({
    success: true,
    data
  });
});

/**
 * @route   GET /api/v1/dashboard/hr
 * @desc    Get HR dashboard statistics
 * @access  Private (HR only)
 */
export const getHRDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getHRDashboard();
  
  res.json({
    success: true,
    data
  });
});

/**
 * @route   GET /api/v1/dashboard/employee
 * @desc    Get employee dashboard statistics
 * @access  Private (Employee)
 */
export const getEmployeeDashboard = asyncHandler(async (req, res) => {
  // Get employee ID from user
  const employee = await prisma.employee.findUnique({
    where: { userId: req.user.id }
  });

  if (!employee) {
    throw new ApiError(404, 'Employee profile not found');
  }

  const data = await dashboardService.getEmployeeDashboard(employee.id);
  
  res.json({
    success: true,
    data
  });
});

/**
 * @route   GET /api/v1/dashboard/accounts
 * @desc    Get accounts dashboard statistics
 * @access  Private (Accounts only)
 */
export const getAccountsDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getAccountsDashboard();
  
  res.json({
    success: true,
    data
  });
});
