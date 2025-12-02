import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Create department
 */
export const createDepartment = async (departmentData) => {
  return await prisma.department.create({
    data: departmentData,
    include: {
      head: {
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
 * Find department by ID
 */
export const findDepartmentById = async (id) => {
  return await prisma.department.findUnique({
    where: { id },
    include: {
      head: {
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
 * Find department by name
 */
export const findDepartmentByName = async (name) => {
  return await prisma.department.findUnique({
    where: { name },
  });
};

/**
 * Get all departments with filters
 */
export const findDepartments = async (filters, pagination) => {
  const { search, isActive } = filters;
  const { page, limit, sortBy, sortOrder } = pagination;

  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (isActive !== undefined) {
    where.isActive = isActive;
  }

  const skip = (page - 1) * limit;

  const [departments, total] = await Promise.all([
    prisma.department.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        head: {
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
    prisma.department.count({ where }),
  ]);

  return {
    departments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Update department
 */
export const updateDepartment = async (id, updateData) => {
  return await prisma.department.update({
    where: { id },
    data: updateData,
    include: {
      head: {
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
 * Delete department
 */
export const deleteDepartment = async (id) => {
  return await prisma.department.delete({
    where: { id },
  });
};

/**
 * Get department statistics
 */
export const getDepartmentStats = async () => {
  const [total, active, inactive] = await Promise.all([
    prisma.department.count(),
    prisma.department.count({ where: { isActive: true } }),
    prisma.department.count({ where: { isActive: false } }),
  ]);

  return {
    total,
    active,
    inactive,
  };
};

/**
 * Get employees by department
 */
export const getEmployeesByDepartment = async (departmentId) => {
  return await prisma.employee.findMany({
    where: { departmentId },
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
    },
  });
};
