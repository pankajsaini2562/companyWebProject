import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as userService from './service.js';
import * as validation from './validation.js';

/**
 * @route   GET /api/v1/admin/users
 * @desc    Get all users with pagination and filters
 * @access  Private (Admin only)
 */
export const getUsers = asyncHandler(async (req, res) => {
  const filters = validation.getUsersQuerySchema.parse(req.query);
  const result = await userService.getUsers(filters);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @route   GET /api/v1/admin/users/:id
 * @desc    Get user by ID
 * @access  Private (Admin only)
 */
export const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);

  res.json({
    success: true,
    data: user
  });
});

/**
 * @route   POST /api/v1/admin/users
 * @desc    Create new user
 * @access  Private (Admin only)
 */
export const createUser = asyncHandler(async (req, res) => {
  const validatedData = validation.createUserSchema.parse(req.body);
  const user = await userService.createUser(validatedData);

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: user
  });
});

/**
 * @route   PUT /api/v1/admin/users/:id
 * @desc    Update user
 * @access  Private (Admin only)
 */
export const updateUser = asyncHandler(async (req, res) => {
  const validatedData = validation.updateUserSchema.parse(req.body);
  const user = await userService.updateUser(req.params.id, validatedData);

  res.json({
    success: true,
    message: 'User updated successfully',
    data: user
  });
});

/**
 * @route   DELETE /api/v1/admin/users/:id
 * @desc    Delete user (soft delete)
 * @access  Private (Admin only)
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const result = await userService.deleteUser(req.params.id);

  res.json({
    success: true,
    message: result.message
  });
});

/**
 * @route   PATCH /api/v1/admin/users/:id/status
 * @desc    Update user status
 * @access  Private (Admin only)
 */
export const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = validation.updateStatusSchema.parse(req.body);
  const user = await userService.updateUserStatus(req.params.id, isActive);

  res.json({
    success: true,
    message: 'User status updated successfully',
    data: user
  });
});

/**
 * @route   PATCH /api/v1/admin/users/:id/role
 * @desc    Update user role
 * @access  Private (Admin only)
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = validation.updateRoleSchema.parse(req.body);
  const user = await userService.updateUserRole(req.params.id, role);

  res.json({
    success: true,
    message: 'User role updated successfully',
    data: user
  });
});
