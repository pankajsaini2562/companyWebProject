import * as recruitmentRepository from './repository.js';
import { AppError } from '../../../utils/errors.js';

// Placeholder service - to be fully implemented with Prisma models
export const createJobPosting = async (postingData, userRole) => {
  if (!['ADMIN', 'HR'].includes(userRole)) {
    throw new AppError('Only admins and HR can create job postings', 403);
  }
  return await recruitmentRepository.createJobPosting(postingData);
};

export const getJobPostings = async (filters, pagination) => {
  return await recruitmentRepository.findJobPostings(filters, pagination);
};

export const getJobPostingById = async (id) => {
  const jobPosting = await recruitmentRepository.findJobPostingById(id);
  if (!jobPosting) {
    throw new AppError('Job posting not found', 404);
  }
  return jobPosting;
};

export const updateJobPosting = async (id, updateData, userRole) => {
  if (!['ADMIN', 'HR'].includes(userRole)) {
    throw new AppError('Only admins and HR can update job postings', 403);
  }
  return await recruitmentRepository.updateJobPosting(id, updateData);
};

export const deleteJobPosting = async (id, userRole) => {
  if (!['ADMIN', 'HR'].includes(userRole)) {
    throw new AppError('Only admins and HR can delete job postings', 403);
  }
  return await recruitmentRepository.deleteJobPosting(id);
};

export const createApplication = async (applicationData) => {
  return await recruitmentRepository.createApplication(applicationData);
};

export const getApplications = async (filters, pagination, userRole) => {
  if (!['ADMIN', 'HR'].includes(userRole)) {
    throw new AppError('Only admins and HR can view applications', 403);
  }
  return await recruitmentRepository.findApplications(filters, pagination);
};

export const updateApplication = async (id, updateData, userRole) => {
  if (!['ADMIN', 'HR'].includes(userRole)) {
    throw new AppError('Only admins and HR can update applications', 403);
  }
  return await recruitmentRepository.updateApplication(id, updateData);
};

export const getApplicationStats = async (userRole) => {
  if (!['ADMIN', 'HR'].includes(userRole)) {
    throw new AppError('Only admins and HR can view statistics', 403);
  }
  return await recruitmentRepository.getApplicationStats();
};
