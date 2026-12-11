import { Response } from 'express';
import { memoryStore } from '../store/memoryStore';
import { AuthRequest } from '../middleware/authMiddleware';
import { isApprovedStaff, sanitizePublicLocation } from '../utils/privacy';

const LEAD_DISCLAIMER =
  'AI-generated matches are probabilistic investigation leads only — never positive identifications. Independent human verification is mandatory.';

const asInvestigationLead = (match: any) => ({
  ...match,
  resultType: 'INVESTIGATION_LEAD',
  isIdentification: false,
  requiresHumanReview: true,
  advisory: LEAD_DISCLAIMER
});

export const getMatches = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user && !isApprovedStaff(req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Access to candidate match leads is restricted to approved personnel.'
      });
    }

    const { status, caseId, minScore, cameraId } = req.query;

    let filtered = [...memoryStore.matches];

    if (status && status !== 'All') {
      filtered = filtered.filter(m => m.status === status);
    }

    if (caseId) {
      filtered = filtered.filter(m => m.caseId === caseId);
    }

    if (cameraId && cameraId !== 'All') {
      filtered = filtered.filter(m => m.cameraId === cameraId);
    }

    if (minScore) {
      filtered = filtered.filter(m => m.similarityScore >= Number(minScore));
    }

    filtered.sort((a, b) => b.similarityScore - a.similarityScore);

    return res.json({
      success: true,
      total: filtered.length,
      matches: filtered.map(asInvestigationLead),
      isIdentification: false,
      resultType: 'INVESTIGATION_LEAD',
      disclaimer: LEAD_DISCLAIMER
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMatchById = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user && !isApprovedStaff(req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Access restricted to approved personnel.'
      });
    }

    const { id } = req.params;
    const match = memoryStore.matches.find(m => m.matchId === id || m._id === id);

    if (!match) {
      return res.status(404).json({ success: false, message: 'Candidate match record not found.' });
    }

    const relatedCase = memoryStore.cases.find(c => c.caseId === match.caseId);

    return res.json({
      success: true,
      match: asInvestigationLead(match),
      case: relatedCase,
      isIdentification: false,
      resultType: 'INVESTIGATION_LEAD',
      disclaimer: LEAD_DISCLAIMER
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const reviewMatch = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user && !isApprovedStaff(req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Only approved investigators or analysts can review match leads.'
      });
    }

    const { id } = req.params;
    const { status, notes, humanAcknowledged } = req.body;

    if (!status || !['Accepted Lead', 'Rejected', 'Escalated', 'Verified'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid review status is required (Accepted Lead, Rejected, Escalated, Verified).'
      });
    }

    if (typeof notes !== 'string' || !notes.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Investigator visual verification notes & rationale are required before recording a lead review.'
      });
    }

    if ((status === 'Accepted Lead' || status === 'Verified') && humanAcknowledged !== true) {
      return res.status(400).json({
        success: false,
        message: 'Explicit human acknowledgement (humanAcknowledged = true) confirming this is an investigative lead—not a positive identification—is required.'
      });
    }

    const matchIndex = memoryStore.matches.findIndex(m => m.matchId === id || m._id === id);
    if (matchIndex === -1) {
      return res.status(404).json({ success: false, message: 'Match record not found.' });
    }

    const match = memoryStore.matches[matchIndex];
    const reviewerName = req.user?.name || 'Authorized Investigator';

    match.status = status;
    match.reviewedBy = reviewerName;
    match.reviewedAt = new Date().toISOString();
    match.notes = notes.trim();
    match.humanAcknowledged = Boolean(humanAcknowledged);
    match.isIdentification = false;
    match.resultType = 'INVESTIGATION_LEAD';
    match.requiresHumanReview = true;

    memoryStore.matches[matchIndex] = match;

    // Never auto-mark case as 'Found' from a face match; only elevate to 'Potential Match' lead tracking
    const caseIndex = memoryStore.cases.findIndex(c => c.caseId === match.caseId);
    if (caseIndex !== -1) {
      if ((status === 'Accepted Lead' || status === 'Verified') && memoryStore.cases[caseIndex].status !== 'Found') {
        memoryStore.cases[caseIndex].status = 'Potential Match';
      }
    }

    memoryStore.timeline.unshift({
      id: `evt-${Date.now()}`,
      caseId: match.caseId,
      timestamp: new Date().toISOString(),
      user: reviewerName,
      action: 'Investigator Match Lead Review',
      description: `Candidate Lead ${match.matchId} on ${match.cameraName} reviewed as '${status}' (non-identification lead). Rationale: ${match.notes}`
    });

    memoryStore.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: req.user?.id || 'usr-admin-1',
      userName: reviewerName,
      userRole: req.user?.role || 'Admin',
      action: 'MATCH_VERIFY',
      resource: 'Matches',
      resourceId: match.matchId,
      ipAddress: req.ip || '127.0.0.1',
      details: `Lead ${match.matchId} for case ${match.caseId} reviewed by human investigator. Status: ${status}. Score: ${Math.round(match.similarityScore * 100)}%. Identification claimed: false.`,
      timestamp: new Date().toISOString()
    });

    return res.json({
      success: true,
      match: asInvestigationLead(match),
      message: `Candidate lead review recorded as '${status}' (human verification logged).`,
      disclaimer: LEAD_DISCLAIMER
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getSightings = async (req: AuthRequest, res: Response) => {
  if (!isApprovedStaff(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Sighting verification queue is restricted to approved personnel.'
    });
  }
  const { caseId } = req.query;
  const list = (memoryStore.sightings || []).filter(
    (s: any) => !caseId || s.caseId?.toLowerCase() === String(caseId).toLowerCase()
  );
  return res.json({ success: true, total: list.length, sightings: list });
};

export const submitSighting = async (req: AuthRequest, res: Response) => {
  const { caseId, reportedArea, observedAt, description } = req.body;
  if (!caseId || !reportedArea || !description) {
    return res.status(400).json({
      success: false,
      message: 'caseId, general reported area, and sighting description are required.'
    });
  }

  const sighting = {
    sightingId: `SIGHT-2026-${String((memoryStore.sightings?.length || 0) + 1).padStart(3, '0')}`,
    caseId,
    reportedArea: sanitizePublicLocation(reportedArea),
    observedAt: observedAt || new Date().toISOString(),
    description: String(description).trim(),
    submittedBy: req.user?.name || 'Tip Reporter',
    verificationStatus: 'Pending Verification',
    createdAt: new Date().toISOString()
  };

  memoryStore.sightings.unshift(sighting);

  return res.status(201).json({
    success: true,
    sighting,
    message: 'Sighting submitted for verification. Unverified sightings are never shown publicly.'
  });
};

export const verifySighting = async (req: AuthRequest, res: Response) => {
  if (!isApprovedStaff(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Only approved investigators or administrators can verify sightings.'
    });
  }

  const { id } = req.params;
  const { verificationStatus, notes } = req.body;
  if (!['Verified', 'Rejected'].includes(verificationStatus)) {
    return res.status(400).json({
      success: false,
      message: 'verificationStatus must be Verified or Rejected.'
    });
  }

  const sighting = (memoryStore.sightings || []).find((s: any) => s.sightingId === id);
  if (!sighting) {
    return res.status(404).json({ success: false, message: 'Sighting record not found.' });
  }

  sighting.verificationStatus = verificationStatus;
  sighting.verifiedBy = req.user?.name || 'Approved Investigator';
  sighting.verifiedAt = new Date().toISOString();
  sighting.verificationNotes = typeof notes === 'string' ? notes.trim() : '';

  memoryStore.timeline.unshift({
    id: `evt-${Date.now()}`,
    caseId: sighting.caseId,
    timestamp: sighting.verifiedAt,
    user: sighting.verifiedBy,
    action: `Sighting ${verificationStatus}`,
    description: `Sighting ${sighting.sightingId} marked '${verificationStatus}'.`
  });

  return res.json({
    success: true,
    sighting,
    message: `Sighting ${sighting.sightingId} marked as ${verificationStatus}.`
  });
};
