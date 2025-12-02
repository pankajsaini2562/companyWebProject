import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

router.get('/', authenticate, requireRole('ADMIN', 'HR'), (req, res) => {
  res.json({ success: true, message: 'Performance endpoint - to be implemented', data: [] });
});

router.post('/', authenticate, requireRole('ADMIN', 'HR'), (req, res) => {
  res.json({ success: true, message: 'Create performance review - to be implemented' });
});

export default router;
