import express from 'express';
import multer from 'multer';
import { authenticate } from '../../../middleware/auth.middleware.js';
import * as documentController from './controller.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

router.use(authenticate);

router.get('/', documentController.getDocuments);
router.post('/', upload.single('file'), documentController.uploadDocument);
router.get('/:id', documentController.getDocumentById);
router.get('/:id/download', documentController.downloadDocument);
router.delete('/:id', documentController.deleteDocument);

export default router;
