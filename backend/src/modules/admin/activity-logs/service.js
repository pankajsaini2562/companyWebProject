import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

class ActivityLogService {
  async create(data) {
    return await prisma.activityLog.create({ data });
  }

  async getAll(filters = {}) {
    const { userId, module, action, dateFrom, dateTo, search, page = 1, limit = 50 } = filters;
    
    const where = {};
    
    if (userId) where.userId = userId;
    if (module) where.module = module;
    if (action) where.action = { contains: action };
    
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }
    
    if (search) {
      where.OR = [
        { userName: { contains: search } },
        { action: { contains: search } },
        { description: { contains: search } }
      ];
    }
    
    const skip = (page - 1) * limit;
    
    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.activityLog.count({ where })
    ]);
    
    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getById(id) {
    return await prisma.activityLog.findUnique({ where: { id } });
  }

  async deleteOldLogs(daysToKeep = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    return await prisma.activityLog.deleteMany({
      where: {
        createdAt: { lt: cutoffDate }
      }
    });
  }
}

export default new ActivityLogService();

