import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';
import { checkPostOwnership } from '../middleware/ownership.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get dashboard overview
router.get('/dashboard', analyticsController.getDashboard);

// Get engagement trends
router.get('/trends', analyticsController.getTrends);

// Get optimal posting times
router.get('/optimal-times', analyticsController.getOptimalTimes);

export default router;
