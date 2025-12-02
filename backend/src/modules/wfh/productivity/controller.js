import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as productivityService from './service.js';
import { startTimerSchema, stopTimerSchema, logActivitySchema } from './validation.js';

export const startTimer = asyncHandler(async (req, res) => {
  const { description } = startTimerSchema.parse(req.body);
  const entry = await productivityService.startTimer(req.user.id, description);
  res.status(201).json({ success: true, message: 'Timer started', data: entry });
});

export const stopTimer = asyncHandler(async (req, res) => {
  const { entryId } = stopTimerSchema.parse(req.body);
  const entry = await productivityService.stopTimer(entryId, req.user.id);
  res.json({ success: true, message: 'Timer stopped', data: entry });
});

export const getActiveTimer = asyncHandler(async (req, res) => {
  const entry = await productivityService.getActiveTimer(req.user.id);
  res.json({ success: true, data: entry });
});

export const getTimeEntries = asyncHandler(async (req, res) => {
  const { fromDate, toDate } = req.query;
  const entries = await productivityService.getTimeEntries(req.user.id, fromDate, toDate);
  res.json({ success: true, data: entries });
});

export const getProductivityScore = asyncHandler(async (req, res) => {
  const date = req.query.date ? new Date(req.query.date) : new Date();
  const score = await productivityService.calculateProductivityScore(req.user.id, date);
  res.json({ success: true, data: score });
});

export const logActivity = asyncHandler(async (req, res) => {
  const validatedData = logActivitySchema.parse(req.body);
  const activity = await productivityService.logActivity(req.user.id, validatedData);
  res.status(201).json({ success: true, message: 'Activity logged', data: activity });
});

export const getActivities = asyncHandler(async (req, res) => {
  const { fromDate, toDate } = req.query;
  const activities = await productivityService.getActivityLogs(req.user.id, fromDate, toDate);
  res.json({ success: true, data: activities });
});

export const getDailySummary = asyncHandler(async (req, res) => {
  const date = req.query.date ? new Date(req.query.date) : new Date();
  const summary = await productivityService.getDailySummary(req.user.id, date);
  res.json({ success: true, data: summary });
});

export default {
  startTimer,
  stopTimer,
  getActiveTimer,
  getTimeEntries,
  getProductivityScore,
  logActivity,
  getActivities,
  getDailySummary,
};
