import express from 'express';
import * as ticketController from './controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', ticketController.getTickets);
router.post('/', ticketController.createTicket);
router.get('/statistics', ticketController.getStatistics);
router.get('/:id', ticketController.getTicketById);
router.put('/:id', ticketController.updateTicket);
router.delete('/:id', ticketController.deleteTicket);
router.post('/comments', ticketController.addComment);

export default router;

