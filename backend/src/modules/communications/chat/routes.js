import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  res.json({ success: true, message: 'Chat messages - to be implemented', data: [] });
});

router.post('/', authenticate, (req, res) => {
  res.json({ success: true, message: 'Send message - to be implemented' });
});

export default router;
