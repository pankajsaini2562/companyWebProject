import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';
import { Decimal } from '@prisma/client/runtime/library';

const prisma = new PrismaClient();

/**
 * Calculate gross and net salary
 */
const calculateSalary = (payrollData) => {
  const grossSalary = 
    Number(payrollData.basicSalary) +
    Number(payrollData.hra || 0) +
    Number(payrollData.travelAllowance || 0) +
    Number(payrollData.otherAllowances || 0);

  const netSalary = 
    grossSalary -
    Number(payrollData.deductions || 0) -
    Number(payrollData.tax || 0);

  return {
    grossSalary: new Decimal(grossSalary),
    netSalary: new Decimal(netSalary)
  };
};

/**
 * Get all payroll records with pagination and filters
 */
export const getPayrollRecords = async (filters, pagination) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const { employeeId, month, year, status } = filters;

  const skip = (page - 1) * limit;

  const where = {};
  
  if (employeeId) where.employeeId = employeeId;
  if (month) where.month = parseInt(month);
  if (year) where.year = parseInt(year);
  if (status) where.status = status;

  const [payrolls, total] = await Promise.all([
    prisma.payroll.findMany({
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
    prisma.payroll.count({ where })
  ]);

  return {
    payrolls,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get payroll by ID
 */
export const getPayrollById = async (payrollId) => {
  const payroll = await prisma.payroll.findUnique({
    where: { id: payrollId },
    include: {
      employee: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          }
        }
      }
    }
  });

  if (!payroll) {
    throw new ApiError(404, 'Payroll record not found');
  }

  return payroll;
};

/**
 * Create payroll record
 */
export const createPayroll = async (payrollData) => {
  const { employeeId, month, year } = payrollData;

  // Check if employee exists
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId }
  });

  if (!employee) {
    throw new ApiError(404, 'Employee not found');
  }

  // Check if payroll already exists for this employee and month
  const existing = await prisma.payroll.findUnique({
    where: {
      employeeId_month_year: {
        employeeId,
        month,
        year
      }
    }
  });

  if (existing) {
    throw new ApiError(400, 'Payroll record already exists for this month');
  }

  // Calculate salary
  const { grossSalary, netSalary } = calculateSalary(payrollData);

  const payroll = await prisma.payroll.create({
    data: {
      ...payrollData,
      grossSalary,
      netSalary,
      status: 'DRAFT'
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

  return payroll;
};

/**
 * Update payroll record
 */
export const updatePayroll = async (payrollId, updateData) => {
  const payroll = await prisma.payroll.findUnique({
    where: { id: payrollId }
  });

  if (!payroll) {
    throw new ApiError(404, 'Payroll record not found');
  }

  // Cannot update if already paid
  if (payroll.status === 'PAID') {
    throw new ApiError(400, 'Cannot update paid payroll');
  }

  // Recalculate salary
  const mergedData = { ...payroll, ...updateData };
  const { grossSalary, netSalary } = calculateSalary(mergedData);

  const updated = await prisma.payroll.update({
    where: { id: payrollId },
    data: {
      ...updateData,
      grossSalary,
      netSalary
    }
  });

  return updated;
};

/**
 * Delete payroll record
 */
export const deletePayroll = async (payrollId) => {
  const payroll = await prisma.payroll.findUnique({
    where: { id: payrollId }
  });

  if (!payroll) {
    throw new ApiError(404, 'Payroll record not found');
  }

  if (payroll.status === 'PAID') {
    throw new ApiError(400, 'Cannot delete paid payroll');
  }

  await prisma.payroll.delete({
    where: { id: payrollId }
  });

  return { message: 'Payroll record deleted successfully' };
};

/**
 * Process payroll (mark as processed)
 */
export const processPayroll = async (payrollId) => {
  const payroll = await prisma.payroll.findUnique({
    where: { id: payrollId }
  });

  if (!payroll) {
    throw new ApiError(404, 'Payroll record not found');
  }

  if (payroll.status === 'PAID') {
    throw new ApiError(400, 'Payroll already paid');
  }

  const updated = await prisma.payroll.update({
    where: { id: payrollId },
    data: { status: 'PROCESSED' }
  });

  // TODO: Generate payslip PDF
  // TODO: Send email to employee

  return updated;
};

/**
 * Mark payroll as paid
 */
export const markAsPaid = async (payrollId, paidOn) => {
  const payroll = await prisma.payroll.findUnique({
    where: { id: payrollId }
  });

  if (!payroll) {
    throw new ApiError(404, 'Payroll record not found');
  }

  if (payroll.status === 'PAID') {
    throw new ApiError(400, 'Payroll already paid');
  }

  const updated = await prisma.payroll.update({
    where: { id: payrollId },
    data: {
      status: 'PAID',
      paidOn: new Date(paidOn)
    }
  });

  // TODO: Create transaction entry in ledger
  // TODO: Send payment confirmation email

  return updated;
};

/**
 * Generate bulk payroll for all employees
 */
export const generateBulkPayroll = async (month, year) => {
  // Get all active employees
  const employees = await prisma.employee.findMany({
    where: { isActive: true },
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  const created = [];
  const errors = [];

  for (const employee of employees) {
    try {
      // Check if payroll already exists
      const existing = await prisma.payroll.findUnique({
        where: {
          employeeId_month_year: {
            employeeId: employee.id,
            month,
            year
          }
        }
      });

      if (existing) {
        errors.push({
          employeeId: employee.id,
          name: `${employee.user.firstName} ${employee.user.lastName}`,
          error: 'Payroll already exists'
        });
        continue;
      }

      // Calculate salary from employee data
      const grossSalary = 
        Number(employee.basicSalary || 0) +
        Number(employee.hra || 0) +
        Number(employee.otherAllowances || 0);

      const netSalary = grossSalary; // Default, can add deductions logic

      const payroll = await prisma.payroll.create({
        data: {
          employeeId: employee.id,
          month,
          year,
          basicSalary: employee.basicSalary || new Decimal(0),
          hra: employee.hra || new Decimal(0),
          travelAllowance: new Decimal(0),
          otherAllowances: employee.otherAllowances || new Decimal(0),
          deductions: new Decimal(0),
          tax: new Decimal(0),
          grossSalary: new Decimal(grossSalary),
          netSalary: new Decimal(netSalary),
          status: 'DRAFT'
        }
      });

      created.push(payroll);
    } catch (error) {
      errors.push({
        employeeId: employee.id,
        name: `${employee.user.firstName} ${employee.user.lastName}`,
        error: error.message
      });
    }
  }

  return {
    created: created.length,
    errors,
    message: `Generated payroll for ${created.length} employees`
  };
};

/**
 * Get payroll statistics
 */
export const getPayrollStatistics = async (filters) => {
  const { month, year } = filters;
  
  const where = {};
  if (month) where.month = parseInt(month);
  if (year) where.year = parseInt(year);

  const [byStatus, total] = await Promise.all([
    prisma.payroll.groupBy({
      by: ['status'],
      where,
      _sum: { netSalary: true },
      _count: true
    }),
    prisma.payroll.aggregate({
      where,
      _sum: {
        grossSalary: true,
        netSalary: true,
        deductions: true,
        tax: true
      }
    })
  ]);

  return {
    byStatus,
    totals: {
      grossSalary: total._sum.grossSalary || 0,
      netSalary: total._sum.netSalary || 0,
      deductions: total._sum.deductions || 0,
      tax: total._sum.tax || 0
    }
  };
};
