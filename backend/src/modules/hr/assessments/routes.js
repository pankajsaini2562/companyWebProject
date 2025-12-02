import express from 'express';
import * as assessmentController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

router.use(authenticate);

// Assessment management (ADMIN, HR only)
router.post('/', requireRole('ADMIN', 'HR'), assessmentController.createAssessment);
router.put('/:id', requireRole('ADMIN', 'HR'), assessmentController.updateAssessment);
router.delete('/:id', requireRole('ADMIN', 'HR'), assessmentController.deleteAssessment);
router.post('/questions', requireRole('ADMIN', 'HR'), assessmentController.addQuestion);
router.get('/:id/analytics', requireRole('ADMIN', 'HR'), assessmentController.getAnalytics);

// Public (authenticated) routes
router.get('/', assessmentController.getAssessments);
router.get('/:id', assessmentController.getAssessmentById);
router.post('/submit', assessmentController.submitAssessment);
router.get('/my-submissions', assessmentController.getMySubmissions);
router.get('/submissions/:id', assessmentController.getSubmissionById);

export default router;
