import { z } from 'zod';

// Create employee validation schema
export const createEmployeeSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  employeeCode: z.string().min(1, 'Employee code is required'),
  department: z.string().min(1).optional(), // Made optional since Prisma uses departmentId
  designation: z.string().min(1, 'Designation is required'),
  dateOfJoining: z.string().datetime('Invalid date format'),
  dateOfBirth: z.string().datetime('Invalid date format').optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  bloodGroup: z.string().optional(),
  maritalStatus: z.enum(['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED']).optional(),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  permanentAddress: z.string().optional(),
  currentAddress: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyName: z.string().optional(),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  ifscCode: z.string().optional(),
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN number').optional(),
  aadharNumber: z.string().regex(/^\d{12}$/, 'Invalid Aadhar number (12 digits)').optional(),
  basicSalary: z.number().positive('Basic salary must be positive').optional(),
  hra: z.number().nonnegative().optional(),
  otherAllowances: z.number().nonnegative().optional(),
  branchId: z.string().uuid('Invalid branch ID').optional()
});

// Update employee validation schema
export const updateEmployeeSchema = z.object({
  department: z.string().min(1).optional(),
  designation: z.string().min(1).optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  bloodGroup: z.string().optional(),
  maritalStatus: z.enum(['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED']).optional(),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  permanentAddress: z.string().optional(),
  currentAddress: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyName: z.string().optional(),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  ifscCode: z.string().optional(),
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/).optional(),
  aadharNumber: z.string().regex(/^\d{12}$/).optional(),
  basicSalary: z.number().positive().optional(),
  hra: z.number().nonnegative().optional(),
  otherAllowances: z.number().nonnegative().optional(),
  branchId: z.string().uuid().optional()
});
