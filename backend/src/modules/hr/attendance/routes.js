import express from 'express';
import * as attendanceController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// Check in/out
router.post('/checkin', authenticate, attendanceController.checkIn);
router.post('/checkout', authenticate, attendanceController.checkOut);

// Get attendance records
router.get('/', 
  authenticate, 
  requireRole('ADMIN', 'HR'), 
  attendanceController.getAttendance
);

// Get employee attendance
router.get('/employee/:employeeId', 
  authenticate, 
  attendanceController.getEmployeeAttendance
);

// Update attendance
router.put('/:id', 
  authenticate, 
  requireRole('ADMIN', 'HR'), 
  attendanceController.updateAttendance
);

// Generate attendance report
router.get('/report', 
  authenticate, 
  requireRole('ADMIN', 'HR'), 
  attendanceController.generateReport
);

export default router;
