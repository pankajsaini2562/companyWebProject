import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Get Admin Dashboard Statistics
 */
export const getAdminDashboard = async () => {
  const [
    totalLeads,
    totalEmployees,
    totalInvoices,
    totalExpenses,
    leadsByStatus,
    recentLeads,
    pendingLeaves,
    monthlyRevenue
  ] = await Promise.all([
    // Total counts
    prisma.lead.count(),
    prisma.employee.count({ where: { isActive: true } }),
    prisma.invoice.count(),
    prisma.expense.count(),
    
    // Leads by status
    prisma.lead.groupBy({
      by: ['status'],
      _count: true
    }),
    
    // Recent leads
    prisma.lead.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        assignedTo: {
          select: { firstName: true, lastName: true }
        }
      }
    }),
    
    // Pending leaves
    prisma.leave.count({
      where: { status: 'PENDING' }
    }),
    
    // Monthly revenue
    prisma.invoice.aggregate({
      where: {
        status: 'PAID',
        paidDate: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      },
      _sum: { total: true }
    })
  ]);

  return {
    summary: {
      totalLeads,
      totalEmployees,
      totalInvoices,
      totalExpenses,
      pendingLeaves,
      monthlyRevenue: monthlyRevenue._sum.total || 0
    },
    leadsByStatus: leadsByStatus.map(item => ({
      status: item.status,
      count: item._count
    })),
    recentLeads
  };
};

/**
 * Get HR Dashboard Statistics
 */
export const getHRDashboard = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalEmployees,
    presentToday,
    onLeaveToday,
    pendingLeaves,
    upcomingBirthdays,
    recentJoinings
  ] = await Promise.all([
    // Total active employees
    prisma.employee.count({ where: { isActive: true } }),
    
    // Present today
    prisma.attendance.count({
      where: {
        date: today,
        status: { in: ['PRESENT', 'WFH'] }
      }
    }),
    
    // On leave today
    prisma.attendance.count({
      where: {
        date: today,
        status: 'ON_LEAVE'
      }
    }),
    
    // Pending leave requests
    prisma.leave.findMany({
      where: { status: 'PENDING' },
      include: {
        employee: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    }),
    
    // Upcoming birthdays (next 7 days)
    prisma.employee.findMany({
      where: {
        isActive: true,
        dateOfBirth: {
          gte: today,
          lte: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
        }
      },
      include: {
        user: {
          select: { firstName: true, lastName: true }
        }
      },
      take: 5
    }),
    
    // Recent joinings (last 30 days)
    prisma.employee.findMany({
      where: {
        dateOfJoining: {
          gte: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
        }
      },
      include: {
        user: {
          select: { firstName: true, lastName: true }
        }
      },
      orderBy: { dateOfJoining: 'desc' },
      take: 5
    })
  ]);

  return {
    summary: {
      totalEmployees,
      presentToday,
      onLeaveToday,
      absentToday: totalEmployees - presentToday - onLeaveToday,
      pendingLeaves: pendingLeaves.length
    },
    pendingLeaves,
    upcomingBirthdays,
    recentJoinings
  };
};

/**
 * Get Employee Dashboard Statistics
 */
export const getEmployeeDashboard = async (employeeId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    todayAttendance,
    monthlyAttendance,
    leaveBalance,
    myTasks,
    myLeads
  ] = await Promise.all([
    // Today's attendance
    prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    }),
    
    // Monthly attendance summary
    prisma.attendance.groupBy({
      by: ['status'],
      where: {
        employeeId,
        date: {
          gte: firstDayOfMonth
        }
      },
      _count: true
    }),
    
    // Leave balance (simplified - should calculate based on leave policy)
    prisma.leave.aggregate({
      where: {
        employeeId,
        status: 'APPROVED',
        fromDate: {
          gte: new Date(today.getFullYear(), 0, 1) // This year
        }
      },
      _sum: { days: true }
    }),
    
    // My pending tasks
    prisma.task.findMany({
      where: {
        assignedTo: {
          employee: {
            id: employeeId
          }
        },
        status: { in: ['TODO', 'IN_PROGRESS'] }
      },
      orderBy: { dueDate: 'asc' },
      take: 5
    }),
    
    // My assigned leads
    prisma.lead.count({
      where: {
        assignedTo: {
          employee: {
            id: employeeId
          }
        },
        status: { notIn: ['WON', 'LOST'] }
      }
    })
  ]);

  return {
    todayAttendance,
    monthlyAttendance: monthlyAttendance.map(item => ({
      status: item.status,
      count: item._count
    })),
    leaveBalance: {
      used: leaveBalance._sum.days || 0,
      total: 24, // Should come from employee policy
      remaining: 24 - (leaveBalance._sum.days || 0)
    },
    myTasks,
    activeLeadsCount: myLeads
  };
};

/**
 * Get Accounts Dashboard Statistics
 */
export const getAccountsDashboard = async () => {
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    totalRevenue,
    pendingInvoices,
    overdueInvoices,
    monthlyExpenses,
    recentTransactions
  ] = await Promise.all([
    // Total revenue (paid invoices)
    prisma.invoice.aggregate({
      where: { status: 'PAID' },
      _sum: { total: true }
    }),
    
    // Pending invoices
    prisma.invoice.findMany({
      where: { status: 'SENT' },
      orderBy: { createdAt: 'desc' },
      take: 10
    }),
    
    // Overdue invoices
    prisma.invoice.count({
      where: {
        status: 'OVERDUE'
      }
    }),
    
    // Monthly expenses
    prisma.expense.aggregate({
      where: {
        expenseDate: {
          gte: firstDayOfMonth
        }
      },
      _sum: { amount: true }
    }),
    
    // Recent transactions
    prisma.transaction.findMany({
      orderBy: { transactionDate: 'desc' },
      take: 10
    })
  ]);

  return {
    summary: {
      totalRevenue: totalRevenue._sum.total || 0,
      pendingInvoicesCount: pendingInvoices.length,
      overdueInvoices,
      monthlyExpenses: monthlyExpenses._sum.amount || 0
    },
    pendingInvoices,
    recentTransactions
  };
};
