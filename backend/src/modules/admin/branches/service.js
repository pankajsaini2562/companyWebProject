import * as branchRepository from './repository.js';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../../utils/errors.js';

const prisma = new PrismaClient();

/**
 * Create a new branch
 */
export const createBranch = async (branchData, userRole) => {
  // Only admins can create branches
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can create branches', 403);
  }

  // Check for duplicate code
  const existingCode = await branchRepository.findBranchByCode(branchData.code);
  if (existingCode) {
    throw new AppError('Branch with this code already exists', 400);
  }

  // Check for duplicate name
  const existingName = await branchRepository.findBranchByName(branchData.name);
  if (existingName) {
    throw new AppError('Branch with this name already exists', 400);
  }

  // Verify manager exists if provided
  if (branchData.managerId) {
    const manager = await prisma.user.findUnique({
      where: { id: branchData.managerId },
    });

    if (!manager) {
      throw new AppError('Branch manager user not found', 404);
    }
  }

  return await branchRepository.createBranch(branchData);
};

/**
 * Get branch by ID
 */
export const getBranchById = async (id) => {
  const branch = await branchRepository.findBranchById(id);

  if (!branch) {
    throw new AppError('Branch not found', 404);
  }

  return branch;
};

/**
 * Get all branches
 */
export const getBranches = async (filters, pagination) => {
  return await branchRepository.findBranches(filters, pagination);
};

/**
 * Update branch
 */
export const updateBranch = async (id, updateData, userRole) => {
  // Only admins can update branches
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can update branches', 403);
  }

  const branch = await branchRepository.findBranchById(id);

  if (!branch) {
    throw new AppError('Branch not found', 404);
  }

  // Check for duplicate code if code is being updated
  if (updateData.code && updateData.code !== branch.code) {
    const existingCode = await branchRepository.findBranchByCode(updateData.code);
    if (existingCode) {
      throw new AppError('Branch with this code already exists', 400);
    }
  }

  // Check for duplicate name if name is being updated
  if (updateData.name && updateData.name !== branch.name) {
    const existingName = await branchRepository.findBranchByName(updateData.name);
    if (existingName) {
      throw new AppError('Branch with this name already exists', 400);
    }
  }

  // Verify new manager exists if provided
  if (updateData.managerId) {
    const manager = await prisma.user.findUnique({
      where: { id: updateData.managerId },
    });

    if (!manager) {
      throw new AppError('Branch manager user not found', 404);
    }
  }

  return await branchRepository.updateBranch(id, updateData);
};

/**
 * Delete branch
 */
export const deleteBranch = async (id, userRole) => {
  // Only admins can delete branches
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can delete branches', 403);
  }

  const branch = await branchRepository.findBranchById(id);

  if (!branch) {
    throw new AppError('Branch not found', 404);
  }

  // Check if branch has employees
  if (branch._count.employees > 0) {
    throw new AppError('Cannot delete branch with existing employees', 400);
  }

  return await branchRepository.deleteBranch(id);
};

/**
 * Get branch statistics
 */
export const getBranchStatistics = async () => {
  return await branchRepository.getBranchStats();
};

/**
 * Get employees in branch
 */
export const getBranchEmployees = async (branchId) => {
  const branch = await branchRepository.findBranchById(branchId);

  if (!branch) {
    throw new AppError('Branch not found', 404);
  }

  return await branchRepository.getEmployeesByBranch(branchId);
};
