import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as ledgerService from './service.js';
import { z } from 'zod';

const ledgerEntrySchema = z.object({
  accountType: z.string(),
  type: z.enum(['DEBIT', 'CREDIT']),
  amount: z.number().positive(),
  description: z.string(),
  date: z.string().optional(),
  reference: z.string().optional(),
});

/**
 * @route   POST /api/v1/accounting/ledger
 * @desc    Create ledger entry
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const createEntry = asyncHandler(async (req, res) => {
  const validatedData = ledgerEntrySchema.parse(req.body);
  
  const entry = await ledgerService.createLedgerEntry({
    ...validatedData,
    date: validatedData.date ? new Date(validatedData.date) : new Date(),
  });
  
  res.status(201).json({
    success: true,
    message: 'Ledger entry created successfully',
    data: entry,
  });
});

/**
 * @route   GET /api/v1/accounting/ledger
 * @desc    Get ledger entries
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getEntries = asyncHandler(async (req, res) => {
  const result = await ledgerService.getLedgerEntries(req.query);
  
  res.json({
    success: true,
    data: result.entries,
    pagination: result.pagination,
  });
});

/**
 * @route   GET /api/v1/accounting/ledger/trial-balance
 * @desc    Get trial balance
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getTrialBalance = asyncHandler(async (req, res) => {
  const asOfDate = req.query.asOfDate ? new Date(req.query.asOfDate) : new Date();
  
  const trialBalance = await ledgerService.generateTrialBalance(asOfDate);
  
  res.json({
    success: true,
    data: trialBalance,
  });
});

/**
 * @route   GET /api/v1/accounting/ledger/pl-statement
 * @desc    Get Profit & Loss statement
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getPLStatement = asyncHandler(async (req, res) => {
  const { fromDate, toDate } = req.query;
  
  const plStatement = await ledgerService.generateProfitAndLoss(fromDate, toDate);
  
  res.json({
    success: true,
    data: plStatement,
  });
});

/**
 * @route   GET /api/v1/accounting/ledger/balance-sheet
 * @desc    Get balance sheet
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getBalanceSheet = asyncHandler(async (req, res) => {
  const asOfDate = req.query.asOfDate ? new Date(req.query.asOfDate) : new Date();
  
  const balanceSheet = await ledgerService.generateBalanceSheet(asOfDate);
  
  res.json({
    success: true,
    data: balanceSheet,
  });
});

export default {
  createEntry,
  getEntries,
  getTrialBalance,
  getPLStatement,
  getBalanceSheet,
};
