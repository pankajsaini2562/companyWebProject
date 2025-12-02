import express from 'express';
import * as invoiceController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

router.get('/', 
  authenticate, 
  requireRole('ADMIN', 'ACCOUNTS'), 
  invoiceController.getInvoices
);

router.post('/', 
  authenticate, 
  requireRole('ADMIN', 'ACCOUNTS'), 
  invoiceController.createInvoice
);

router.get('/:id', 
  authenticate, 
  requireRole('ADMIN', 'ACCOUNTS'), 
  invoiceController.getInvoiceById
);

router.put('/:id', 
  authenticate, 
  requireRole('ADMIN', 'ACCOUNTS'), 
  invoiceController.updateInvoice
);

router.delete('/:id', 
  authenticate, 
  requireRole('ADMIN', 'ACCOUNTS'), 
  invoiceController.deleteInvoice
);

router.patch('/:id/paid', 
  authenticate, 
  requireRole('ADMIN', 'ACCOUNTS'), 
  invoiceController.markAsPaid
);

export default router;
