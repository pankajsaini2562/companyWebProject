import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import * as taskController from './controller.js';

const router = express.Router();

/**
 * @swagger
 * /api/crm/tasks:
 *   get:
 *     summary: Get all tasks
 *     tags: [CRM - Tasks]
 */
router.get('/', authenticate, taskController.getTasks);

/**
 * @swagger
 * /api/crm/tasks/my-tasks:
 *   get:
 *     summary: Get my tasks
 *     tags: [CRM - Tasks]
 */
router.get('/my-tasks', authenticate, taskController.getMyTasks);

/**
 * @swagger
 * /api/crm/tasks/overdue:
 *   get:
 *     summary: Get overdue tasks
 *     tags: [CRM - Tasks]
 */
router.get('/overdue', authenticate, taskController.getOverdueTasks);

/**
 * @swagger
 * /api/crm/tasks/:id:
 *   get:
 *     summary: Get task by ID
 *     tags: [CRM - Tasks]
 */
router.get('/:id', authenticate, taskController.getTaskById);

/**
 * @swagger
 * /api/crm/tasks:
 *   post:
 *     summary: Create task
 *     tags: [CRM - Tasks]
 */
router.post('/', authenticate, taskController.createTask);

/**
 * @swagger
 * /api/crm/tasks/:id:
 *   put:
 *     summary: Update task
 *     tags: [CRM - Tasks]
 */
router.put('/:id', authenticate, taskController.updateTask);

/**
 * @swagger
 * /api/crm/tasks/:id:
 *   delete:
 *     summary: Delete task
 *     tags: [CRM - Tasks]
 */
router.delete('/:id', authenticate, taskController.deleteTask);

/**
 * @swagger
 * /api/crm/tasks/:id/status:
 *   patch:
 *     summary: Update task status
 *     tags: [CRM - Tasks]
 */
router.patch('/:id/status', authenticate, taskController.updateTaskStatus);

export default router;
