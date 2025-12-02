import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  res.json({ success: true, message: 'Daily reports - to be implemented', data: [] });
});

router.post('/', authenticate, (req, res) => {
  res.json({ success: true, message: 'Submit daily report - to be implemented' });
});

export default router;
