import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all leads with pagination and filters
 */
export const getLeads = async (filters, pagination, userId, userRole) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const { status, source, search } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where = {};
  
  // Role-based filtering
  if (userRole === 'PARTNER') {
    where.createdById = userId;
  } else if (userRole === 'EMPLOYEE') {
    where.OR = [
      { createdById: userId },
      { assignedToId: userId }
    ];
  }
  
  if (status) where.status = status;
  if (source) where.source = source;
  
  if (search) {
    where.AND = where.AND || [];
    where.AND.push({
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { company: { contains: search, mode: 'insensitive' } }
      ]
    });
  }

  // Get leads
  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: sortOrder },
      include: {
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        _count: {
          select: {
            followups: true,
            tasks: true,
            documents: true
          }
        }
      }
    }),
    prisma.lead.count({ where })
  ]);

  return {
    leads,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get lead by ID
 */
export const getLeadById = async (leadId, userId, userRole) => {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: {
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true
        }
      },
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      },
      followups: {
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      },
      tasks: {
        orderBy: { createdAt: 'desc' },
        include: {
          assignedTo: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      },
      documents: {
        orderBy: { uploadedAt: 'desc' }
      },
      quotations: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!lead) {
    throw new ApiError(404, 'Lead not found');
  }

  // Check access
  if (userRole === 'PARTNER' && lead.createdById !== userId) {
    throw new ApiError(403, 'Access denied');
  } else if (userRole === 'EMPLOYEE' && lead.createdById !== userId && lead.assignedToId !== userId) {
    throw new ApiError(403, 'Access denied');
  }

  return lead;
};

/**
 * Create new lead
 */
export const createLead = async (leadData, userId) => {
  // Generate lead number
  const count = await prisma.lead.count();
  const leadNumber = `LEAD-${(count + 1).toString().padStart(6, '0')}`;

  const lead = await prisma.lead.create({
    data: {
      ...leadData,
      leadNumber,
      createdBy: {
        connect: { id: userId }
      },
      assignedTo: {
        connect: { id: leadData.assignedToId || userId }
      }
    },
    include: {
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  return lead;
};

/**
 * Update lead
 */
export const updateLead = async (leadId, updateData, userId, userRole) => {
  // Check if lead exists and user has access
  const existingLead = await getLeadById(leadId, userId, userRole);

  const lead = await prisma.lead.update({
    where: { id: leadId },
    data: updateData,
    include: {
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  return lead;
};

/**
 * Delete lead
 */
export const deleteLead = async (leadId, userId, userRole) => {
  // Check if lead exists and user has access
  await getLeadById(leadId, userId, userRole);

  await prisma.lead.delete({
    where: { id: leadId }
  });

  return { message: 'Lead deleted successfully' };
};

/**
 * Update lead status
 */
export const updateLeadStatus = async (leadId, status, userId, userRole) => {
  // Check if lead exists and user has access
  await getLeadById(leadId, userId, userRole);

  const lead = await prisma.lead.update({
    where: { id: leadId },
    data: { 
      status,
      ...(status === 'WON' && { actualCloseDate: new Date() }),
      ...(status === 'LOST' && { actualCloseDate: new Date() })
    }
  });

  return lead;
};

/**
 * Assign lead to user
 */
export const assignLead = async (leadId, assignToId, userId, userRole) => {
  // Only admin, HR can assign leads
  if (!['ADMIN', 'HR'].includes(userRole)) {
    throw new ApiError(403, 'Only admin or HR can assign leads');
  }

  const lead = await prisma.lead.update({
    where: { id: leadId },
    data: { assignedToId: assignToId },
    include: {
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  // TODO: Send notification to assigned user

  return lead;
};

/**
 * Get lead pipeline view
 */
export const getLeadPipeline = async (userId, userRole) => {
  const where = {};
  
  // Role-based filtering
  if (userRole === 'PARTNER') {
    where.createdById = userId;
  } else if (userRole === 'EMPLOYEE') {
    where.OR = [
      { createdById: userId },
      { assignedToId: userId }
    ];
  }

  const pipeline = await prisma.lead.groupBy({
    by: ['status'],
    where,
    _count: true,
    _sum: {
      estimatedValue: true
    }
  });

  return pipeline.map(item => ({
    status: item.status,
    count: item._count,
    totalValue: item._sum.estimatedValue || 0
  }));
};
