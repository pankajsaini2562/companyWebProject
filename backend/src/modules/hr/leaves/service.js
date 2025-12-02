import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all leaves with pagination and filters
 */
export const getLeaves = async (filters, pagination, userRole, userId) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const { employeeId, status, type, fromDate, toDate } = filters;

  const skip = (page - 1) * limit;

  const where = {};
  
  // Role-based filtering
  if (userRole === 'EMPLOYEE') {
    const employee = await prisma.employee.findUnique({ where: { userId } });
    if (employee) {
      where.employeeId = employee.id;
    }
  } else if (employeeId) {
    where.employeeId = employeeId;
  }
  
  if (status) where.status = status;
  if (type) where.type = type;
  
  if (fromDate && toDate) {
    where.fromDate = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }

  const [leaves, total] = await Promise.all([
    prisma.leave.findMany({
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
    prisma.leave.count({ where })
  ]);

  return {
    leaves,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get leave by ID
 */
export const getLeaveById = async (leaveId) => {
  const leave = await prisma.leave.findUnique({
    where: { id: leaveId },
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
  });

  if (!leave) {
    throw new ApiError(404, 'Leave request not found');
  }

  return leave;
};

/**
 * Create new leave request
 */
export const createLeave = async (leaveData, userId) => {
  const { type, fromDate, toDate, days, reason } = leaveData;

  // Get employee from userId
  const employee = await prisma.employee.findUnique({
    where: { userId }
  });

  if (!employee) {
    throw new ApiError(404, 'Employee profile not found');
  }

  // Check for overlapping leaves
  const existingLeave = await prisma.leave.findFirst({
    where: {
      employeeId: employee.id,
      status: { in: ['PENDING', 'APPROVED'] },
      OR: [
        {
          fromDate: { lte: new Date(toDate) },
          toDate: { gte: new Date(fromDate) }
        }
      ]
    }
  });

  if (existingLeave) {
    throw new ApiError(400, 'Leave request overlaps with existing leave');
  }

  // Calculate leave balance
  const currentYear = new Date().getFullYear();
  const yearStart = new Date(currentYear, 0, 1);
  
  const usedLeaves = await prisma.leave.aggregate({
    where: {
      employeeId: employee.id,
      status: 'APPROVED',
      fromDate: { gte: yearStart }
    },
    _sum: { days: true }
  });

  const totalUsed = usedLeaves._sum.days || 0;
  const annualLeaveQuota = 24; // Can be made configurable
  
  if (type !== 'UNPAID' && (totalUsed + days) > annualLeaveQuota) {
    throw new ApiError(400, `Insufficient leave balance. Available: ${annualLeaveQuota - totalUsed} days`);
  }

  const leave = await prisma.leave.create({
    data: {
      employeeId: employee.id,
      type,
      fromDate: new Date(fromDate),
      toDate: new Date(toDate),
      days,
      reason,
      status: 'PENDING'
    },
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

  // TODO: Send notification to HR/Manager

  return leave;
};

/**
 * Update leave request
 */
export const updateLeave = async (leaveId, updateData, userId) => {
  const leave = await prisma.leave.findUnique({
    where: { id: leaveId },
    include: { employee: true }
  });

  if (!leave) {
    throw new ApiError(404, 'Leave request not found');
  }

  // Only allow updates if status is PENDING and user is the requester
  if (leave.status !== 'PENDING') {
    throw new ApiError(400, 'Cannot update leave request that is not pending');
  }

  if (leave.employee.userId !== userId) {
    throw new ApiError(403, 'Not authorized to update this leave request');
  }

  const updated = await prisma.leave.update({
    where: { id: leaveId },
    data: updateData
  });

  return updated;
};

/**
 * Approve or reject leave
 */
export const approveRejectLeave = async (leaveId, action, approverId, comments) => {
  const leave = await prisma.leave.findUnique({
    where: { id: leaveId }
  });

  if (!leave) {
    throw new ApiError(404, 'Leave request not found');
  }

  if (leave.status !== 'PENDING') {
    throw new ApiError(400, 'Leave request is not pending');
  }

  const updateData = {
    status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED'
  };

  if (action === 'APPROVE') {
    updateData.approvedBy = approverId;
    updateData.approvedAt = new Date();
  } else {
    updateData.rejectedBy = approverId;
    updateData.rejectedAt = new Date();
  }

  const updated = await prisma.leave.update({
    where: { id: leaveId },
    data: updateData,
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

  // TODO: Send notification to employee

  return updated;
};

/**
 * Cancel leave request
 */
export const cancelLeave = async (leaveId, userId) => {
  const leave = await prisma.leave.findUnique({
    where: { id: leaveId },
    include: { employee: true }
  });

  if (!leave) {
    throw new ApiError(404, 'Leave request not found');
  }

  if (leave.employee.userId !== userId) {
    throw new ApiError(403, 'Not authorized to cancel this leave request');
  }

  if (leave.status === 'CANCELLED') {
    throw new ApiError(400, 'Leave request is already cancelled');
  }

  const updated = await prisma.leave.update({
    where: { id: leaveId },
    data: { status: 'CANCELLED' }
  });

  return updated;
};

/**
 * Get leave balance for employee
 */
export const getLeaveBalance = async (employeeId) => {
  const currentYear = new Date().getFullYear();
  const yearStart = new Date(currentYear, 0, 1);
  
  const leavesByType = await prisma.leave.groupBy({
    by: ['type'],
    where: {
      employeeId,
      status: 'APPROVED',
      fromDate: { gte: yearStart }
    },
    _sum: { days: true }
  });

  const totalUsed = leavesByType.reduce((sum, item) => sum + (item._sum.days || 0), 0);
  const annualLeaveQuota = 24;

  return {
    total: annualLeaveQuota,
    used: totalUsed,
    remaining: annualLeaveQuota - totalUsed,
    byType: leavesByType.map(item => ({
      type: item.type,
      days: item._sum.days || 0
    }))
  };
};

/**
 * Get leave statistics
 */
export const getLeaveStatistics = async (filters) => {
  const { fromDate, toDate, department } = filters;
  
  const where = {
    status: 'APPROVED'
  };

  if (fromDate && toDate) {
    where.fromDate = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }

  if (department) {
    where.employee = { department };
  }

  const [byType, byStatus, total] = await Promise.all([
    prisma.leave.groupBy({
      by: ['type'],
      where,
      _sum: { days: true },
      _count: true
    }),
    prisma.leave.groupBy({
      by: ['status'],
      _count: true
    }),
    prisma.leave.aggregate({
      where,
      _sum: { days: true }
    })
  ]);

  return {
    byType,
    byStatus,
    totalDays: total._sum.days || 0
  };
};
