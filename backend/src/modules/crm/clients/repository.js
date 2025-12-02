import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Create a new client
 */
export const createClient = async (clientData, userId) => {
  return await prisma.client.create({
    data: {
      ...clientData,
      createdBy: {
        connect: { id: userId }
      },
    },
    include: {
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Find client by ID
 */
export const findClientById = async (id) => {
  return await prisma.client.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Find client by email
 */
export const findClientByEmail = async (email) => {
  return await prisma.client.findFirst({
    where: { email },
  });
};

/**
 * Get paginated clients with filters
 */
export const findClients = async (filters, pagination, userId, userRole) => {
  const { search, status, industry, city } = filters;
  const { page, limit, sortBy, sortOrder } = pagination;

  const where = {};

  // Role-based filtering
  if (userRole === 'EMPLOYEE') {
    where.OR = [
      { createdById: userId },
      { assignedToId: userId },
    ];
  } else if (userRole === 'PARTNER') {
    where.createdById = userId;
  }
  // ADMIN, HR, ACCOUNTS can see all

  // Apply filters
  if (search) {
    where.OR = [
      { companyName: { contains: search, mode: 'insensitive' } },
      { contactPerson: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
    ];
  }

  if (status) {
    where.status = status;
  }

  if (industry) {
    where.industry = industry;
  }

  if (city) {
    where.city = { contains: city, mode: 'insensitive' };
  }

  const skip = (page - 1) * limit;

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    }),
    prisma.client.count({ where }),
  ]);

  return {
    clients,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Update client
 */
export const updateClient = async (id, updateData) => {
  return await prisma.client.update({
    where: { id },
    data: updateData,
    include: {
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Delete client
 */
export const deleteClient = async (id) => {
  return await prisma.client.delete({
    where: { id },
  });
};

/**
 * Get client statistics
 */
export const getClientStats = async (userId, userRole) => {
  const where = {};

  if (userRole === 'EMPLOYEE') {
    where.OR = [
      { createdById: userId },
      { assignedToId: userId },
    ];
  } else if (userRole === 'PARTNER') {
    where.createdById = userId;
  }

  const [total, active, prospect, inactive, former] = await Promise.all([
    prisma.client.count({ where }),
    prisma.client.count({ where: { ...where, status: 'ACTIVE' } }),
    prisma.client.count({ where: { ...where, status: 'PROSPECT' } }),
    prisma.client.count({ where: { ...where, status: 'INACTIVE' } }),
    prisma.client.count({ where: { ...where, status: 'FORMER' } }),
  ]);

  return {
    total,
    byStatus: {
      active,
      prospect,
      inactive,
      former,
    },
  };
};

/**
 * Assign client to user
 */
export const assignClient = async (clientId, userId) => {
  return await prisma.client.update({
    where: { id: clientId },
    data: { assignedToId: userId },
  });
};

/**
 * Get clients by industry
 */
export const getClientsByIndustry = async (userId, userRole) => {
  const where = {};

  if (userRole === 'EMPLOYEE') {
    where.OR = [
      { createdById: userId },
      { assignedToId: userId },
    ];
  } else if (userRole === 'PARTNER') {
    where.createdById = userId;
  }

  const clients = await prisma.client.groupBy({
    by: ['industry'],
    where,
    _count: true,
  });

  return clients.map(item => ({
    industry: item.industry,
    count: item._count,
  }));
};
