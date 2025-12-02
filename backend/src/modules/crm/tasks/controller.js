import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as taskService from './service.js';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from './validation.js';

/**
 * @route   GET /api/crm/tasks
 * @desc    Get all tasks with filters
 * @access  Private
 */
export const getTasks = asyncHandler(async (req, res) => {
  const filters = {
    leadId: req.query.leadId,
    assignedToId: req.query.assignedToId,
    status: req.query.status,
    priority: req.query.priority,
    overdue: req.query.overdue
  };

  const pagination = {
    page: req.query.page,
    limit: req.query.limit,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder
  };

  const result = await taskService.getTasks(filters, pagination, req.user.id, req.user.role);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/crm/tasks/my-tasks
 * @desc    Get my tasks
 * @access  Private
 */
export const getMyTasks = asyncHandler(async (req, res) => {
  const filters = {
    status: req.query.status,
    priority: req.query.priority
  };

  const result = await taskService.getMyTasks(req.user.id, filters);

  res.status(200).json({
    success: true,
    data: result
  });
});

/**
 * @route   GET /api/crm/tasks/overdue
 * @desc    Get overdue tasks
 * @access  Private
 */
export const getOverdueTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.getOverdueTasks(req.user.id, req.user.role);

  res.status(200).json({
    success: true,
    data: tasks
  });
});

/**
 * @route   GET /api/crm/tasks/:id
 * @desc    Get task by ID
 * @access  Private
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id);

  res.status(200).json({
    success: true,
    data: task
  });
});

/**
 * @route   POST /api/crm/tasks
 * @desc    Create new task
 * @access  Private
 */
export const createTask = asyncHandler(async (req, res) => {
  const validatedData = createTaskSchema.parse(req.body);
  const task = await taskService.createTask(validatedData);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task
  });
});

/**
 * @route   PUT /api/crm/tasks/:id
 * @desc    Update task
 * @access  Private
 */
export const updateTask = asyncHandler(async (req, res) => {
  const validatedData = updateTaskSchema.parse(req.body);
  const task = await taskService.updateTask(req.params.id, validatedData);

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: task
  });
});

/**
 * @route   DELETE /api/crm/tasks/:id
 * @desc    Delete task
 * @access  Private
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const result = await taskService.deleteTask(req.params.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   PATCH /api/crm/tasks/:id/status
 * @desc    Update task status
 * @access  Private
 */
export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = updateTaskStatusSchema.parse(req.body);
  const task = await taskService.updateTaskStatus(req.params.id, status);

  res.status(200).json({
    success: true,
    message: 'Task status updated successfully',
    data: task
  });
});
