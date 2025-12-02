import * as rolesService from './service.js';
import {
  createPermissionSchema,
  createRoleSchema,
  updatePermissionSchema,
  updateRoleSchema,
  assignPermissionsSchema,
  searchRoleSchema,
  searchPermissionSchema,
} from './validation.js';
import logger from '../../../utils/logger.js';

// ============ PERMISSIONS ============

export const createPermission = async (req, res, next) => {
  try {
    const validatedData = createPermissionSchema.parse(req.body);
    const permission = await rolesService.createPermission(validatedData, req.user.role);

    logger.info(`Permission created: ${permission.id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Permission created successfully',
      data: permission,
    });
  } catch (error) {
    next(error);
  }
};

export const getPermissions = async (req, res, next) => {
  try {
    const validatedQuery = searchPermissionSchema.parse(req.query);

    const filters = {
      search: validatedQuery.search,
      resource: validatedQuery.resource,
      action: validatedQuery.action,
    };

    const pagination = {
      page: validatedQuery.page,
      limit: validatedQuery.limit,
    };

    const result = await rolesService.getPermissions(filters, pagination);

    res.json({
      success: true,
      message: 'Permissions fetched successfully',
      data: result.permissions,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getPermissionById = async (req, res, next) => {
  try {
    const permission = await rolesService.getPermissionById(req.params.id);

    res.json({
      success: true,
      message: 'Permission fetched successfully',
      data: permission,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePermission = async (req, res, next) => {
  try {
    const validatedData = updatePermissionSchema.parse(req.body);
    const permission = await rolesService.updatePermission(req.params.id, validatedData, req.user.role);

    logger.info(`Permission updated: ${permission.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Permission updated successfully',
      data: permission,
    });
  } catch (error) {
    next(error);
  }
};

export const deletePermission = async (req, res, next) => {
  try {
    await rolesService.deletePermission(req.params.id, req.user.role);

    logger.info(`Permission deleted: ${req.params.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Permission deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ============ ROLES ============

export const createRole = async (req, res, next) => {
  try {
    const validatedData = createRoleSchema.parse(req.body);
    const role = await rolesService.createRole(validatedData, req.user.role);

    logger.info(`Role created: ${role.id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Role created successfully',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoles = async (req, res, next) => {
  try {
    const validatedQuery = searchRoleSchema.parse(req.query);

    const filters = {
      search: validatedQuery.search,
    };

    const pagination = {
      page: validatedQuery.page,
      limit: validatedQuery.limit,
    };

    const result = await rolesService.getRoles(filters, pagination);

    res.json({
      success: true,
      message: 'Roles fetched successfully',
      data: result.roles,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoleById = async (req, res, next) => {
  try {
    const role = await rolesService.getRoleById(req.params.id);

    res.json({
      success: true,
      message: 'Role fetched successfully',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

export const updateRole = async (req, res, next) => {
  try {
    const validatedData = updateRoleSchema.parse(req.body);
    const role = await rolesService.updateRole(req.params.id, validatedData, req.user.role);

    logger.info(`Role updated: ${role.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Role updated successfully',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRole = async (req, res, next) => {
  try {
    await rolesService.deleteRole(req.params.id, req.user.role);

    logger.info(`Role deleted: ${req.params.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Role deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const assignPermissions = async (req, res, next) => {
  try {
    const validatedData = assignPermissionsSchema.parse(req.body);
    const role = await rolesService.assignPermissionsToRole(
      req.params.id,
      validatedData.permissionIds,
      req.user.role
    );

    logger.info(`Permissions assigned to role ${req.params.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Permissions assigned successfully',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

export const getRolePermissions = async (req, res, next) => {
  try {
    const permissions = await rolesService.getRolePermissions(req.params.id);

    res.json({
      success: true,
      message: 'Role permissions fetched successfully',
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};
