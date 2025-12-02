import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as employeeService from './service.js';
import { createEmployeeSchema, updateEmployeeSchema } from './validation.js';

/**
 * Get all employees
 */
export const getEmployees = asyncHandler(async (req, res) => {
  const { page, limit, sortBy, sortOrder, department, designation, isActive, search } = req.query;

  const filters = { department, designation, isActive, search };
  const pagination = { page, limit, sortBy, sortOrder };

  const result = await employeeService.getEmployees(filters, pagination);

  res.json({
    success: true,
    data: result
  });
});

/**
 * Get employee by ID
 */
export const getEmployeeById = asyncHandler(async (req, res) => {
  const employee = await employeeService.getEmployeeById(req.params.id);

  res.json({
    success: true,
    data: employee
  });
});

/**
 * Create new employee
 */
export const createEmployee = asyncHandler(async (req, res) => {
  const validatedData = createEmployeeSchema.parse(req.body);

  const employee = await employeeService.createEmployee(validatedData);

  res.status(201).json({
    success: true,
    message: 'Employee created successfully',
    data: employee
  });
});

/**
 * Update employee
 */
export const updateEmployee = asyncHandler(async (req, res) => {
  const validatedData = updateEmployeeSchema.parse(req.body);

  const employee = await employeeService.updateEmployee(req.params.id, validatedData);

  res.json({
    success: true,
    message: 'Employee updated successfully',
    data: employee
  });
});

/**
 * Delete employee
 */
export const deleteEmployee = asyncHandler(async (req, res) => {
  const result = await employeeService.deleteEmployee(req.params.id);

  res.json({
    success: true,
    message: result.message
  });
});

/**
 * Get employee profile
 */
export const getEmployeeProfile = asyncHandler(async (req, res) => {
  const profile = await employeeService.getEmployeeProfile(req.params.id);

  res.json({
    success: true,
    data: profile
  });
});
