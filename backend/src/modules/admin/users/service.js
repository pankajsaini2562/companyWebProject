import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all users with pagination and filters
 */
export const getUsers = async (filters = {}) => {
  const {
    page = 1,
    limit = 10,
    search,
    role,
    isActive
  } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where = {};
  
  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (role) {
    where.role = role;
  }

  if (isActive !== undefined) {
    // Convert boolean to UserStatus enum
    where.status = isActive ? 'ACTIVE' : 'INACTIVE';
  }

  // Get total count
  const total = await prisma.user.count({ where });

  // Get users
  const users = await prisma.user.findMany({
    where,
    skip,
    take: limit,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      employee: {
        select: {
          id: true,
          employeeCode: true,
          designation: true,
          department: true,
        }
      },
      _count: {
        select: {
          assignedLeads: true,
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get user by ID
 */
export const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      employee: {
        select: {
          id: true,
          employeeCode: true,
          designation: true,
          department: true,
          dateOfJoining: true,
          basicSalary: true,
        }
      },
      assignedLeads: {
        take: 5,
        select: {
          id: true,
          name: true,
          status: true,
        }
      },
      _count: {
        select: {
          assignedLeads: true,
          tasks: true,
        }
      }
    }
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

/**
 * Create new user
 */
export const createUser = async (data) => {
  // Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email }
  });

  if (existingUser) {
    throw new ApiError(400, 'Email already exists');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(data.password, 10);

  // Create user
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      role: data.role,
      status: 'ACTIVE',
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      status: true,
      createdAt: true,
    }
  });

  // Create audit log
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'CREATE',
      resource: 'USER',
      resourceId: user.id,
      details: `Created user ${user.email}`,
    }
  }).catch(err => console.error('Audit log error:', err));

  return user;
};

/**
 * Update user
 */
export const updateUser = async (id, data) => {
  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { id }
  });

  if (!existingUser) {
    throw new ApiError(404, 'User not found');
  }

  // If email is being updated, check if it's already in use
  if (data.email && data.email !== existingUser.email) {
    const emailExists = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (emailExists) {
      throw new ApiError(400, 'Email already exists');
    }
  }

  // Update user
  const user = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      status: true,
      updatedAt: true,
    }
  });

  // Create audit log
  await prisma.auditLog.create({
    data: {
      userId: id,
      action: 'UPDATE',
      resource: 'USER',
      resourceId: id,
      details: `Updated user ${user.email}`,
    }
  }).catch(err => console.error('Audit log error:', err));

  return user;
};

/**
 * Delete user (soft delete)
 */
export const deleteUser = async (id) => {
  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { id }
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Soft delete by deactivating
  await prisma.user.update({
    where: { id },
    data: { status: 'INACTIVE' }
  });

  // Create audit log
  await prisma.auditLog.create({
    data: {
      userId: id,
      action: 'DELETE',
      resource: 'USER',
      resourceId: id,
      details: `Deleted user ${user.email}`,
    }
  }).catch(err => console.error('Audit log error:', err));

  return { message: 'User deleted successfully' };
};

/**
 * Update user status
 */
export const updateUserStatus = async (id, isActive) => {
  const status = isActive ? 'ACTIVE' : 'INACTIVE';
  const user = await prisma.user.update({
    where: { id },
    data: { status },
    select: {
      id: true,
      email: true,
      status: true,
    }
  });

  // Create audit log
  await prisma.auditLog.create({
    data: {
      userId: id,
      action: 'UPDATE',
      resource: 'USER',
      resourceId: id,
      details: `Updated user status to ${isActive ? 'active' : 'inactive'}`,
    }
  }).catch(err => console.error('Audit log error:', err));

  return user;
};

/**
 * Update user role
 */
export const updateUserRole = async (id, role) => {
  const user = await prisma.user.update({
    where: { id },
    data: { role },
    select: {
      id: true,
      email: true,
      role: true,
    }
  });

  // Create audit log
  await prisma.auditLog.create({
    data: {
      userId: id,
      action: 'UPDATE',
      resource: 'USER',
      resourceId: id,
      details: `Updated user role to ${role}`,
    }
  }).catch(err => console.error('Audit log error:', err));

  return user;
};
