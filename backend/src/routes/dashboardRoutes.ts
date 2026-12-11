import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController';
import { protect, requireApprovedPersonnel } from '../middleware/authMiddleware';

const router = Router();

router.get('/stats', protect, requireApprovedPersonnel, getDashboardStats);

export default router;
