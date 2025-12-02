import * as documentService from './service.js';

export const uploadDocument = async (req, res, next) => {
  try {
    const { leadId, type } = req.body;
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const document = await documentService.uploadDocument(leadId, file, type);
    res.status(201).json({ 
      success: true, 
      message: 'Document uploaded successfully', 
      data: document 
    });
  } catch (error) {
    next(error);
  }
};

export const getDocuments = async (req, res, next) => {
  try {
    const { leadId } = req.query;
    const documents = await documentService.getDocuments(leadId);
    res.json({ 
      success: true, 
      message: 'Documents fetched successfully', 
      data: documents 
    });
  } catch (error) {
    next(error);
  }
};

export const getDocumentById = async (req, res, next) => {
  try {
    const document = await documentService.getDocumentById(req.params.id);
    res.json({ 
      success: true, 
      message: 'Document fetched successfully', 
      data: document 
    });
  } catch (error) {
    next(error);
  }
};

export const downloadDocument = async (req, res, next) => {
  try {
    const { filePath, fileName, mimeType } = await documentService.downloadDocument(req.params.id);
    res.download(filePath, fileName);
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req, res, next) => {
  try {
    await documentService.deleteDocument(req.params.id);
    res.json({ 
      success: true, 
      message: 'Document deleted successfully' 
    });
  } catch (error) {
    next(error);
  }
};
