import * as departmentRepository from './repository.js';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../../utils/errors.js';

const prisma = new PrismaClient();

/**
 * Create a new department
 */
export const createDepartment = async (departmentData, userRole) => {
  // Only admins can create departments
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can create departments', 403);
  }

  // Check for duplicate name
  const existing = await departmentRepository.findDepartmentByName(departmentData.name);
  if (existing) {
    throw new AppError('Department with this name already exists', 400);
  }

  // Verify head exists if provided
  if (departmentData.headId) {
    const head = await prisma.user.findUnique({
      where: { id: departmentData.headId },
    });

    if (!head) {
      throw new AppError('Department head user not found', 404);
    }
  }

  return await departmentRepository.createDepartment(departmentData);
};

/**
 * Get department by ID
 */
export const getDepartmentById = async (id) => {
  const department = await departmentRepository.findDepartmentById(id);

  if (!department) {
    throw new AppError('Department not found', 404);
  }

  return department;
};

/**
 * Get all departments
 */
export const getDepartments = async (filters, pagination) => {
  return await departmentRepository.findDepartments(filters, pagination);
};

/**
 * Update department
 */
export const updateDepartment = async (id, updateData, userRole) => {
  // Only admins can update departments
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can update departments', 403);
  }

  const department = await departmentRepository.findDepartmentById(id);

  if (!department) {
    throw new AppError('Department not found', 404);
  }

  // Check for duplicate name if name is being updated
  if (updateData.name && updateData.name !== department.name) {
    const existing = await departmentRepository.findDepartmentByName(updateData.name);
    if (existing) {
      throw new AppError('Department with this name already exists', 400);
    }
  }

  // Verify new head exists if provided
  if (updateData.headId) {
    const head = await prisma.user.findUnique({
      where: { id: updateData.headId },
    });

    if (!head) {
      throw new AppError('Department head user not found', 404);
    }
  }

  return await departmentRepository.updateDepartment(id, updateData);
};

/**
 * Delete department
 */
export const deleteDepartment = async (id, userRole) => {
  // Only admins can delete departments
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can delete departments', 403);
  }

  const department = await departmentRepository.findDepartmentById(id);

  if (!department) {
    throw new AppError('Department not found', 404);
  }

  // Check if department has employees
  if (department._count.employees > 0) {
    throw new AppError('Cannot delete department with existing employees', 400);
  }

  return await departmentRepository.deleteDepartment(id);
};

/**
 * Get department statistics
 */
export const getDepartmentStatistics = async () => {
  return await departmentRepository.getDepartmentStats();
};

/**
 * Get employees in department
 */
export const getDepartmentEmployees = async (departmentId) => {
  const department = await departmentRepository.findDepartmentById(departmentId);

  if (!department) {
    throw new AppError('Department not found', 404);
  }

  return await departmentRepository.getEmployeesByDepartment(departmentId);
};
