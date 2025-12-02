import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Generate next quotation number
 */
export const generateQuotationNumber = async () => {
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  
  const lastQuotation = await prisma.quotation.findFirst({
    where: {
      quotationNumber: {
        startsWith: `QUO-${year}${month}`,
      },
    },
    orderBy: {
      quotationNumber: 'desc',
    },
  });

  let nextNumber = 1;
  if (lastQuotation) {
    const lastNumber = parseInt(lastQuotation.quotationNumber.split('-')[2]);
    nextNumber = lastNumber + 1;
  }

  return `QUO-${year}${month}-${String(nextNumber).padStart(4, '0')}`;
};

/**
 * Create quotation with items
 */
export const createQuotation = async (quotationData, items, userId) => {
  const quotationNumber = await generateQuotationNumber();

  return await prisma.quotation.create({
    data: {
      quotationNumber,
      ...quotationData,
      createdById: userId,
      items: {
        create: items,
      },
    },
    include: {
      items: true,
      lead: true,
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Find quotation by ID
 */
export const findQuotationById = async (id) => {
  return await prisma.quotation.findUnique({
    where: { id },
    include: {
      items: true,
      lead: true,
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Find quotation by number
 */
export const findQuotationByNumber = async (quotationNumber) => {
  return await prisma.quotation.findUnique({
    where: { quotationNumber },
    include: {
      items: true,
    },
  });
};

/**
 * Get paginated quotations with filters
 */
export const findQuotations = async (filters, pagination, userId, userRole) => {
  const { search, status, leadId, fromDate, toDate } = filters;
  const { page, limit, sortBy, sortOrder } = pagination;

  const where = {};

  // Role-based filtering
  if (userRole === 'EMPLOYEE' || userRole === 'PARTNER') {
    where.createdById = userId;
  }
  // ADMIN, HR, ACCOUNTS can see all

  // Apply filters
  if (search) {
    where.OR = [
      { quotationNumber: { contains: search, mode: 'insensitive' } },
      { clientName: { contains: search, mode: 'insensitive' } },
      { clientEmail: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (status) {
    where.status = status;
  }

  if (leadId) {
    where.leadId = leadId;
  }

  if (fromDate || toDate) {
    where.createdAt = {};
    if (fromDate) where.createdAt.gte = new Date(fromDate);
    if (toDate) where.createdAt.lte = new Date(toDate);
  }

  const skip = (page - 1) * limit;

  const [quotations, total] = await Promise.all([
    prisma.quotation.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        items: true,
        lead: {
          select: {
            id: true,
            name: true,
            leadNumber: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    }),
    prisma.quotation.count({ where }),
  ]);

  return {
    quotations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Update quotation
 */
export const updateQuotation = async (id, updateData, items) => {
  // Delete existing items if new items provided
  if (items) {
    await prisma.quotationItem.deleteMany({
      where: { quotationId: id },
    });
  }

  return await prisma.quotation.update({
    where: { id },
    data: {
      ...updateData,
      ...(items && {
        items: {
          create: items,
        },
      }),
    },
    include: {
      items: true,
      lead: true,
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Delete quotation
 */
export const deleteQuotation = async (id) => {
  return await prisma.quotation.delete({
    where: { id },
  });
};

/**
 * Get quotation statistics
 */
export const getQuotationStats = async (userId, userRole) => {
  const where = {};

  if (userRole === 'EMPLOYEE' || userRole === 'PARTNER') {
    where.createdById = userId;
  }

  const [total, draft, sent, accepted, rejected, expired, converted] = await Promise.all([
    prisma.quotation.count({ where }),
    prisma.quotation.count({ where: { ...where, status: 'DRAFT' } }),
    prisma.quotation.count({ where: { ...where, status: 'SENT' } }),
    prisma.quotation.count({ where: { ...where, status: 'ACCEPTED' } }),
    prisma.quotation.count({ where: { ...where, status: 'REJECTED' } }),
    prisma.quotation.count({ where: { ...where, status: 'EXPIRED' } }),
    prisma.quotation.count({ where: { ...where, status: 'CONVERTED' } }),
  ]);

  // Calculate total value
  const quotations = await prisma.quotation.findMany({
    where,
    select: {
      total: true,
      status: true,
    },
  });

  const totalValue = quotations.reduce((sum, q) => sum + parseFloat(q.total), 0);
  const acceptedValue = quotations
    .filter(q => q.status === 'ACCEPTED')
    .reduce((sum, q) => sum + parseFloat(q.total), 0);

  return {
    total,
    byStatus: {
      draft,
      sent,
      accepted,
      rejected,
      expired,
      converted,
    },
    value: {
      total: totalValue,
      accepted: acceptedValue,
    },
  };
};
