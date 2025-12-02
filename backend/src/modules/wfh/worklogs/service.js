import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all work logs with pagination and filters
 */
export const getWorkLogs = async (filters, pagination, userRole, userId) => {
  const { page = 1, limit = 10, sortBy = 'date', sortOrder = 'desc' } = pagination;
  const { employeeId, fromDate, toDate, productivity } = filters;

  const skip = (page - 1) * limit;

  const where = {};
  
  if (employeeId) {
    where.employeeId = employeeId;
  } else if (!['ADMIN', 'HR'].includes(userRole)) {
    // Non-admin users see only their own work logs
    const employee = await prisma.employee.findFirst({
      where: { userId }
    });
    if (employee) {
      where.employeeId = employee.id;
    }
  }
  
  if (productivity) where.productivity = productivity;
  
  if (fromDate && toDate) {
    where.date = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }

  const [workLogs, total] = await Promise.all([
    prisma.workLog.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: sortOrder },
      include: {
        employee: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true
              }
            }
          }
        }
      }
    }),
    prisma.workLog.count({ where })
  ]);

  return {
    workLogs,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get work log by ID
 */
export const getWorkLogById = async (workLogId) => {
  const workLog = await prisma.workLog.findUnique({
    where: { id: workLogId },
    include: {
      employee: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      }
    }
  });

  if (!workLog) {
    throw new ApiError(404, 'Work log not found');
  }

  return workLog;
};

/**
 * Create work log
 */
export const createWorkLog = async (workLogData) => {
  const { employeeId, date } = workLogData;

  // Verify employee exists
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId }
  });

  if (!employee) {
    throw new ApiError(404, 'Employee not found');
  }

  // Check if work log already exists for this date
  const existing = await prisma.workLog.findFirst({
    where: {
      employeeId,
      date: new Date(date)
    }
  });

  if (existing) {
    throw new ApiError(400, 'Work log already exists for this date');
  }

  const workLog = await prisma.workLog.create({
    data: {
      ...workLogData,
      date: new Date(date)
    },
    include: {
      employee: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      }
    }
  });

  return workLog;
};

/**
 * Update work log
 */
export const updateWorkLog = async (workLogId, updateData) => {
  const workLog = await prisma.workLog.findUnique({
    where: { id: workLogId }
  });

  if (!workLog) {
    throw new ApiError(404, 'Work log not found');
  }

  const updated = await prisma.workLog.update({
    where: { id: workLogId },
    data: updateData
  });

  return updated;
};

/**
 * Delete work log
 */
export const deleteWorkLog = async (workLogId) => {
  const workLog = await prisma.workLog.findUnique({
    where: { id: workLogId }
  });

  if (!workLog) {
    throw new ApiError(404, 'Work log not found');
  }

  await prisma.workLog.delete({
    where: { id: workLogId }
  });

  return { message: 'Work log deleted successfully' };
};

/**
 * Get work log statistics
 */
export const getWorkLogStatistics = async (filters) => {
  const { employeeId, fromDate, toDate } = filters;
  
  const where = {};
  
  if (employeeId) where.employeeId = employeeId;
  
  if (fromDate && toDate) {
    where.date = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }

  const [byProductivity, totalStats] = await Promise.all([
    prisma.workLog.groupBy({
      by: ['productivity'],
      where,
      _sum: { hoursWorked: true },
      _count: true
    }),
    prisma.workLog.aggregate({
      where,
      _sum: { hoursWorked: true },
      _avg: { hoursWorked: true },
      _count: true
    })
  ]);

  return {
    byProductivity,
    totalHours: totalStats._sum.hoursWorked || 0,
    averageHours: totalStats._avg.hoursWorked || 0,
    totalDays: totalStats._count
  };
};
