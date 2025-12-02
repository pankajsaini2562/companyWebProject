import express from 'express';
import * as recruitmentController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();
router.use(authenticate);

// Job Postings
router.get('/jobs', recruitmentController.getJobPostings);
router.post('/jobs', requireRole('ADMIN', 'HR'), recruitmentController.createJobPosting);
router.put('/jobs/:id', requireRole('ADMIN', 'HR'), recruitmentController.updateJobPosting);

// Applications
router.post('/applications', recruitmentController.createApplication);
router.get('/applications', requireRole('ADMIN', 'HR'), recruitmentController.getApplications);
router.put('/applications/:id', requireRole('ADMIN', 'HR'), recruitmentController.updateApplication);

export default router;
