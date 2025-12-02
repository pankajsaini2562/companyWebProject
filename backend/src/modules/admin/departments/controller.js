import * as departmentService from './service.js';
import { createDepartmentSchema, updateDepartmentSchema, searchDepartmentSchema } from './validation.js';
import logger from '../../../utils/logger.js';

/**
 * @route   POST /api/admin/departments
 * @desc    Create a new department
 * @access  Private (ADMIN only)
 */
export const createDepartment = async (req, res, next) => {
  try {
    const validatedData = createDepartmentSchema.parse(req.body);
    const department = await departmentService.createDepartment(validatedData, req.user.role);

    logger.info(`Department created: ${department.id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/departments
 * @desc    Get all departments
 * @access  Private (ADMIN, HR)
 */
export const getDepartments = async (req, res, next) => {
  try {
    const validatedQuery = searchDepartmentSchema.parse(req.query);

    const filters = {
      search: validatedQuery.search,
      isActive: validatedQuery.isActive,
    };

    const pagination = {
      page: validatedQuery.page,
      limit: validatedQuery.limit,
      sortBy: validatedQuery.sortBy,
      sortOrder: validatedQuery.sortOrder,
    };

    const result = await departmentService.getDepartments(filters, pagination);

    res.json({
      success: true,
      message: 'Departments fetched successfully',
      data: result.departments,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/departments/:id
 * @desc    Get department by ID
 * @access  Private (ADMIN, HR)
 */
export const getDepartmentById = async (req, res, next) => {
  try {
    const department = await departmentService.getDepartmentById(req.params.id);

    res.json({
      success: true,
      message: 'Department fetched successfully',
      data: department,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/departments/:id
 * @desc    Update department
 * @access  Private (ADMIN only)
 */
export const updateDepartment = async (req, res, next) => {
  try {
    const validatedData = updateDepartmentSchema.parse(req.body);
    const department = await departmentService.updateDepartment(req.params.id, validatedData, req.user.role);

    logger.info(`Department updated: ${department.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Department updated successfully',
      data: department,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/admin/departments/:id
 * @desc    Delete department
 * @access  Private (ADMIN only)
 */
export const deleteDepartment = async (req, res, next) => {
  try {
    await departmentService.deleteDepartment(req.params.id, req.user.role);

    logger.info(`Department deleted: ${req.params.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Department deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/departments/statistics/summary
 * @desc    Get department statistics
 * @access  Private (ADMIN, HR)
 */
export const getDepartmentStatistics = async (req, res, next) => {
  try {
    const stats = await departmentService.getDepartmentStatistics();

    res.json({
      success: true,
      message: 'Department statistics fetched successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/departments/:id/employees
 * @desc    Get employees in department
 * @access  Private (ADMIN, HR)
 */
export const getDepartmentEmployees = async (req, res, next) => {
  try {
    const employees = await departmentService.getDepartmentEmployees(req.params.id);

    res.json({
      success: true,
      message: 'Department employees fetched successfully',
      data: employees,
    });
  } catch (error) {
    next(error);
  }
};
