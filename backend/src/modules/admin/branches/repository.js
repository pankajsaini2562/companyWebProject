import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Create branch
 */
export const createBranch = async (branchData) => {
  return await prisma.branch.create({
    data: branchData,
    include: {
      manager: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      _count: {
        select: {
          employees: true,
        },
      },
    },
  });
};

/**
 * Find branch by ID
 */
export const findBranchById = async (id) => {
  return await prisma.branch.findUnique({
    where: { id },
    include: {
      manager: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      _count: {
        select: {
          employees: true,
        },
      },
    },
  });
};

/**
 * Find branch by code
 */
export const findBranchByCode = async (code) => {
  return await prisma.branch.findUnique({
    where: { code },
  });
};

/**
 * Find branch by name
 */
export const findBranchByName = async (name) => {
  return await prisma.branch.findUnique({
    where: { name },
  });
};

/**
 * Get all branches with filters
 */
export const findBranches = async (filters, pagination) => {
  const { search, type, city, isActive } = filters;
  const { page, limit, sortBy, sortOrder } = pagination;

  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
      { city: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (type) {
    where.type = type;
  }

  if (city) {
    where.city = { contains: city, mode: 'insensitive' };
  }

  if (isActive !== undefined) {
    where.isActive = isActive;
  }

  const skip = (page - 1) * limit;

  const [branches, total] = await Promise.all([
    prisma.branch.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        _count: {
          select: {
            employees: true,
          },
        },
      },
    }),
    prisma.branch.count({ where }),
  ]);

  return {
    branches,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Update branch
 */
export const updateBranch = async (id, updateData) => {
  return await prisma.branch.update({
    where: { id },
    data: updateData,
    include: {
      manager: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      _count: {
        select: {
          employees: true,
        },
      },
    },
  });
};

/**
 * Delete branch
 */
export const deleteBranch = async (id) => {
  return await prisma.branch.delete({
    where: { id },
  });
};

/**
 * Get branch statistics
 */
export const getBranchStats = async () => {
  const [total, branch, franchise, headquarters, active, inactive] = await Promise.all([
    prisma.branch.count(),
    prisma.branch.count({ where: { type: 'BRANCH' } }),
    prisma.branch.count({ where: { type: 'FRANCHISE' } }),
    prisma.branch.count({ where: { type: 'HEADQUARTERS' } }),
    prisma.branch.count({ where: { isActive: true } }),
    prisma.branch.count({ where: { isActive: false } }),
  ]);

  return {
    total,
    byType: {
      branch,
      franchise,
      headquarters,
    },
    active,
    inactive,
  };
};

/**
 * Get employees by branch
 */
export const getEmployeesByBranch = async (branchId) => {
  return await prisma.employee.findMany({
    where: { branchId },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      department: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};
