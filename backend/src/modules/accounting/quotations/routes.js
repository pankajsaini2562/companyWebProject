import express from 'express';
import * as quotationController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/accounting/quotations:
 *   get:
 *     summary: Get all quotations
 *     tags: [Accounting - Quotations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Quotations fetched successfully
 */
router.get('/', quotationController.getQuotations);

/**
 * @swagger
 * /api/accounting/quotations/statistics/summary:
 *   get:
 *     summary: Get quotation statistics
 *     tags: [Accounting - Quotations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 */
router.get('/statistics/summary', requireRole('ADMIN', 'ACCOUNTS'), quotationController.getQuotationStatistics);

/**
 * @swagger
 * /api/accounting/quotations:
 *   post:
 *     summary: Create a new quotation
 *     tags: [Accounting - Quotations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Quotation created successfully
 */
router.post('/', quotationController.createQuotation);

/**
 * @swagger
 * /api/accounting/quotations/{id}:
 *   get:
 *     summary: Get quotation by ID
 *     tags: [Accounting - Quotations]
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
 *         description: Quotation fetched successfully
 */
router.get('/:id', quotationController.getQuotationById);

/**
 * @swagger
 * /api/accounting/quotations/{id}:
 *   put:
 *     summary: Update quotation
 *     tags: [Accounting - Quotations]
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
 *         description: Quotation updated successfully
 */
router.put('/:id', quotationController.updateQuotation);

/**
 * @swagger
 * /api/accounting/quotations/{id}:
 *   delete:
 *     summary: Delete quotation
 *     tags: [Accounting - Quotations]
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
 *         description: Quotation deleted successfully
 */
router.delete('/:id', requireRole('ADMIN', 'ACCOUNTS'), quotationController.deleteQuotation);

/**
 * @swagger
 * /api/accounting/quotations/{id}/pdf:
 *   get:
 *     summary: Download quotation PDF
 *     tags: [Accounting - Quotations]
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
 *         description: PDF downloaded successfully
 */
router.get('/:id/pdf', quotationController.downloadQuotationPDF);

/**
 * @swagger
 * /api/accounting/quotations/{id}/convert-to-invoice:
 *   post:
 *     summary: Convert quotation to invoice
 *     tags: [Accounting - Quotations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Quotation converted successfully
 */
router.post('/:id/convert-to-invoice', requireRole('ADMIN', 'ACCOUNTS'), quotationController.convertToInvoice);

export default router;
