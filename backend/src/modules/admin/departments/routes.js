import express from 'express';
import * as departmentController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/admin/departments:
 *   get:
 *     summary: Get all departments
 *     tags: [Admin - Departments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Departments fetched successfully
 */
router.get('/', requireRole('ADMIN', 'HR'), departmentController.getDepartments);

/**
 * @swagger
 * /api/admin/departments/statistics/summary:
 *   get:
 *     summary: Get department statistics
 *     tags: [Admin - Departments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 */
router.get('/statistics/summary', requireRole('ADMIN', 'HR'), departmentController.getDepartmentStatistics);

/**
 * @swagger
 * /api/admin/departments:
 *   post:
 *     summary: Create a new department
 *     tags: [Admin - Departments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Department created successfully
 */
router.post('/', requireRole('ADMIN'), departmentController.createDepartment);

/**
 * @swagger
 * /api/admin/departments/{id}:
 *   get:
 *     summary: Get department by ID
 *     tags: [Admin - Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Department fetched successfully
 */
router.get('/:id', requireRole('ADMIN', 'HR'), departmentController.getDepartmentById);

/**
 * @swagger
 * /api/admin/departments/{id}:
 *   put:
 *     summary: Update department
 *     tags: [Admin - Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Department updated successfully
 */
router.put('/:id', requireRole('ADMIN'), departmentController.updateDepartment);

/**
 * @swagger
 * /api/admin/departments/{id}:
 *   delete:
 *     summary: Delete department
 *     tags: [Admin - Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Department deleted successfully
 */
router.delete('/:id', requireRole('ADMIN'), departmentController.deleteDepartment);

/**
 * @swagger
 * /api/admin/departments/{id}/employees:
 *   get:
 *     summary: Get employees in department
 *     tags: [Admin - Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employees fetched successfully
 */
router.get('/:id/employees', requireRole('ADMIN', 'HR'), departmentController.getDepartmentEmployees);

export default router;
