import { Router } from 'express';
import {
  getCases,
  getCaseById,
  createCase,
  updateCase,
  deleteCase,
  verifyCaseReport,
  markFoundAndRemoveProfile,
  submitPublicReport,
  trackPublicReportStatus
} from '../controllers/caseController';
import { protect, requireApprovedPersonnel, restrictTo } from '../middleware/authMiddleware';

const router = Router();

// Strictly redacted public report intake & status tracking (never returns phones, addresses, or live locations)
router.post('/public-submit', submitPublicReport);
router.get('/public-status/:code', trackPublicReportStatus);

// Sensitive missing-person case records — restricted to authenticated & approved users
router.get('/', protect, requireApprovedPersonnel, getCases);
router.get('/:id', protect, requireApprovedPersonnel, getCaseById);
router.post('/', protect, requireApprovedPersonnel, createCase);
router.put('/:id', protect, requireApprovedPersonnel, updateCase);
router.put('/:id/verify', protect, restrictTo('Admin', 'Investigator'), verifyCaseReport);
router.post('/:id/found-remove', protect, restrictTo('Admin', 'Investigator'), markFoundAndRemoveProfile);
router.delete('/:id', protect, restrictTo('Admin', 'Investigator'), deleteCase);

export default router;
