import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

router.get('/profit-loss', authenticate, requireRole('ADMIN', 'ACCOUNTS'), (req, res) => {
  res.json({ success: true, message: 'P&L report - to be implemented', data: {} });
});

router.get('/balance-sheet', authenticate, requireRole('ADMIN', 'ACCOUNTS'), (req, res) => {
  res.json({ success: true, message: 'Balance sheet - to be implemented', data: {} });
});

router.get('/gst', authenticate, requireRole('ADMIN', 'ACCOUNTS'), (req, res) => {
  res.json({ success: true, message: 'GST report - to be implemented', data: {} });
});

export default router;
