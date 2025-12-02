import * as documentRepository from './repository.js';
import { AppError } from '../../../utils/errors.js';
import fs from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads/documents';

export const uploadDocument = async (leadId, file, type) => {
  // Ensure upload directory exists
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  
  const fileName = `${Date.now()}_${file.originalname}`;
  const filePath = path.join(UPLOAD_DIR, fileName);
  
  // Save file locally (can be extended to S3 if env vars are set)
  await fs.writeFile(filePath, file.buffer);
  
  const documentData = {
    leadId,
    type: type || 'OTHER',
    fileName: file.originalname,
    filePath,
    fileSize: file.size,
    mimeType: file.mimetype
  };
  
  return await documentRepository.createDocument(documentData);
};

export const getDocuments = async (leadId) => {
  return await documentRepository.findDocuments(leadId);
};

export const getDocumentById = async (id) => {
  const document = await documentRepository.findDocumentById(id);
  if (!document) {
    throw new AppError('Document not found', 404);
  }
  return document;
};

export const deleteDocument = async (id) => {
  const document = await documentRepository.findDocumentById(id);
  if (!document) {
    throw new AppError('Document not found', 404);
  }
  
  // Delete file from filesystem
  try {
    await fs.unlink(document.filePath);
  } catch (error) {
    console.error('Error deleting file:', error);
  }
  
  return await documentRepository.deleteDocument(id);
};

export const downloadDocument = async (id) => {
  const document = await getDocumentById(id);
  return {
    filePath: document.filePath,
    fileName: document.fileName,
    mimeType: document.mimeType
  };
};
