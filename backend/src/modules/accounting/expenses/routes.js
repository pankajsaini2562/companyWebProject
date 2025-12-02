import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { authorize } from '../../../middleware/rbac.middleware.js';
import * as expenseController from './controller.js';

const router = express.Router();

/**
 * @swagger
 * /api/accounting/expenses:
 *   get:
 *     summary: Get all expenses
 *     tags: [Accounting - Expenses]
 */
router.get('/', authenticate, expenseController.getExpenses);

/**
 * @swagger
 * /api/accounting/expenses/statistics:
 *   get:
 *     summary: Get expense statistics
 *     tags: [Accounting - Expenses]
 */
router.get('/statistics', authenticate, authorize(['ADMIN', 'ACCOUNTS']), expenseController.getExpenseStatistics);

/**
 * @swagger
 * /api/accounting/expenses/categories:
 *   get:
 *     summary: Get expense categories
 *     tags: [Accounting - Expenses]
 */
router.get('/categories', authenticate, expenseController.getExpenseCategories);

/**
 * @swagger
 * /api/accounting/expenses/:id:
 *   get:
 *     summary: Get expense by ID
 *     tags: [Accounting - Expenses]
 */
router.get('/:id', authenticate, expenseController.getExpenseById);

/**
 * @swagger
 * /api/accounting/expenses:
 *   post:
 *     summary: Create expense
 *     tags: [Accounting - Expenses]
 */
router.post('/', authenticate, expenseController.createExpense);

/**
 * @swagger
 * /api/accounting/expenses/:id:
 *   put:
 *     summary: Update expense
 *     tags: [Accounting - Expenses]
 */
router.put('/:id', authenticate, expenseController.updateExpense);

/**
 * @swagger
 * /api/accounting/expenses/:id:
 *   delete:
 *     summary: Delete expense
 *     tags: [Accounting - Expenses]
 */
router.delete('/:id', authenticate, expenseController.deleteExpense);

/**
 * @swagger
 * /api/accounting/expenses/:id/approve-reject:
 *   patch:
 *     summary: Approve or reject expense
 *     tags: [Accounting - Expenses]
 */
router.patch('/:id/approve-reject', authenticate, authorize(['ADMIN', 'ACCOUNTS']), expenseController.approveRejectExpense);

/**
 * @swagger
 * /api/accounting/expenses/:id/reimburse:
 *   patch:
 *     summary: Mark expense as reimbursed
 *     tags: [Accounting - Expenses]
 */
router.patch('/:id/reimburse', authenticate, authorize(['ADMIN', 'ACCOUNTS']), expenseController.markAsReimbursed);

export default router;
