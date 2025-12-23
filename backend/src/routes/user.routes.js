import express from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate, authorize, checkApproval } from '../middleware/auth.js';
import { validate, updateProfileSchema, updateUserSchema } from '../utils/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Profile routes (all authenticated users)
router.put('/profile', validate(updateProfileSchema), userController.updateProfile);

// Admin routes
router.get(
  '/',
  authorize('admin'),
  userController.getAllUsers
);

router.get(
  '/role/:role',
  authorize('admin', 'advisor', 'student'),
  userController.getUsersByRole
);

router.get(
  '/:id',
  authorize('admin'),
  userController.getUserById
);

router.put(
  '/:id',
  authorize('admin'),
  validate(updateUserSchema),
  userController.updateUser
);

router.delete(
  '/:id',
  authorize('admin'),
  userController.deleteUser
);

router.patch(
  '/:id/approve',
  authorize('admin'),
  userController.approveUser
);

export default router;

