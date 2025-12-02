import * as rolesRepository from './repository.js';
import { AppError } from '../../../utils/errors.js';

// ============ PERMISSIONS ============

export const createPermission = async (permissionData, userRole) => {
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can create permissions', 403);
  }

  return await rolesRepository.createPermission(permissionData);
};

export const getPermissions = async (filters, pagination) => {
  return await rolesRepository.findPermissions(filters, pagination);
};

export const getPermissionById = async (id) => {
  const permission = await rolesRepository.findPermissionById(id);
  if (!permission) {
    throw new AppError('Permission not found', 404);
  }
  return permission;
};

export const updatePermission = async (id, updateData, userRole) => {
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can update permissions', 403);
  }

  const permission = await rolesRepository.findPermissionById(id);
  if (!permission) {
    throw new AppError('Permission not found', 404);
  }

  return await rolesRepository.updatePermission(id, updateData);
};

export const deletePermission = async (id, userRole) => {
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can delete permissions', 403);
  }

  const permission = await rolesRepository.findPermissionById(id);
  if (!permission) {
    throw new AppError('Permission not found', 404);
  }

  return await rolesRepository.deletePermission(id);
};

// ============ ROLES ============

export const createRole = async (roleData, userRole) => {
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can create roles', 403);
  }

  // Check for duplicate name
  const existing = await rolesRepository.findRoleByName(roleData.name);
  if (existing) {
    throw new AppError('Role with this name already exists', 400);
  }

  return await rolesRepository.createRole(roleData, roleData.permissions || []);
};

export const getRoles = async (filters, pagination) => {
  return await rolesRepository.findRoles(filters, pagination);
};

export const getRoleById = async (id) => {
  const role = await rolesRepository.findRoleById(id);
  if (!role) {
    throw new AppError('Role not found', 404);
  }
  return role;
};

export const updateRole = async (id, updateData, userRole) => {
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can update roles', 403);
  }

  const role = await rolesRepository.findRoleById(id);
  if (!role) {
    throw new AppError('Role not found', 404);
  }

  // Check for duplicate name if name is being updated
  if (updateData.name && updateData.name !== role.name) {
    const existing = await rolesRepository.findRoleByName(updateData.name);
    if (existing) {
      throw new AppError('Role with this name already exists', 400);
    }
  }

  return await rolesRepository.updateRole(id, updateData);
};

export const deleteRole = async (id, userRole) => {
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can delete roles', 403);
  }

  const role = await rolesRepository.findRoleById(id);
  if (!role) {
    throw new AppError('Role not found', 404);
  }

  return await rolesRepository.deleteRole(id);
};

export const assignPermissionsToRole = async (roleId, permissionIds, userRole) => {
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can assign permissions', 403);
  }

  const role = await rolesRepository.findRoleById(roleId);
  if (!role) {
    throw new AppError('Role not found', 404);
  }

  // Verify all permissions exist
  for (const permId of permissionIds) {
    const perm = await rolesRepository.findPermissionById(permId);
    if (!perm) {
      throw new AppError(`Permission ${permId} not found`, 404);
    }
  }

  return await rolesRepository.assignPermissionsToRole(roleId, permissionIds);
};

export const getRolePermissions = async (roleId) => {
  const role = await rolesRepository.findRoleById(roleId);
  if (!role) {
    throw new AppError('Role not found', 404);
  }

  return await rolesRepository.getRolePermissions(roleId);
};
