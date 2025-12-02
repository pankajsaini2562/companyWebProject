import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as expenseService from './service.js';
import { createExpenseSchema, updateExpenseSchema, approveRejectExpenseSchema, markPaidSchema } from './validation.js';

/**
 * @route   GET /api/accounting/expenses
 * @desc    Get all expenses with filters
 * @access  Private
 */
export const getExpenses = asyncHandler(async (req, res) => {
  const filters = {
    status: req.query.status,
    category: req.query.category,
    fromDate: req.query.fromDate,
    toDate: req.query.toDate,
    submittedById: req.query.submittedById
  };

  const pagination = {
    page: req.query.page,
    limit: req.query.limit,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder
  };

  const result = await expenseService.getExpenses(filters, pagination, req.user.role, req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   GET /api/accounting/expenses/:id
 * @desc    Get expense by ID
 * @access  Private
 */
export const getExpenseById = asyncHandler(async (req, res) => {
  const expense = await expenseService.getExpenseById(req.params.id);

  res.status(200).json({
    success: true,
    data: expense
  });
});

/**
 * @route   POST /api/accounting/expenses
 * @desc    Create new expense
 * @access  Private
 */
export const createExpense = asyncHandler(async (req, res) => {
  const validatedData = createExpenseSchema.parse(req.body);
  const expense = await expenseService.createExpense(validatedData, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Expense submitted successfully',
    data: expense
  });
});

/**
 * @route   PUT /api/accounting/expenses/:id
 * @desc    Update expense
 * @access  Private
 */
export const updateExpense = asyncHandler(async (req, res) => {
  const validatedData = updateExpenseSchema.parse(req.body);
  const expense = await expenseService.updateExpense(req.params.id, validatedData, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Expense updated successfully',
    data: expense
  });
});

/**
 * @route   DELETE /api/accounting/expenses/:id
 * @desc    Delete expense
 * @access  Private
 */
export const deleteExpense = asyncHandler(async (req, res) => {
  const result = await expenseService.deleteExpense(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    ...result
  });
});

/**
 * @route   PATCH /api/accounting/expenses/:id/approve-reject
 * @desc    Approve or reject expense
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const approveRejectExpense = asyncHandler(async (req, res) => {
  const { action, comments } = approveRejectExpenseSchema.parse(req.body);
  const expense = await expenseService.approveRejectExpense(
    req.params.id,
    action,
    req.user.id,
    comments
  );

  res.status(200).json({
    success: true,
    message: `Expense ${action.toLowerCase()}d successfully`,
    data: expense
  });
});

/**
 * @route   PATCH /api/accounting/expenses/:id/reimburse
 * @desc    Mark expense as reimbursed
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const markAsReimbursed = asyncHandler(async (req, res) => {
  const { paidOn } = markPaidSchema.parse(req.body);
  const expense = await expenseService.markAsReimbursed(req.params.id, paidOn);

  res.status(200).json({
    success: true,
    message: 'Expense marked as reimbursed successfully',
    data: expense
  });
});

/**
 * @route   GET /api/accounting/expenses/statistics
 * @desc    Get expense statistics
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getExpenseStatistics = asyncHandler(async (req, res) => {
  const filters = {
    fromDate: req.query.fromDate,
    toDate: req.query.toDate,
    category: req.query.category
  };

  const stats = await expenseService.getExpenseStatistics(filters);

  res.status(200).json({
    success: true,
    data: stats
  });
});

/**
 * @route   GET /api/accounting/expenses/categories
 * @desc    Get expense categories
 * @access  Private
 */
export const getExpenseCategories = asyncHandler(async (req, res) => {
  const categories = await expenseService.getExpenseCategories();

  res.status(200).json({
    success: true,
    data: categories
  });
});
