import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

class SuggestionService {
  async create(data) {
    return await prisma.suggestion.create({ data });
  }

  async getAll(filters = {}) {
    const { type, status, page = 1, limit = 50 } = filters;
    
    const where = {};
    if (type && type !== 'ALL') where.type = type;
    if (status && status !== 'ALL') where.status = status;
    
    const skip = (page - 1) * limit;
    
    const [suggestions, total] = await Promise.all([
      prisma.suggestion.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.suggestion.count({ where })
    ]);
    
    return {
      suggestions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getById(id) {
    return await prisma.suggestion.findUnique({ where: { id } });
  }

  async update(id, data) {
    return await prisma.suggestion.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date()
      }
    });
  }

  async updateStatus(id, status, reviewedBy, adminComments) {
    return await prisma.suggestion.update({
      where: { id },
      data: {
        status,
        adminComments,
        reviewedBy,
        reviewedAt: new Date(),
        updatedAt: new Date()
      }
    });
  }

  async delete(id) {
    return await prisma.suggestion.delete({ where: { id } });
  }
}

export default new SuggestionService();
