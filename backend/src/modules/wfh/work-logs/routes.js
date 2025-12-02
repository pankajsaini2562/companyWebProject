import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  res.json({ success: true, message: 'Work logs - to be implemented', data: [] });
});

router.post('/', authenticate, (req, res) => {
  res.json({ success: true, message: 'Create work log - to be implemented' });
});

export default router;
