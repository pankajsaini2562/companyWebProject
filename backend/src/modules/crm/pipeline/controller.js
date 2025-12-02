import * as pipelineService from './service.js';
import { createPipelineStageSchema, updatePipelineStageSchema, searchPipelineStageSchema } from './validation.js';
import logger from '../../../utils/logger.js';

export const createPipelineStage = async (req, res, next) => {
  try {
    const validatedData = createPipelineStageSchema.parse(req.body);
    const stage = await pipelineService.createPipelineStage(validatedData, req.user.role);
    logger.info(`Pipeline stage created: ${stage.id} by user: ${req.user.id}`);
    res.status(201).json({ success: true, message: 'Pipeline stage created successfully', data: stage });
  } catch (error) {
    next(error);
  }
};

export const getPipelineStages = async (req, res, next) => {
  try {
    const validatedQuery = searchPipelineStageSchema.parse(req.query);
    const stages = await pipelineService.getPipelineStages(validatedQuery);
    res.json({ success: true, message: 'Pipeline stages fetched successfully', data: stages });
  } catch (error) {
    next(error);
  }
};

export const updatePipelineStage = async (req, res, next) => {
  try {
    const validatedData = updatePipelineStageSchema.parse(req.body);
    const stage = await pipelineService.updatePipelineStage(req.params.id, validatedData, req.user.role);
    res.json({ success: true, message: 'Pipeline stage updated successfully', data: stage });
  } catch (error) {
    next(error);
  }
};

export const deletePipelineStage = async (req, res, next) => {
  try {
    await pipelineService.deletePipelineStage(req.params.id, req.user.role);
    res.json({ success: true, message: 'Pipeline stage deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getLeadsByStage = async (req, res, next) => {
  try {
    const leads = await pipelineService.getLeadsByStage(req.params.id);
    res.json({ success: true, message: 'Leads fetched successfully', data: leads });
  } catch (error) {
    next(error);
  }
};

export const getPipelineStatistics = async (req, res, next) => {
  try {
    const stats = await pipelineService.getPipelineStatistics();
    res.json({ success: true, message: 'Pipeline statistics fetched successfully', data: stats });
  } catch (error) {
    next(error);
  }
};
