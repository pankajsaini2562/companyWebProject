import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  res.json({ success: true, message: 'Remote attendance - to be implemented', data: [] });
});

router.post('/checkin', authenticate, (req, res) => {
  res.json({ success: true, message: 'WFH check-in - to be implemented' });
});

router.post('/checkout', authenticate, (req, res) => {
  res.json({ success: true, message: 'WFH check-out - to be implemented' });
});

export default router;
