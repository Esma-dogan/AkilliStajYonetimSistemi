import * as documentService from '../services/document.service.js';

export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Validate document type
    const validTypes = ['cv', 'report', 'internship_logbook', 'certificate', 'other'];
    const documentType = req.body.type || 'other';
    
    if (!validTypes.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid document type. Valid types are: ${validTypes.join(', ')}`
      });
    }

    const document = await documentService.uploadDocument(
      req.userId,
      req.file,
      {
        type: documentType,
        applicationId: req.body.applicationId || null,
        description: req.body.description || null
      }
    );

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  } catch (error) {
    // Handle specific database errors
    if (error.name === 'SequelizeDatabaseError' && error.message.includes('ENUM')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document type. Please use a valid type: cv, report, internship_logbook, certificate, or other'
      });
    }
    
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors.map(e => e.message)
      });
    }
    
    next(error);
  }
};

export const getUserDocuments = async (req, res, next) => {
  try {
    const filters = {
      type: req.query.type,
      applicationId: req.query.applicationId
    };

    const documents = await documentService.getUserDocuments(
      req.userId,
      filters,
      req.userRole
    );

    res.json({
      success: true,
      data: documents
    });
  } catch (error) {
    next(error);
  }
};

export const getDocumentById = async (req, res, next) => {
  try {
    const document = await documentService.getDocumentById(
      req.params.id,
      req.userId,
      req.userRole
    );

    res.json({
      success: true,
      data: document
    });
  } catch (error) {
    if (error.message === 'Document not found' || error.message === 'Access denied') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

export const downloadDocument = async (req, res, next) => {
  try {
    const document = await documentService.getDocumentFile(
      req.params.id,
      req.userId,
      req.userRole
    );

    res.download(document.path, document.originalName, (err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Error downloading file'
        });
      }
    });
  } catch (error) {
    if (error.message === 'Document not found' || error.message === 'Access denied' || error.message === 'File not found on server') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

export const deleteDocument = async (req, res, next) => {
  try {
    await documentService.deleteDocument(
      req.params.id,
      req.userId,
      req.userRole
    );

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    if (error.message === 'Document not found' || error.message === 'Access denied') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

