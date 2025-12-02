import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createDocument = async (documentData) => {
  return await prisma.leadDocument.create({
    data: documentData,
    include: {
      lead: {
        select: {
          id: true,
          name: true,
          leadNumber: true
        }
      }
    }
  });
};

export const findDocuments = async (leadId) => {
  const where = leadId ? { leadId } : {};
  
  return await prisma.leadDocument.findMany({
    where,
    orderBy: { uploadedAt: 'desc' },
    include: {
      lead: {
        select: {
          id: true,
          name: true,
          leadNumber: true
        }
      }
    }
  });
};

export const findDocumentById = async (id) => {
  return await prisma.leadDocument.findUnique({
    where: { id },
    include: {
      lead: {
        select: {
          id: true,
          name: true,
          leadNumber: true
        }
      }
    }
  });
};

export const deleteDocument = async (id) => {
  return await prisma.leadDocument.delete({
    where: { id }
  });
};

export const updateDocument = async (id, updateData) => {
  return await prisma.leadDocument.update({
    where: { id },
    data: updateData
  });
};
