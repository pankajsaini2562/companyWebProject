import express from 'express';
import * as productivityController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

// Time tracking
router.post('/start', productivityController.startTimer);
router.post('/stop', productivityController.stopTimer);
router.get('/active', productivityController.getActiveTimer);
router.get('/entries', productivityController.getTimeEntries);

// Productivity
router.get('/score', productivityController.getProductivityScore);
router.get('/summary', productivityController.getDailySummary);

// Activity logging
router.post('/activity', productivityController.logActivity);
router.get('/activities', productivityController.getActivities);

export default router;

