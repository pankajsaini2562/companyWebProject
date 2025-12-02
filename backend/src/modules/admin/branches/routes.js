import express from 'express';
import * as branchController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/admin/branches:
 *   get:
 *     summary: Get all branches
 *     tags: [Admin - Branches]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Branches fetched successfully
 */
router.get('/', requireRole('ADMIN', 'HR'), branchController.getBranches);

/**
 * @swagger
 * /api/admin/branches/statistics/summary:
 *   get:
 *     summary: Get branch statistics
 *     tags: [Admin - Branches]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 */
router.get('/statistics/summary', requireRole('ADMIN', 'HR'), branchController.getBranchStatistics);

/**
 * @swagger
 * /api/admin/branches:
 *   post:
 *     summary: Create a new branch
 *     tags: [Admin - Branches]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Branch created successfully
 */
router.post('/', requireRole('ADMIN'), branchController.createBranch);

/**
 * @swagger
 * /api/admin/branches/{id}:
 *   get:
 *     summary: Get branch by ID
 *     tags: [Admin - Branches]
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
 *         description: Branch fetched successfully
 */
router.get('/:id', requireRole('ADMIN', 'HR'), branchController.getBranchById);

/**
 * @swagger
 * /api/admin/branches/{id}:
 *   put:
 *     summary: Update branch
 *     tags: [Admin - Branches]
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
 *         description: Branch updated successfully
 */
router.put('/:id', requireRole('ADMIN'), branchController.updateBranch);

/**
 * @swagger
 * /api/admin/branches/{id}:
 *   delete:
 *     summary: Delete branch
 *     tags: [Admin - Branches]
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
 *         description: Branch deleted successfully
 */
router.delete('/:id', requireRole('ADMIN'), branchController.deleteBranch);

/**
 * @swagger
 * /api/admin/branches/{id}/employees:
 *   get:
 *     summary: Get employees in branch
 *     tags: [Admin - Branches]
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
router.get('/:id/employees', requireRole('ADMIN', 'HR'), branchController.getBranchEmployees);

export default router;
