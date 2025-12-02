import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

router.post('/send', authenticate, requireRole('ADMIN', 'HR'), (req, res) => {
  res.json({ success: true, message: 'WhatsApp message sent - to be implemented' });
});

export default router;
