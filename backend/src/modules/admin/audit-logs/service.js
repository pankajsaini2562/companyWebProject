import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Get audit logs with filters
 */
export const getAuditLogs = async (filters = {}) => {
  const {
    page = 1,
    limit = 20,
    userId,
    action,
    resource,
    startDate,
    endDate,
  } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where = {};

  if (userId) {
    where.userId = userId;
  }

  if (action) {
    where.action = action;
  }

  if (resource) {
    where.resource = resource;
  }

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      where.createdAt.gte = new Date(startDate);
    }
    if (endDate) {
      where.createdAt.lte = new Date(endDate);
    }
  }

  // Get total count
  const total = await prisma.auditLog.count({ where });

  // Get audit logs
  const logs = await prisma.auditLog.findMany({
    where,
    skip,
    take: limit,
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return {
    logs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get audit log by ID
 */
export const getAuditLogById = async (id) => {
  const log = await prisma.auditLog.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        }
      }
    }
  });

  if (!log) {
    throw new Error('Audit log not found');
  }

  return log;
};

/**
 * Create audit log (helper function for other modules)
 */
export const createAuditLog = async (data) => {
  return await prisma.auditLog.create({
    data: {
      userId: data.userId,
      action: data.action,
      resource: data.resource,
      resourceId: data.resourceId,
      details: data.details,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    }
  });
};
