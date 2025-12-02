import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all employees with pagination and filters
 */
export const getEmployees = async (filters, pagination) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const { department, designation, isActive, search } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where = {};
  
  if (department) where.department = department;
  if (designation) where.designation = designation;
  if (isActive !== undefined) where.isActive = isActive === 'true';
  
  if (search) {
    where.OR = [
      { employeeCode: { contains: search, mode: 'insensitive' } },
      { user: {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } }
          ]
        }
      }
    ];
  }

  const [employees, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: sortOrder },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            profileImage: true,
            role: true,
            status: true
          }
        },
        branch: {
          select: {
            id: true,
            name: true,
            city: true
          }
        }
      }
    }),
    prisma.employee.count({ where })
  ]);

  return {
    employees,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get employee by ID
 */
export const getEmployeeById = async (employeeId) => {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          profileImage: true,
          role: true,
          status: true,
          lastLogin: true
        }
      },
      branch: true
    }
  });

  if (!employee) {
    throw new ApiError(404, 'Employee not found');
  }

  return employee;
};

/**
 * Create new employee
 */
export const createEmployee = async (employeeData) => {
  const { userId, employeeCode, department, designation, ...restData } = employeeData;

  // Check if user already has an employee profile
  const existingEmployee = await prisma.employee.findUnique({
    where: { userId }
  });

  if (existingEmployee) {
    throw new ApiError(400, 'User already has an employee profile');
  }

  // Check if employee code is unique
  const existingCode = await prisma.employee.findUnique({
    where: { employeeCode }
  });

  if (existingCode) {
    throw new ApiError(400, 'Employee code already exists');
  }

  // Note: department field is ignored for now since Prisma schema uses departmentId
  // If you want to use departments, you need to look up the department by name and use its ID
  const employee = await prisma.employee.create({
    data: {
      userId,
      employeeCode,
      designation,
      ...restData
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true
        }
      }
    }
  });

  return employee;
};

/**
 * Update employee
 */
export const updateEmployee = async (employeeId, updateData) => {
  const employee = await prisma.employee.update({
    where: { id: employeeId },
    data: updateData,
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true
        }
      }
    }
  });

  return employee;
};

/**
 * Delete employee (soft delete)
 */
export const deleteEmployee = async (employeeId) => {
  const employee = await prisma.employee.update({
    where: { id: employeeId },
    data: { 
      isActive: false,
      exitDate: new Date()
    }
  });

  return { message: 'Employee deactivated successfully' };
};

/**
 * Get employee profile with attendance summary
 */
export const getEmployeeProfile = async (employeeId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [employee, monthlyAttendance, leaveBalance] = await Promise.all([
    prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        user: true,
        branch: true
      }
    }),
    
    prisma.attendance.groupBy({
      by: ['status'],
      where: {
        employeeId,
        date: { gte: firstDayOfMonth }
      },
      _count: true
    }),
    
    prisma.leave.aggregate({
      where: {
        employeeId,
        status: 'APPROVED',
        fromDate: {
          gte: new Date(today.getFullYear(), 0, 1)
        }
      },
      _sum: { days: true }
    })
  ]);

  if (!employee) {
    throw new ApiError(404, 'Employee not found');
  }

  return {
    ...employee,
    attendanceSummary: monthlyAttendance,
    leaveBalance: {
      used: leaveBalance._sum.days || 0,
      total: 24,
      remaining: 24 - (leaveBalance._sum.days || 0)
    }
  };
};
