import { Router } from 'express';
import { analyzeVideo } from '../controllers/videoController';
import { protect, requireApprovedPersonnel } from '../middleware/authMiddleware';

const router = Router();

router.post('/analyze', protect, requireApprovedPersonnel, analyzeVideo);

export default router;
