import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ============ PERMISSIONS ============

export const createPermission = async (permissionData) => {
  return await prisma.permission.create({
    data: permissionData,
  });
};

export const findPermissionById = async (id) => {
  return await prisma.permission.findUnique({
    where: { id },
    include: {
      roles: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};

export const findPermissions = async (filters, pagination) => {
  const { search, resource, action } = filters;
  const { page, limit } = pagination;

  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { resource: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (resource) {
    where.resource = resource;
  }

  if (action) {
    where.action = action;
  }

  const skip = (page - 1) * limit;

  const [permissions, total] = await Promise.all([
    prisma.permission.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
      include: {
        roles: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
    prisma.permission.count({ where }),
  ]);

  return {
    permissions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const updatePermission = async (id, updateData) => {
  return await prisma.permission.update({
    where: { id },
    data: updateData,
  });
};

export const deletePermission = async (id) => {
  return await prisma.permission.delete({
    where: { id },
  });
};

// ============ ROLES ============

export const createRole = async (roleData, permissionIds = []) => {
  return await prisma.role.create({
    data: {
      name: roleData.name,
      description: roleData.description,
      permissions: {
        connect: permissionIds.map(id => ({ id })),
      },
    },
    include: {
      permissions: true,
    },
  });
};

export const findRoleById = async (id) => {
  return await prisma.role.findUnique({
    where: { id },
    include: {
      permissions: {
        orderBy: [{ resource: 'asc' }, { action: 'asc' }],
      },
    },
  });
};

export const findRoleByName = async (name) => {
  return await prisma.role.findUnique({
    where: { name },
  });
};

export const findRoles = async (filters, pagination) => {
  const { search } = filters;
  const { page, limit } = pagination;

  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [roles, total] = await Promise.all([
    prisma.role.findMany({
      where,
      skip,
      take: limit,
      orderBy: { name: 'asc' },
      include: {
        permissions: true,
        _count: {
          select: {
            permissions: true,
          },
        },
      },
    }),
    prisma.role.count({ where }),
  ]);

  return {
    roles,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const updateRole = async (id, updateData) => {
  return await prisma.role.update({
    where: { id },
    data: updateData,
    include: {
      permissions: true,
    },
  });
};

export const deleteRole = async (id) => {
  return await prisma.role.delete({
    where: { id },
  });
};

export const assignPermissionsToRole = async (roleId, permissionIds) => {
  // First, disconnect all existing permissions
  await prisma.role.update({
    where: { id: roleId },
    data: {
      permissions: {
        set: [], // Clear all permissions
      },
    },
  });

  // Then connect the new permissions
  return await prisma.role.update({
    where: { id: roleId },
    data: {
      permissions: {
        connect: permissionIds.map(id => ({ id })),
      },
    },
    include: {
      permissions: true,
    },
  });
};

export const getRolePermissions = async (roleId) => {
  const role = await prisma.role.findUnique({
    where: { id: roleId },
    include: {
      permissions: {
        orderBy: [{ resource: 'asc' }, { action: 'asc' }],
      },
    },
  });

  return role?.permissions || [];
};
