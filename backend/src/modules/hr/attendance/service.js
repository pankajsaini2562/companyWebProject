import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Check in employee
 */
export const checkIn = async (employeeId, checkInData) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check if already checked in today
  const existing = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId,
        date: today
      }
    }
  });

  if (existing) {
    throw new ApiError(400, 'Already checked in today');
  }

  const attendance = await prisma.attendance.create({
    data: {
      employeeId,
      date: today,
      checkIn: new Date(),
      checkInLat: checkInData.latitude,
      checkInLong: checkInData.longitude,
      checkInPhoto: checkInData.photoPath,
      status: 'PRESENT'
    }
  });

  return attendance;
};

/**
 * Check out employee
 */
export const checkOut = async (employeeId, checkOutData) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const attendance = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId,
        date: today
      }
    }
  });

  if (!attendance) {
    throw new ApiError(400, 'No check-in found for today');
  }

  if (attendance.checkOut) {
    throw new ApiError(400, 'Already checked out');
  }

  const checkOutTime = new Date();
  const workHours = (checkOutTime - attendance.checkIn) / (1000 * 60 * 60);

  const updated = await prisma.attendance.update({
    where: { id: attendance.id },
    data: {
      checkOut: checkOutTime,
      checkOutLat: checkOutData.latitude,
      checkOutLong: checkOutData.longitude,
      checkOutPhoto: checkOutData.photoPath,
      workHours: Number(workHours.toFixed(2))
    }
  });

  return updated;
};

/**
 * Get attendance records
 */
export const getAttendance = async (filters, pagination) => {
  const { page = 1, limit = 10, sortBy = 'date', sortOrder = 'desc' } = pagination;
  const { employeeId, fromDate, toDate, status } = filters;

  const skip = (page - 1) * limit;

  const where = {};
  
  if (employeeId) where.employeeId = employeeId;
  if (status) where.status = status;
  
  if (fromDate && toDate) {
    where.date = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  } else if (fromDate) {
    where.date = { gte: new Date(fromDate) };
  } else if (toDate) {
    where.date = { lte: new Date(toDate) };
  }

  const [records, total] = await Promise.all([
    prisma.attendance.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: sortOrder },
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
    }),
    prisma.attendance.count({ where })
  ]);

  return {
    records,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get employee attendance by ID
 */
export const getEmployeeAttendance = async (employeeId, filters) => {
  const { fromDate, toDate } = filters;
  
  const where = { employeeId };
  
  if (fromDate && toDate) {
    where.date = {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    };
  }

  const records = await prisma.attendance.findMany({
    where,
    orderBy: { date: 'desc' }
  });

  // Calculate summary
  const summary = {
    present: records.filter(r => r.status === 'PRESENT').length,
    absent: records.filter(r => r.status === 'ABSENT').length,
    halfDay: records.filter(r => r.status === 'HALF_DAY').length,
    late: records.filter(r => r.status === 'LATE').length,
    onLeave: records.filter(r => r.status === 'ON_LEAVE').length,
    wfh: records.filter(r => r.status === 'WFH').length,
    totalWorkHours: records.reduce((sum, r) => sum + (r.workHours || 0), 0)
  };

  return {
    records,
    summary
  };
};

/**
 * Update attendance record
 */
export const updateAttendance = async (attendanceId, updateData) => {
  const attendance = await prisma.attendance.update({
    where: { id: attendanceId },
    data: updateData
  });

  return attendance;
};

/**
 * Generate attendance report
 */
export const generateAttendanceReport = async (filters) => {
  const { fromDate, toDate, department } = filters;
  
  const where = {
    date: {
      gte: new Date(fromDate),
      lte: new Date(toDate)
    }
  };

  if (department) {
    where.employee = {
      department
    };
  }

  const records = await prisma.attendance.findMany({
    where,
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
    },
    orderBy: [
      { date: 'desc' },
      { employee: { employeeCode: 'asc' } }
    ]
  });

  // Group by employee
  const employeeWise = {};
  
  records.forEach(record => {
    const empId = record.employeeId;
    if (!employeeWise[empId]) {
      employeeWise[empId] = {
        employee: record.employee,
        records: [],
        summary: {
          present: 0,
          absent: 0,
          halfDay: 0,
          late: 0,
          onLeave: 0,
          wfh: 0,
          totalWorkHours: 0
        }
      };
    }
    
    employeeWise[empId].records.push(record);
    employeeWise[empId].summary[record.status.toLowerCase()] = 
      (employeeWise[empId].summary[record.status.toLowerCase()] || 0) + 1;
    employeeWise[empId].summary.totalWorkHours += (record.workHours || 0);
  });

  return {
    fromDate,
    toDate,
    employeeWise: Object.values(employeeWise)
  };
};
