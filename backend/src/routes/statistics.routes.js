import express from 'express';
import * as statisticsController from '../controllers/statistics.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', statisticsController.getStatistics);
router.get('/trend', authorize('admin'), statisticsController.getApplicationTrend);
router.get('/departments', authorize('admin'), statisticsController.getDepartmentStats);

export default router;

