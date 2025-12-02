import express from 'express';
import * as trainingController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Course management (ADMIN, HR only)
router.post('/courses', requireRole('ADMIN', 'HR'), trainingController.createCourse);
router.put('/courses/:id', requireRole('ADMIN', 'HR'), trainingController.updateCourse);
router.delete('/courses/:id', requireRole('ADMIN', 'HR'), trainingController.deleteCourse);
router.get('/courses/:id/statistics', requireRole('ADMIN', 'HR'), trainingController.getCourseStatistics);

// Public (authenticated) routes
router.get('/courses', trainingController.getCourses);
router.get('/courses/:id', trainingController.getCourseById);
router.post('/enroll', trainingController.enrollCourse);
router.get('/my-courses', trainingController.getMyCourses);
router.put('/courses/:id/progress', trainingController.updateProgress);
router.post('/courses/:id/complete', trainingController.completeCourse);
router.get('/courses/:id/certificate', trainingController.getCertificate);

export default router;
