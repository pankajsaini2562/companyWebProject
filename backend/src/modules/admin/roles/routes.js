import express from 'express';
import * as rolesController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(requireRole('ADMIN'));

// ============ PERMISSIONS ROUTES ============

router.get('/permissions', rolesController.getPermissions);
router.post('/permissions', rolesController.createPermission);
router.get('/permissions/:id', rolesController.getPermissionById);
router.put('/permissions/:id', rolesController.updatePermission);
router.delete('/permissions/:id', rolesController.deletePermission);

// ============ ROLES ROUTES ============

router.get('/', rolesController.getRoles);
router.post('/', rolesController.createRole);
router.get('/:id', rolesController.getRoleById);
router.put('/:id', rolesController.updateRole);
router.delete('/:id', rolesController.deleteRole);

// Assign permissions to role
router.post('/:id/permissions', rolesController.assignPermissions);
router.get('/:id/permissions', rolesController.getRolePermissions);

export default router;
