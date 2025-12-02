import express from 'express';
import * as clientController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/crm/clients:
 *   get:
 *     summary: Get all clients
 *     tags: [CRM - Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, INACTIVE, PROSPECT, FORMER]
 *       - in: query
 *         name: industry
 *         schema:
 *           type: string
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Clients fetched successfully
 */
router.get('/', clientController.getClients);

/**
 * @swagger
 * /api/crm/clients/statistics/summary:
 *   get:
 *     summary: Get client statistics
 *     tags: [CRM - Clients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 */
router.get('/statistics/summary', requireRole('ADMIN', 'HR', 'ACCOUNTS'), clientController.getClientStatistics);

/**
 * @swagger
 * /api/crm/clients:
 *   post:
 *     summary: Create a new client
 *     tags: [CRM - Clients]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - companyName
 *               - contactPerson
 *               - email
 *               - phone
 *             properties:
 *               companyName:
 *                 type: string
 *               contactPerson:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: Client created successfully
 */
router.post('/', clientController.createClient);

/**
 * @swagger
 * /api/crm/clients/convert-lead/{leadId}:
 *   post:
 *     summary: Convert lead to client
 *     tags: [CRM - Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: leadId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Lead converted successfully
 */
router.post('/convert-lead/:leadId', clientController.convertLead);

/**
 * @swagger
 * /api/crm/clients/{id}:
 *   get:
 *     summary: Get client by ID
 *     tags: [CRM - Clients]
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
 *         description: Client fetched successfully
 */
router.get('/:id', clientController.getClientById);

/**
 * @swagger
 * /api/crm/clients/{id}:
 *   put:
 *     summary: Update client
 *     tags: [CRM - Clients]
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
 *         description: Client updated successfully
 */
router.put('/:id', clientController.updateClient);

/**
 * @swagger
 * /api/crm/clients/{id}:
 *   delete:
 *     summary: Delete client
 *     tags: [CRM - Clients]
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
 *         description: Client deleted successfully
 */
router.delete('/:id', requireRole('ADMIN'), clientController.deleteClient);

/**
 * @swagger
 * /api/crm/clients/{id}/assign:
 *   post:
 *     summary: Assign client to a user
 *     tags: [CRM - Clients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Client assigned successfully
 */
router.post('/:id/assign', requireRole('ADMIN', 'HR'), clientController.assignClient);

export default router;
