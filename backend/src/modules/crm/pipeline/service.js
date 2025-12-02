import * as pipelineRepository from './repository.js';
import { AppError } from '../../../utils/errors.js';

export const createPipelineStage = async (stageData, userRole) => {
  if (!['ADMIN'].includes(userRole)) {
    throw new AppError('Only admins can create pipeline stages', 403);
  }
  return await pipelineRepository.createPipelineStage(stageData);
};

export const getPipelineStages = async (filters) => {
  return await pipelineRepository.findPipelineStages(filters);
};

export const getPipelineStageById = async (id) => {
  const stage = await pipelineRepository.findPipelineStageById(id);
  if (!stage) {
    throw new AppError('Pipeline stage not found', 404);
  }
  return stage;
};

export const updatePipelineStage = async (id, updateData, userRole) => {
  if (!['ADMIN'].includes(userRole)) {
    throw new AppError('Only admins can update pipeline stages', 403);
  }
  return await pipelineRepository.updatePipelineStage(id, updateData);
};

export const deletePipelineStage = async (id, userRole) => {
  if (!['ADMIN'].includes(userRole)) {
    throw new AppError('Only admins can delete pipeline stages', 403);
  }
  return await pipelineRepository.deletePipelineStage(id);
};

export const getLeadsByStage = async (stageId) => {
  return await pipelineRepository.getLeadsByStage(stageId);
};

export const getPipelineStatistics = async () => {
  return await pipelineRepository.getPipelineStats();
};
