import * as branchService from './service.js';
import { createBranchSchema, updateBranchSchema, searchBranchSchema } from './validation.js';
import logger from '../../../utils/logger.js';

/**
 * @route   POST /api/admin/branches
 * @desc    Create a new branch
 * @access  Private (ADMIN only)
 */
export const createBranch = async (req, res, next) => {
  try {
    const validatedData = createBranchSchema.parse(req.body);
    const branch = await branchService.createBranch(validatedData, req.user.role);

    logger.info(`Branch created: ${branch.id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Branch created successfully',
      data: branch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/branches
 * @desc    Get all branches
 * @access  Private (ADMIN, HR)
 */
export const getBranches = async (req, res, next) => {
  try {
    const validatedQuery = searchBranchSchema.parse(req.query);

    const filters = {
      search: validatedQuery.search,
      type: validatedQuery.type,
      city: validatedQuery.city,
      isActive: validatedQuery.isActive,
    };

    const pagination = {
      page: validatedQuery.page,
      limit: validatedQuery.limit,
      sortBy: validatedQuery.sortBy,
      sortOrder: validatedQuery.sortOrder,
    };

    const result = await branchService.getBranches(filters, pagination);

    res.json({
      success: true,
      message: 'Branches fetched successfully',
      data: result.branches,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/branches/:id
 * @desc    Get branch by ID
 * @access  Private (ADMIN, HR)
 */
export const getBranchById = async (req, res, next) => {
  try {
    const branch = await branchService.getBranchById(req.params.id);

    res.json({
      success: true,
      message: 'Branch fetched successfully',
      data: branch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/branches/:id
 * @desc    Update branch
 * @access  Private (ADMIN only)
 */
export const updateBranch = async (req, res, next) => {
  try {
    const validatedData = updateBranchSchema.parse(req.body);
    const branch = await branchService.updateBranch(req.params.id, validatedData, req.user.role);

    logger.info(`Branch updated: ${branch.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Branch updated successfully',
      data: branch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/admin/branches/:id
 * @desc    Delete branch
 * @access  Private (ADMIN only)
 */
export const deleteBranch = async (req, res, next) => {
  try {
    await branchService.deleteBranch(req.params.id, req.user.role);

    logger.info(`Branch deleted: ${req.params.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Branch deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/branches/statistics/summary
 * @desc    Get branch statistics
 * @access  Private (ADMIN, HR)
 */
export const getBranchStatistics = async (req, res, next) => {
  try {
    const stats = await branchService.getBranchStatistics();

    res.json({
      success: true,
      message: 'Branch statistics fetched successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/branches/:id/employees
 * @desc    Get employees in branch
 * @access  Private (ADMIN, HR)
 */
export const getBranchEmployees = async (req, res, next) => {
  try {
    const employees = await branchService.getBranchEmployees(req.params.id);

    res.json({
      success: true,
      message: 'Branch employees fetched successfully',
      data: employees,
    });
  } catch (error) {
    next(error);
  }
};
