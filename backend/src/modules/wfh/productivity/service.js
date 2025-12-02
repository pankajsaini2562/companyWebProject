import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Time Tracking
export const startTimer = async (userId, description = '') => {
  // Check if already running
  const existing = await prisma.timeEntry.findFirst({
    where: { userId, endTime: null },
  });

  if (existing) {
    throw new Error('Timer already running');
  }

  return await prisma.timeEntry.create({
    data: {
      userId,
      startTime: new Date(),
      description,
    },
  });
};

export const stopTimer = async (entryId, userId) => {
  const entry = await prisma.timeEntry.findUnique({
    where: { id: entryId },
  });

  if (!entry || entry.userId !== userId) {
    throw new Error('Time entry not found');
  }

  if (entry.endTime) {
    throw new Error('Timer already stopped');
  }

  const endTime = new Date();
  const duration = Math.floor((endTime - entry.startTime) / 60000); // minutes

  return await prisma.timeEntry.update({
    where: { id: entryId },
    data: {
      endTime,
      duration,
    },
  });
};

export const getActiveTimer = async (userId) => {
  return await prisma.timeEntry.findFirst({
    where: { userId, endTime: null },
  });
};

export const getTimeEntries = async (userId, fromDate, toDate) => {
  const where = { userId };
  
  if (fromDate || toDate) {
    where.startTime = {};
    if (fromDate) where.startTime.gte = new Date(fromDate);
    if (toDate) where.startTime.lte = new Date(toDate);
  }

  return await prisma.timeEntry.findMany({
    where,
    orderBy: { startTime: 'desc' },
  });
};

// Productivity Score Calculation
export const calculateProductivityScore = async (userId, date = new Date()) => {
  const startOfDay = new Date(date.setHours(0, 0, 0, 0));
  const endOfDay = new Date(date.setHours(23, 59, 59, 999));

  const entries = await prisma.timeEntry.findMany({
    where: {
      userId,
      startTime: { gte: startOfDay, lte: endOfDay },
    },
  });

  const totalMinutes = entries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
  const expectedMinutes = 480; // 8 hours
  
  // Score based on time worked (max 100)
  const timeScore = Math.min((totalMinutes / expectedMinutes) * 100, 100);

  // Additional factors (simplified)
  const productivityScore = timeScore; // Can add idle time, breaks, etc.

  return {
    date,
    totalMinutes,
    expectedMinutes,
    productivityScore: Math.round(productivityScore),
    entries: entries.length,
  };
};

// Activity Logging
export const logActivity = async (userId, activityData) => {
  return await prisma.activityLog.create({
    data: {
      userId,
      ...activityData,
      timestamp: new Date(),
    },
  });
};

export const getActivityLogs = async (userId, fromDate, toDate) => {
  const where = { userId };
  
  if (fromDate || toDate) {
    where.timestamp = {};
    if (fromDate) where.timestamp.gte = new Date(fromDate);
    if (toDate) where.timestamp.lte = new Date(toDate);
  }

  return await prisma.activityLog.findMany({
    where,
    orderBy: { timestamp: 'desc' },
  });
};

// Daily Summary
export const getDailySummary = async (userId, date = new Date()) => {
  const startOfDay = new Date(date.setHours(0, 0, 0, 0));
  const endOfDay = new Date(date.setHours(23, 59, 59, 999));

  const [entries, activities] = await Promise.all([
    prisma.timeEntry.findMany({
      where: {
        userId,
        startTime: { gte: startOfDay, lte: endOfDay },
      },
    }),
    prisma.activityLog.findMany({
      where: {
        userId,
        timestamp: { gte: startOfDay, lte: endOfDay },
      },
    }),
  ]);

  const totalMinutes = entries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
  const productivity = await calculateProductivityScore(userId, date);

  return {
    date,
    totalMinutes,
    totalHours: (totalMinutes / 60).toFixed(2),
    entriesCount: entries.length,
    activitiesCount: activities.length,
    productivityScore: productivity.productivityScore,
    entries,
    activities,
  };
};

export default {
  startTimer,
  stopTimer,
  getActiveTimer,
  getTimeEntries,
  calculateProductivityScore,
  logActivity,
  getActivityLogs,
  getDailySummary,
};
