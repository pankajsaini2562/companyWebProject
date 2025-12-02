import { z } from 'zod';

// Check-in validation schema
export const checkInSchema = z.object({
  employeeId: z.string().uuid('Invalid employee ID'),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  photoPath: z.string().optional()
});

// Check-out validation schema
export const checkOutSchema = z.object({
  employeeId: z.string().uuid('Invalid employee ID'),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  photoPath: z.string().optional()
});

// Update attendance validation schema
export const updateAttendanceSchema = z.object({
  status: z.enum(['PRESENT', 'ABSENT', 'HALF_DAY', 'LATE', 'ON_LEAVE', 'WFH']).optional(),
  workHours: z.number().nonnegative().optional(),
  overtime: z.number().nonnegative().optional(),
  notes: z.string().optional()
});

// Attendance report validation schema
export const reportSchema = z.object({
  fromDate: z.string().datetime('Invalid from date'),
  toDate: z.string().datetime('Invalid to date'),
  department: z.string().optional()
});
