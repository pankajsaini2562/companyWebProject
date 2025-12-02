import * as recruitmentService from './service.js';
import {
  createJobPostingSchema,
  createApplicationSchema,
  updateJobPostingSchema,
  updateApplicationSchema,
  searchJobPostingSchema,
  searchApplicationSchema,
} from './validation.js';
import logger from '../../../utils/logger.js';

export const createJobPosting = async (req, res, next) => {
  try {
    const validatedData = createJobPostingSchema.parse(req.body);
    const jobPosting = await recruitmentService.createJobPosting(validatedData, req.user.role);
    logger.info(`Job posting created: ${jobPosting.id} by user: ${req.user.id}`);
    res.status(201).json({ success: true, message: 'Job posting created successfully', data: jobPosting });
  } catch (error) {
    next(error);
  }
};

export const getJobPostings = async (req, res, next) => {
  try {
    const validatedQuery = searchJobPostingSchema.parse(req.query);
    const filters = { search: validatedQuery.search, status: validatedQuery.status, department: validatedQuery.department };
    const pagination = { page: validatedQuery.page, limit: validatedQuery.limit };
    const result = await recruitmentService.getJobPostings(filters, pagination);
    res.json({ success: true, message: 'Job postings fetched successfully', data: result.jobPostings, pagination: result.pagination });
  } catch (error) {
    next(error);
  }
};

export const updateJobPosting = async (req, res, next) => {
  try {
    const validatedData = updateJobPostingSchema.parse(req.body);
    const jobPosting = await recruitmentService.updateJobPosting(req.params.id, validatedData, req.user.role);
    res.json({ success: true, message: 'Job posting updated successfully', data: jobPosting });
  } catch (error) {
    next(error);
  }
};

export const createApplication = async (req, res, next) => {
  try {
    const validatedData = createApplicationSchema.parse(req.body);
    const application = await recruitmentService.createApplication(validatedData);
    res.status(201).json({ success: true, message: 'Application submitted successfully', data: application });
  } catch (error) {
    next(error);
  }
};

export const getApplications = async (req, res, next) => {
  try {
    const validatedQuery = searchApplicationSchema.parse(req.query);
    const filters = { search: validatedQuery.search, status: validatedQuery.status, jobPostingId: validatedQuery.jobPostingId };
    const pagination = { page: validatedQuery.page, limit: validatedQuery.limit };
    const result = await recruitmentService.getApplications(filters, pagination, req.user.role);
    res.json({ success: true, message: 'Applications fetched successfully', data: result.applications, pagination: result.pagination });
  } catch (error) {
    next(error);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    const validatedData = updateApplicationSchema.parse(req.body);
    const application = await recruitmentService.updateApplication(req.params.id, validatedData, req.user.role);
    res.json({ success: true, message: 'Application updated successfully', data: application });
  } catch (error) {
    next(error);
  }
};
