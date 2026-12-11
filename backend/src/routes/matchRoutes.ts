import { Router } from 'express';
import {
  getMatches,
  getMatchById,
  reviewMatch,
  getSightings,
  submitSighting,
  verifySighting
} from '../controllers/matchController';
import { protect, requireApprovedPersonnel, restrictTo } from '../middleware/authMiddleware';

const router = Router();

router.get('/sightings', protect, requireApprovedPersonnel, getSightings);
router.post('/sightings', protect, submitSighting);
router.put('/sightings/:id/verify', protect, restrictTo('Admin', 'Investigator'), verifySighting);

router.get('/', protect, requireApprovedPersonnel, getMatches);
router.get('/:id', protect, requireApprovedPersonnel, getMatchById);
router.put('/:id/review', protect, requireApprovedPersonnel, reviewMatch);

export default router;
