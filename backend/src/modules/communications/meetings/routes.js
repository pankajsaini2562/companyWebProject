import express from 'express';
import * as meetingController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

router.get('/', meetingController.getMeetings);
router.get('/my-meetings', meetingController.getUserMeetings);
router.get('/statistics', meetingController.getMeetingStatistics);
router.post('/', meetingController.createMeeting);
router.get('/:id', meetingController.getMeetingById);
router.put('/:id', meetingController.updateMeeting);
router.delete('/:id', meetingController.deleteMeeting);

export default router;
