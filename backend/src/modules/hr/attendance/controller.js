import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as attendanceService from './service.js';
import { 
  checkInSchema, 
  checkOutSchema, 
  updateAttendanceSchema,
  reportSchema 
} from './validation.js';

/**
 * Check in employee
 */
export const checkIn = asyncHandler(async (req, res) => {
  const validatedData = checkInSchema.parse(req.body);

  const attendance = await attendanceService.checkIn(
    validatedData.employeeId,
    validatedData
  );

  res.status(201).json({
    success: true,
    message: 'Checked in successfully',
    data: attendance
  });
});

/**
 * Check out employee
 */
export const checkOut = asyncHandler(async (req, res) => {
  const validatedData = checkOutSchema.parse(req.body);

  const attendance = await attendanceService.checkOut(
    validatedData.employeeId,
    validatedData
  );

  res.json({
    success: true,
    message: 'Checked out successfully',
    data: attendance
  });
});

/**
 * Get attendance records
 */
export const getAttendance = asyncHandler(async (req, res) => {
  const { page, limit, sortBy, sortOrder, employeeId, fromDate, toDate, status } = req.query;

  const filters = { employeeId, fromDate, toDate, status };
  const pagination = { page, limit, sortBy, sortOrder };

  const result = await attendanceService.getAttendance(filters, pagination);

  res.json({
    success: true,
    data: result
  });
});

/**
 * Get employee attendance
 */
export const getEmployeeAttendance = asyncHandler(async (req, res) => {
  const { fromDate, toDate } = req.query;
  
  const result = await attendanceService.getEmployeeAttendance(
    req.params.employeeId,
    { fromDate, toDate }
  );

  res.json({
    success: true,
    data: result
  });
});

/**
 * Update attendance record
 */
export const updateAttendance = asyncHandler(async (req, res) => {
  const validatedData = updateAttendanceSchema.parse(req.body);

  const attendance = await attendanceService.updateAttendance(
    req.params.id,
    validatedData
  );

  res.json({
    success: true,
    message: 'Attendance updated successfully',
    data: attendance
  });
});

/**
 * Generate attendance report
 */
export const generateReport = asyncHandler(async (req, res) => {
  const validatedData = reportSchema.parse(req.query);

  const report = await attendanceService.generateAttendanceReport(validatedData);

  res.json({
    success: true,
    data: report
  });
});
