import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all expenses with pagination and filters
 */
export const getExpenses = async (filters, pagination, userRole, userId) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const { status, category, fromDate, toDate, submittedById } = filters;

  const skip = (page - 1) * limit;

  const where = {};
  
  // Role-based filtering
  if (userRole === 'EMPLOYEE') {
    where.submittedById = userId;
  } else if (submittedById) {
    where.submittedById = submittedById;
  }
  
  if (status) where.status = status;
  if (category) where.category = category;
  
  if (fromDate && toDate) {
    where.expenseDate = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: sortOrder },
      include: {
        submittedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    }),
    prisma.expense.count({ where })
  ]);

  return {
    expenses,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get expense by ID
 */
export const getExpenseById = async (expenseId) => {
  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
    include: {
      submittedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  if (!expense) {
    throw new ApiError(404, 'Expense not found');
  }

  return expense;
};

/**
 * Create new expense
 */
export const createExpense = async (expenseData, userId) => {
  const expense = await prisma.expense.create({
    data: {
      ...expenseData,
      expenseDate: new Date(expenseData.expenseDate),
      submittedById: userId,
      status: 'PENDING'
    },
    include: {
      submittedBy: {
        select: {
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  // TODO: Send notification to accounts team

  return expense;
};

/**
 * Update expense
 */
export const updateExpense = async (expenseId, updateData, userId) => {
  const expense = await prisma.expense.findUnique({
    where: { id: expenseId }
  });

  if (!expense) {
    throw new ApiError(404, 'Expense not found');
  }

  // Only allow updates if status is PENDING and user is the submitter
  if (expense.status !== 'PENDING') {
    throw new ApiError(400, 'Cannot update expense that is not pending');
  }

  if (expense.submittedById !== userId) {
    throw new ApiError(403, 'Not authorized to update this expense');
  }

  if (updateData.expenseDate) {
    updateData.expenseDate = new Date(updateData.expenseDate);
  }

  const updated = await prisma.expense.update({
    where: { id: expenseId },
    data: updateData
  });

  return updated;
};

/**
 * Delete expense
 */
export const deleteExpense = async (expenseId, userId) => {
  const expense = await prisma.expense.findUnique({
    where: { id: expenseId }
  });

  if (!expense) {
    throw new ApiError(404, 'Expense not found');
  }

  if (expense.submittedById !== userId) {
    throw new ApiError(403, 'Not authorized to delete this expense');
  }

  if (expense.status !== 'PENDING') {
    throw new ApiError(400, 'Cannot delete expense that is not pending');
  }

  await prisma.expense.delete({
    where: { id: expenseId }
  });

  return { message: 'Expense deleted successfully' };
};

/**
 * Approve or reject expense
 */
export const approveRejectExpense = async (expenseId, action, approverId, comments) => {
  const expense = await prisma.expense.findUnique({
    where: { id: expenseId }
  });

  if (!expense) {
    throw new ApiError(404, 'Expense not found');
  }

  if (expense.status !== 'PENDING') {
    throw new ApiError(400, 'Expense is not pending');
  }

  const updateData = {
    status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
    approvedBy: approverId,
    approvedAt: new Date()
  };

  const updated = await prisma.expense.update({
    where: { id: expenseId },
    data: updateData,
    include: {
      submittedBy: {
        select: {
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  // TODO: Send notification to employee

  return updated;
};

/**
 * Mark expense as reimbursed
 */
export const markAsReimbursed = async (expenseId, paidOn) => {
  const expense = await prisma.expense.findUnique({
    where: { id: expenseId }
  });

  if (!expense) {
    throw new ApiError(404, 'Expense not found');
  }

  if (expense.status !== 'APPROVED') {
    throw new ApiError(400, 'Expense must be approved before reimbursement');
  }

  const updated = await prisma.expense.update({
    where: { id: expenseId },
    data: {
      status: 'REIMBURSED',
      paidOn: new Date(paidOn)
    }
  });

  // TODO: Create transaction entry in ledger
  // TODO: Send notification to employee

  return updated;
};

/**
 * Get expense statistics
 */
export const getExpenseStatistics = async (filters) => {
  const { fromDate, toDate, category } = filters;
  
  const where = {};

  if (fromDate && toDate) {
    where.expenseDate = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }

  if (category) {
    where.category = category;
  }

  const [byCategory, byStatus, total] = await Promise.all([
    prisma.expense.groupBy({
      by: ['category'],
      where,
      _sum: { amount: true },
      _count: true
    }),
    prisma.expense.groupBy({
      by: ['status'],
      _sum: { amount: true },
      _count: true
    }),
    prisma.expense.aggregate({
      where,
      _sum: { amount: true }
    })
  ]);

  return {
    byCategory,
    byStatus,
    totalAmount: total._sum.amount || 0
  };
};

/**
 * Get expense categories (unique)
 */
export const getExpenseCategories = async () => {
  const categories = await prisma.expense.findMany({
    select: { category: true },
    distinct: ['category']
  });

  return categories.map(c => c.category);
};
