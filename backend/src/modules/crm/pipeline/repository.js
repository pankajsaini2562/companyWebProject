import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createPipelineStage = async (stageData) => {
  return await prisma.pipelineStage.create({
    data: {
      ...stageData,
      isActive: true
    }
  });
};

export const findPipelineStageById = async (id) => {
  return await prisma.pipelineStage.findUnique({
    where: { id },
    include: {
      leads: {
        select: {
          id: true,
          name: true,
          status: true
        }
      }
    }
  });
};

export const findPipelineStages = async (filters = {}) => {
  const where = {};
  
  if (filters.isActive !== undefined) {
    where.isActive = filters.isActive === 'true' || filters.isActive === true;
  }
  
  return await prisma.pipelineStage.findMany({
    where,
    orderBy: { order: 'asc' },
    include: {
      _count: {
        select: { leads: true }
      }
    }
  });
};

export const updatePipelineStage = async (id, updateData) => {
  return await prisma.pipelineStage.update({
    where: { id },
    data: updateData
  });
};

export const deletePipelineStage = async (id) => {
  return await prisma.pipelineStage.delete({
    where: { id }
  });
};

export const reorderStages = async (stageOrders) => {
  // stageOrders: [{ id, order }, ...]
  const updates = stageOrders.map(({ id, order }) =>
    prisma.pipelineStage.update({
      where: { id },
      data: { order }
    })
  );
  return await prisma.$transaction(updates);
};

export const getLeadsByStage = async (stageId) => {
  const leads = await prisma.lead.findMany({
    where: { stageId },
    include: {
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
  return leads;
};

export const getPipelineStats = async () => {
  const stages = await prisma.pipelineStage.findMany({
    include: {
      _count: {
        select: { leads: true }
      },
      leads: {
        select: {
          estimatedValue: true
        }
      }
    }
  });

  const stats = {
    totalStages: stages.length,
    leadsPerStage: {},
    valuePerStage: {}
  };

  stages.forEach(stage => {
    stats.leadsPerStage[stage.name] = stage._count.leads;
    stats.valuePerStage[stage.name] = stage.leads.reduce(
      (sum, lead) => sum + (lead.estimatedValue || 0), 
      0
    );
  });

  return stats;
};
