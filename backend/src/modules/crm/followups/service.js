import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all followups with pagination and filters
 */
export const getFollowups = async (filters, pagination, userId, userRole) => {
  const { page = 1, limit = 10, sortBy = 'scheduledAt', sortOrder = 'asc' } = pagination;
  const { leadId, type, isCompleted, fromDate, toDate } = filters;

  const skip = (page - 1) * limit;

  const where = {};
  
  // Filter by lead if provided
  if (leadId) {
    where.leadId = leadId;
  }
  
  // Filter by user if not admin/HR
  if (!['ADMIN', 'HR'].includes(userRole)) {
    where.userId = userId;
  }
  
  if (type) where.type = type;
  
  // Filter by completion status
  if (isCompleted === 'true') {
    where.completedAt = { not: null };
  } else if (isCompleted === 'false') {
    where.completedAt = null;
  }
  
  // Date range filter for scheduled followups
  if (fromDate && toDate) {
    where.scheduledAt = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }

  const [followups, total] = await Promise.all([
    prisma.followup.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: sortOrder },
      include: {
        lead: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true
          }
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    }),
    prisma.followup.count({ where })
  ]);

  return {
    followups,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get followup by ID
 */
export const getFollowupById = async (followupId) => {
  const followup = await prisma.followup.findUnique({
    where: { id: followupId },
    include: {
      lead: true,
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  if (!followup) {
    throw new ApiError(404, 'Followup not found');
  }

  return followup;
};

/**
 * Create new followup
 */
export const createFollowup = async (followupData, userId) => {
  const { leadId, type, subject, notes, scheduledAt } = followupData;

  // Verify lead exists
  const lead = await prisma.lead.findUnique({
    where: { id: leadId }
  });

  if (!lead) {
    throw new ApiError(404, 'Lead not found');
  }

  const followup = await prisma.followup.create({
    data: {
      leadId,
      userId,
      type,
      subject,
      notes,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null
    },
    include: {
      lead: {
        select: {
          name: true,
          email: true,
          phone: true
        }
      },
      user: {
        select: {
          firstName: true,
          lastName: true
        }
      }
    }
  });

  // TODO: Send notification/reminder for scheduled followup

  return followup;
};

/**
 * Update followup
 */
export const updateFollowup = async (followupId, updateData, userId) => {
  const followup = await prisma.followup.findUnique({
    where: { id: followupId }
  });

  if (!followup) {
    throw new ApiError(404, 'Followup not found');
  }

  // Only allow user to update their own followups
  if (followup.userId !== userId) {
    throw new ApiError(403, 'Not authorized to update this followup');
  }

  // Cannot update completed followups
  if (followup.completedAt) {
    throw new ApiError(400, 'Cannot update completed followup');
  }

  if (updateData.scheduledAt) {
    updateData.scheduledAt = new Date(updateData.scheduledAt);
  }

  const updated = await prisma.followup.update({
    where: { id: followupId },
    data: updateData
  });

  return updated;
};

/**
 * Delete followup
 */
export const deleteFollowup = async (followupId, userId) => {
  const followup = await prisma.followup.findUnique({
    where: { id: followupId }
  });

  if (!followup) {
    throw new ApiError(404, 'Followup not found');
  }

  if (followup.userId !== userId) {
    throw new ApiError(403, 'Not authorized to delete this followup');
  }

  await prisma.followup.delete({
    where: { id: followupId }
  });

  return { message: 'Followup deleted successfully' };
};

/**
 * Mark followup as completed
 */
export const completeFollowup = async (followupId, notes, userId) => {
  const followup = await prisma.followup.findUnique({
    where: { id: followupId }
  });

  if (!followup) {
    throw new ApiError(404, 'Followup not found');
  }

  if (followup.userId !== userId) {
    throw new ApiError(403, 'Not authorized to complete this followup');
  }

  if (followup.completedAt) {
    throw new ApiError(400, 'Followup already completed');
  }

  const updated = await prisma.followup.update({
    where: { id: followupId },
    data: {
      completedAt: new Date(),
      notes: notes || followup.notes
    }
  });

  return updated;
};

/**
 * Get upcoming followups
 */
export const getUpcomingFollowups = async (userId, userRole, days = 7) => {
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);

  const where = {
    scheduledAt: {
      gte: now,
      lte: futureDate
    },
    completedAt: null
  };

  // Filter by user if not admin/HR
  if (!['ADMIN', 'HR'].includes(userRole)) {
    where.userId = userId;
  }

  const followups = await prisma.followup.findMany({
    where,
    orderBy: { scheduledAt: 'asc' },
    include: {
      lead: {
        select: {
          name: true,
          email: true,
          phone: true,
          status: true
        }
      },
      user: {
        select: {
          firstName: true,
          lastName: true
        }
      }
    }
  });

  return followups;
};

/**
 * Get overdue followups
 */
export const getOverdueFollowups = async (userId, userRole) => {
  const now = new Date();

  const where = {
    scheduledAt: {
      lt: now
    },
    completedAt: null
  };

  if (!['ADMIN', 'HR'].includes(userRole)) {
    where.userId = userId;
  }

  const followups = await prisma.followup.findMany({
    where,
    orderBy: { scheduledAt: 'asc' },
    include: {
      lead: {
        select: {
          name: true,
          email: true,
          phone: true,
          status: true
        }
      }
    }
  });

  return followups;
};
