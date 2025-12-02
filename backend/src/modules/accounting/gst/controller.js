import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as gstService from './service.js';
import { z } from 'zod';

const dateRangeSchema = z.object({
  fromDate: z.string(),
  toDate: z.string(),
});

const monthYearSchema = z.object({
  month: z.number().min(1).max(12),
  year: z.number(),
});

/**
 * @route   GET /api/v1/accounting/gst/gstr-1
 * @desc    Get GSTR-1 report (Outward Supplies)
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getGSTR1 = asyncHandler(async (req, res) => {
  const { fromDate, toDate } = dateRangeSchema.parse(req.query);
  
  const report = await gstService.generateGSTR1(fromDate, toDate);
  
  res.json({
    success: true,
    data: report,
  });
});

/**
 * @route   GET /api/v1/accounting/gst/gstr-3b
 * @desc    Get GSTR-3B report (Summary Return)
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getGSTR3B = asyncHandler(async (req, res) => {
  const { month, year } = monthYearSchema.parse({
    month: parseInt(req.query.month),
    year: parseInt(req.query.year),
  });
  
  const report = await gstService.generateGSTR3B(month, year);
  
  res.json({
    success: true,
    data: report,
  });
});

/**
 * @route   GET /api/v1/accounting/gst/summary
 * @desc    Get GST summary
 * @access  Private (ADMIN, ACCOUNTS)
 */
export const getGSTSummary = asyncHandler(async (req, res) => {
  const { fromDate, toDate } = dateRangeSchema.parse(req.query);
  
  const summary = await gstService.getGSTSummary(fromDate, toDate);
  
  res.json({
    success: true,
    data: summary,
  });
});

export default {
  getGSTR1,
  getGSTR3B,
  getGSTSummary,
};
