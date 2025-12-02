import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all tasks with pagination and filters
 */
export const getTasks = async (filters, pagination, userId, userRole) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const { leadId, assignedToId, status, priority, overdue } = filters;

  const skip = (page - 1) * limit;

  const where = {};
  
  if (leadId) where.leadId = leadId;
  
  // Filter by assigned user
  if (assignedToId) {
    where.assignedToId = assignedToId;
  } else if (!['ADMIN', 'HR'].includes(userRole)) {
    // Non-admin users see only their assigned tasks
    where.assignedToId = userId;
  }
  
  if (status) where.status = status;
  if (priority) where.priority = priority;
  
  // Filter overdue tasks
  if (overdue === 'true') {
    where.dueDate = { lt: new Date() };
    where.status = { not: 'COMPLETED' };
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { [sortBy]: sortOrder },
      include: {
        lead: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true
          }
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    }),
    prisma.task.count({ where })
  ]);

  return {
    tasks,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get task by ID
 */
export const getTaskById = async (taskId) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      lead: true,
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

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  return task;
};

/**
 * Create new task
 */
export const createTask = async (taskData) => {
  const { leadId, assignedToId, title, description, priority, dueDate } = taskData;

  // Verify lead exists if provided
  if (leadId) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId }
    });

    if (!lead) {
      throw new ApiError(404, 'Lead not found');
    }
  }

  // Verify assignee exists
  const user = await prisma.user.findUnique({
    where: { id: assignedToId }
  });

  if (!user) {
    throw new ApiError(404, 'Assigned user not found');
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      leadId,
      assignedToId,
      priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      status: 'TODO'
    },
    include: {
      lead: {
        select: {
          name: true,
          email: true
        }
      },
      assignedTo: {
        select: {
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  // TODO: Send notification to assigned user

  return task;
};

/**
 * Update task
 */
export const updateTask = async (taskId, updateData) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId }
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (updateData.dueDate) {
    updateData.dueDate = new Date(updateData.dueDate);
  }

  // Mark as completed if status changed to COMPLETED
  if (updateData.status === 'COMPLETED' && task.status !== 'COMPLETED') {
    updateData.completedAt = new Date();
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: updateData,
    include: {
      assignedTo: {
        select: {
          firstName: true,
          lastName: true
        }
      }
    }
  });

  return updated;
};

/**
 * Delete task
 */
export const deleteTask = async (taskId) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId }
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  await prisma.task.delete({
    where: { id: taskId }
  });

  return { message: 'Task deleted successfully' };
};

/**
 * Update task status
 */
export const updateTaskStatus = async (taskId, status) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId }
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  const updateData = { status };
  
  if (status === 'COMPLETED' && task.status !== 'COMPLETED') {
    updateData.completedAt = new Date();
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: updateData
  });

  return updated;
};

/**
 * Get my tasks (for current user)
 */
export const getMyTasks = async (userId, filters) => {
  const { status, priority } = filters;

  const where = {
    assignedToId: userId
  };

  if (status) where.status = status;
  if (priority) where.priority = priority;

  const [tasks, summary] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { dueDate: 'asc' }
      ],
      include: {
        lead: {
          select: {
            name: true,
            email: true
          }
        }
      }
    }),
    prisma.task.groupBy({
      by: ['status'],
      where: { assignedToId: userId },
      _count: true
    })
  ]);

  return {
    tasks,
    summary: {
      todo: summary.find(s => s.status === 'TODO')?._count || 0,
      inProgress: summary.find(s => s.status === 'IN_PROGRESS')?._count || 0,
      completed: summary.find(s => s.status === 'COMPLETED')?._count || 0,
      cancelled: summary.find(s => s.status === 'CANCELLED')?._count || 0
    }
  };
};

/**
 * Get overdue tasks
 */
export const getOverdueTasks = async (userId, userRole) => {
  const where = {
    dueDate: { lt: new Date() },
    status: { notIn: ['COMPLETED', 'CANCELLED'] }
  };

  if (!['ADMIN', 'HR'].includes(userRole)) {
    where.assignedToId = userId;
  }

  const tasks = await prisma.task.findMany({
    where,
    orderBy: { dueDate: 'asc' },
    include: {
      lead: {
        select: {
          name: true,
          email: true
        }
      },
      assignedTo: {
        select: {
          firstName: true,
          lastName: true
        }
      }
    }
  });

  return tasks;
};
