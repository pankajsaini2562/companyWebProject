import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.get('/sales', authenticate, (req, res) => {
  res.json({ success: true, message: 'Sales report - to be implemented', data: {} });
});

router.get('/custom', authenticate, (req, res) => {
  res.json({ success: true, message: 'Custom report - to be implemented', data: {} });
});

export default router;
