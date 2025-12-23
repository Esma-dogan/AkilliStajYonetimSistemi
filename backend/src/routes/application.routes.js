import express from 'express';
import * as applicationController from '../controllers/application.controller.js';
import { authenticate, authorize, checkApproval } from '../middleware/auth.js';
import { validate, createApplicationSchema, updateApplicationStatusSchema } from '../utils/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Student routes
router.post(
  '/',
  authorize('student'),
  checkApproval,
  validate(createApplicationSchema),
  applicationController.createApplication
);

router.get(
  '/',
  authorize('student', 'company', 'advisor', 'admin'),
  applicationController.getApplications
);

router.get(
  '/:id',
  authorize('student', 'company', 'advisor', 'admin'),
  applicationController.getApplicationById
);

router.patch(
  '/:id/status',
  authorize('company', 'advisor', 'admin'),
  checkApproval,
  validate(updateApplicationStatusSchema),
  applicationController.updateApplicationStatus
);

export default router;

