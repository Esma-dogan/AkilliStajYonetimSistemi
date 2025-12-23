import express from 'express';
import multer from 'multer';
import * as documentController from '../controllers/document.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
  },
  fileFilter: (req, file, cb) => {
    // Accept PDF files
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// All routes require authentication
router.use(authenticate);

router.post(
  '/upload',
  authorize('student', 'admin'),
  upload.single('file'),
  (err, req, res, next) => {
    // Handle multer errors
    if (err) {
      if (err.message === 'Only PDF files are allowed') {
        return res.status(400).json({
          success: false,
          message: 'Sadece PDF dosyaları yüklenebilir'
        });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Dosya boyutu çok büyük. Maksimum 10MB olmalıdır'
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'Dosya yükleme hatası'
      });
    }
    next();
  },
  documentController.uploadDocument
);

router.get(
  '/',
  documentController.getUserDocuments
);

router.get(
  '/:id',
  documentController.getDocumentById
);

router.get(
  '/:id/download',
  documentController.downloadDocument
);

router.delete(
  '/:id',
  documentController.deleteDocument
);

export default router;

