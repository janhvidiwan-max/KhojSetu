import { Request, Response } from 'express';
import { memoryStore } from '../store/memoryStore';
import { AuthRequest } from '../middleware/authMiddleware';
import {
  canUserAccessFullCase,
  isApprovedStaff,
  redactCaseForCaller
} from '../utils/privacy';
import { resolveBackendCoordinates } from '../utils/geocode';

export const getCases = async (req: AuthRequest, res: Response) => {
  try {
    if (!isApprovedStaff(req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Access restricted to approved ReturnHome personnel.'
      });
    }

    const { search, status, priority, gender, ageMin, ageMax, page = 1, limit = 100 } = req.query;

    let filtered = memoryStore.cases.filter((c) => !c.profileRemoved);

    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(
        c => c.name.toLowerCase().includes(q) ||
             c.caseId.toLowerCase().includes(q) ||
             c.lastSeenLocation.toLowerCase().includes(q)
      );
    }

    if (status && status !== 'All') {
      filtered = filtered.filter(c => c.status === status);
    }

    if (priority && priority !== 'All') {
      filtered = filtered.filter(c => c.priority === priority);
    }

    if (gender && gender !== 'All') {
      filtered = filtered.filter(c => c.gender === gender);
    }

    if (ageMin) {
      filtered = filtered.filter(c => c.age >= Number(ageMin));
    }
    if (ageMax) {
      filtered = filtered.filter(c => c.age <= Number(ageMax));
    }

    const startIndex = (Number(page) - 1) * Number(limit);
    const paginated = filtered
      .slice(startIndex, startIndex + Number(limit))
      .map((c) => redactCaseForCaller(c, req.user));

    return res.json({
      success: true,
      total: filtered.length,
      page: Number(page),
      limit: Number(limit),
      cases: paginated
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCaseById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const caseItem = memoryStore.cases.find(c => c.caseId === id || c._id === id);

    if (!caseItem) {
      const removed = (memoryStore.removedProfiles || []).find(
        (r: any) => r.caseId?.toLowerCase() === id.toLowerCase()
      );
      if (removed) {
        return res.json({
          success: true,
          case: {
            caseId: removed.caseId,
            name: '[Profile Removed]',
            status: 'Found',
            profileRemoved: true,
            removedAt: removed.removedAt,
            photos: []
          },
          matches: [],
          timeline: []
        });
      }
      return res.status(404).json({ success: false, message: 'Case not found.' });
    }

    if (!canUserAccessFullCase(caseItem, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Sensitive case records, phone numbers, home addresses, and photos are restricted to approved authorized users.'
      });
    }

    const relatedMatches = memoryStore.matches.filter(m => m.caseId === caseItem.caseId);
    const timelineEvents = memoryStore.timeline.filter(t => t.caseId === caseItem.caseId);
    const sightings = (memoryStore.sightings || []).filter(s => s.caseId === caseItem.caseId);

    return res.json({
      success: true,
      case: caseItem,
      matches: relatedMatches,
      timeline: timelineEvents,
      sightings
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCase = async (req: AuthRequest, res: Response) => {
  try {
    const {
      name, age, gender, height, weight, hairColor, eyeColor,
      distinguishingFeatures, lastSeenDate, lastSeenTime, lastSeenLocation,
      description, clothingDescription, priority, contactAuthority, contactNumber, photos,
      photoConsent, verificationStatus
    } = req.body;

    if (!name || !age || !gender || !lastSeenDate || !lastSeenLocation) {
      return res.status(400).json({
        success: false,
        message: 'Name, age, gender, last seen date, and location are required fields.'
      });
    }

    const hasPhotos = Array.isArray(photos) && photos.length > 0;
    if (hasPhotos && (!photoConsent || photoConsent.granted !== true)) {
      return res.status(400).json({
        success: false,
        message: 'Explicit photo upload and facial-matching consent (photoConsent.granted = true) is required when submitting photographs.'
      });
    }

    const nextIdNum = memoryStore.cases.length + (memoryStore.removedProfiles?.length || 0) + 1;
    const caseId = `MP-2026-${String(nextIdNum).padStart(4, '0')}`;

    const recordedConsent = hasPhotos
      ? {
          granted: true,
          consentedByRole: photoConsent.consentedByRole || 'Authorized Investigator / Legal Guardian',
          consentedAt: photoConsent.consentedAt || new Date().toISOString(),
          purpose: photoConsent.purpose || 'Missing-person facial feature search (human-reviewed leads only)',
          version: photoConsent.version || '2026.1'
        }
      : undefined;

    const initialVerification =
      isApprovedStaff(req.user) && verificationStatus === 'Verified'
        ? 'Verified'
        : 'Pending Verification';

    const resolvedCoords = resolveBackendCoordinates(
      lastSeenLocation,
      req.body.latitude,
      req.body.longitude
    );

    const newCase = {
      caseId,
      name,
      age: Number(age),
      gender,
      height: height || '5 ft 7 in',
      weight: weight || '60 kg',
      hairColor: hairColor || 'Black',
      eyeColor: eyeColor || 'Brown',
      distinguishingFeatures: distinguishingFeatures || 'None noted',
      lastSeenDate,
      lastSeenTime: lastSeenTime || '12:00',
      lastSeenLocation,
      latitude: resolvedCoords.latitude,
      longitude: resolvedCoords.longitude,
      description: description || 'Missing person case reported to ReturnHome portal.',
      clothingDescription: clothingDescription || 'Dark jacket and trousers',
      status: 'Active',
      priority: priority || 'High',
      verificationStatus: initialVerification,
      verifiedBy: initialVerification === 'Verified' ? req.user?.name : undefined,
      verifiedAt: initialVerification === 'Verified' ? new Date().toISOString() : undefined,
      photos: hasPhotos ? photos : [],
      photoConsent: recordedConsent,
      contactAuthority: contactAuthority || 'ReturnHome Investigation Bureau',
      contactNumber: contactNumber || '',
      createdBy: req.user?.name || 'Investigator Officer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    memoryStore.cases.unshift(newCase);

    memoryStore.timeline.unshift({
      id: `evt-${Date.now()}`,
      caseId,
      timestamp: new Date().toISOString(),
      user: req.user?.name || 'Investigator Officer',
      action: 'Case Registered',
      description: hasPhotos
        ? `New missing person profile registered for ${name} (${caseId}) with verified photo upload consent (${recordedConsent?.consentedByRole}). Report verification: ${initialVerification}.`
        : `New missing person profile registered for ${name} (${caseId}) without reference photos.`
    });

    memoryStore.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: req.user?.id || 'usr-admin-1',
      userName: req.user?.name || 'Inspector Vikram Singh',
      userRole: req.user?.role || 'Admin',
      action: 'CASE_CREATE',
      resource: 'Cases',
      resourceId: caseId,
      ipAddress: req.ip || '127.0.0.1',
      details: `Created missing person case ${caseId} for ${name}. Photo consent: ${hasPhotos ? 'GRANTED' : 'NO_PHOTOS'}.`,
      timestamp: new Date().toISOString()
    });

    return res.status(201).json({
      success: true,
      case: newCase,
      message: `Case ${caseId} registered successfully in ReturnHome.`
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCase = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const caseIndex = memoryStore.cases.findIndex(c => c.caseId === id || c._id === id);

    if (caseIndex === -1) {
      return res.status(404).json({ success: false, message: 'Case not found.' });
    }

    const currentCase = memoryStore.cases[caseIndex];
    const incomingHasPhotos = Array.isArray(req.body.photos) && req.body.photos.length > 0;
    const hasConsent = req.body.photoConsent?.granted === true || currentCase.photoConsent?.granted === true;
    if (incomingHasPhotos && !hasConsent) {
      return res.status(400).json({
        success: false,
        message: 'Explicit photo upload consent is required before saving reference photographs.'
      });
    }

    const nextLocation = req.body.lastSeenLocation ?? currentCase.lastSeenLocation;
    const coordUpdates =
      req.body.lastSeenLocation &&
      req.body.latitude === undefined &&
      req.body.longitude === undefined
        ? resolveBackendCoordinates(nextLocation)
        : {};

    const updatedCase = {
      ...currentCase,
      ...req.body,
      ...coordUpdates,
      updatedAt: new Date().toISOString()
    };

    memoryStore.cases[caseIndex] = updatedCase;

    if (req.body.status && req.body.status !== currentCase.status) {
      memoryStore.timeline.unshift({
        id: `evt-${Date.now()}`,
        caseId: currentCase.caseId,
        timestamp: new Date().toISOString(),
        user: req.user?.name || 'Investigator Officer',
        action: 'Case Status Changed',
        description: `Case status updated from '${currentCase.status}' to '${req.body.status}'.`
      });
    }

    memoryStore.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: req.user?.id || 'usr-admin-1',
      userName: req.user?.name || 'Inspector Vikram Singh',
      userRole: req.user?.role || 'Admin',
      action: 'CASE_UPDATE',
      resource: 'Cases',
      resourceId: currentCase.caseId,
      ipAddress: req.ip || '127.0.0.1',
      details: `Updated details for case ${currentCase.caseId}.`,
      timestamp: new Date().toISOString()
    });

    return res.json({
      success: true,
      case: updatedCase,
      message: 'Case updated successfully.'
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyCaseReport = async (req: AuthRequest, res: Response) => {
  try {
    if (!isApprovedStaff(req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Only approved investigators or administrators can verify missing-person reports.'
      });
    }

    const { id } = req.params;
    const { verificationStatus, notes } = req.body;
    if (!['Verified', 'Rejected', 'Pending Verification'].includes(verificationStatus)) {
      return res.status(400).json({
        success: false,
        message: 'verificationStatus must be Verified, Rejected, or Pending Verification.'
      });
    }

    const caseItem = memoryStore.cases.find(
      (c) => c.caseId.toLowerCase() === id.toLowerCase() || c._id === id
    );
    if (!caseItem) {
      return res.status(404).json({ success: false, message: 'Case not found.' });
    }

    caseItem.verificationStatus = verificationStatus;
    caseItem.verifiedBy = req.user?.name || 'Approved Reviewer';
    caseItem.verifiedAt = new Date().toISOString();
    caseItem.verificationNotes = typeof notes === 'string' ? notes.trim() : '';
    caseItem.updatedAt = new Date().toISOString();

    memoryStore.timeline.unshift({
      id: `evt-${Date.now()}`,
      caseId: caseItem.caseId,
      timestamp: new Date().toISOString(),
      user: caseItem.verifiedBy,
      action: `Report ${verificationStatus}`,
      description: `Missing-person report verification marked '${verificationStatus}'.${caseItem.verificationNotes ? ` Notes: ${caseItem.verificationNotes}` : ''}`
    });

    memoryStore.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: req.user?.id || 'usr-admin-1',
      userName: caseItem.verifiedBy,
      userRole: req.user?.role || 'Investigator',
      action: 'CASE_VERIFY_REPORT',
      resource: 'Cases',
      resourceId: caseItem.caseId,
      ipAddress: req.ip || '127.0.0.1',
      details: `Marked case ${caseItem.caseId} verificationStatus=${verificationStatus}.`,
      timestamp: new Date().toISOString()
    });

    return res.json({
      success: true,
      case: caseItem,
      message: `Report ${caseItem.caseId} marked as ${verificationStatus}.`
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markFoundAndRemoveProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!isApprovedStaff(req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Only approved investigators or administrators can mark a person found and remove the profile.'
      });
    }

    const { id } = req.params;
    const idx = memoryStore.cases.findIndex(
      (c) => c.caseId.toLowerCase() === id.toLowerCase() || c._id === id
    );
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Case not found.' });
    }

    const target = memoryStore.cases[idx];
    const removedAt = new Date().toISOString();
    const removedBy = req.user?.name || 'Approved Coordinator';

    // Remove profile from active directory and purge associated matches, sightings, and permissions
    memoryStore.cases.splice(idx, 1);
    memoryStore.matches = memoryStore.matches.filter(
      (m) => m.caseId?.toLowerCase() !== target.caseId.toLowerCase()
    );
    memoryStore.sightings = (memoryStore.sightings || []).filter(
      (s: any) => s.caseId?.toLowerCase() !== target.caseId.toLowerCase()
    );
    memoryStore.permissions = (memoryStore.permissions || []).filter(
      (p: any) => p.caseId?.toLowerCase() !== target.caseId.toLowerCase()
    );

    // Scrub linked public report if present so status lookup reflects closure with zero PII
    (memoryStore.publicReports || []).forEach((pr: any) => {
      if (pr.linkedCaseId?.toLowerCase() === target.caseId.toLowerCase()) {
        pr.reportStatus = 'Found — Profile Removed';
        pr.profileRemoved = true;
        pr.contactPhone = undefined;
        pr.homeAddress = undefined;
        pr.photos = [];
        pr.lastUpdated = removedAt;
      }
    });

    memoryStore.removedProfiles.unshift({
      caseId: target.caseId,
      status: 'Found',
      profileRemoved: true,
      removedAt,
      removedBy
    });

    memoryStore.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: req.user?.id || 'usr-admin-1',
      userName: removedBy,
      userRole: req.user?.role || 'Admin',
      action: 'CASE_FOUND_PROFILE_REMOVED',
      resource: 'Cases',
      resourceId: target.caseId,
      ipAddress: req.ip || '127.0.0.1',
      details: `Marked ${target.caseId} as Found and permanently removed profile, photos, phone numbers, addresses, and match leads.`,
      timestamp: removedAt
    });

    return res.json({
      success: true,
      caseId: target.caseId,
      status: 'Found',
      profileRemoved: true,
      removedAt,
      message: `Person marked Found and profile ${target.caseId} (photos, contact details, addresses, and match leads) permanently removed.`
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const submitPublicReport = async (req: Request, res: Response) => {
  try {
    const {
      personName,
      age,
      lastLocation,
      contactName,
      contactPhone,
      photos,
      photoConsent
    } = req.body;

    if (!personName || !age || !lastLocation || !contactName || !contactPhone) {
      return res.status(400).json({
        success: false,
        message: 'Name, age, general last-seen area, reporter name, and confidential contact phone are required.'
      });
    }

    const hasPhotos = Array.isArray(photos) && photos.length > 0;
    if (hasPhotos && (!photoConsent || photoConsent.granted !== true)) {
      return res.status(400).json({
        success: false,
        message: 'Explicit photo upload consent is required when attaching reference photographs.'
      });
    }

    const trackingCode = `PUB-REF-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    const record = {
      trackingCode,
      personName,
      age: Number(age),
      lastLocation,
      contactName,
      contactPhone,
      photos: hasPhotos ? photos : [],
      photoConsent: hasPhotos ? photoConsent : undefined,
      verificationStatus: 'Pending Verification',
      reportStatus: 'RECEIVED — PENDING HUMAN VERIFICATION',
      profileRemoved: false,
      createdAt: now,
      lastUpdated: now
    };

    memoryStore.publicReports.unshift(record);

    memoryStore.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: 'public-portal',
      userName: 'Public Reporter Intake',
      userRole: 'Public',
      action: 'PUBLIC_REPORT_SUBMIT',
      resource: 'PublicReports',
      resourceId: trackingCode,
      ipAddress: req.ip || '127.0.0.1',
      details: `Received public missing report ${trackingCode} (Pending Human Verification; contact details restricted).`,
      timestamp: now
    });

    // Return ONLY tracking code and verification status — never echo phone/address publicly
    return res.status(201).json({
      success: true,
      trackingCode,
      verificationStatus: 'Pending Verification',
      reportStatus: record.reportStatus,
      message: 'Report received confidentially and queued for verification by approved personnel. Contact phones and addresses are never shown publicly.'
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const trackPublicReportStatus = async (req: Request, res: Response) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ success: false, message: 'Tracking reference code is required.' });
    }

    const removed = (memoryStore.removedProfiles || []).find(
      (r: any) => r.caseId?.toUpperCase() === code
    );
    if (removed) {
      return res.json({
        success: true,
        report: {
          code,
          status: 'Person Found — Profile Removed',
          verificationStatus: 'Verified',
          profileRemoved: true,
          lastUpdated: removed.removedAt,
          privacyNotice: 'Personal details, photos, phone numbers, and locations have been removed.'
        }
      });
    }

    const pub = (memoryStore.publicReports || []).find(
      (r: any) => r.trackingCode?.toUpperCase() === code
    );
    if (pub) {
      return res.json({
        success: true,
        report: {
          code: pub.trackingCode,
          status: pub.reportStatus,
          verificationStatus: pub.verificationStatus,
          profileRemoved: Boolean(pub.profileRemoved),
          lastUpdated: pub.lastUpdated,
          privacyNotice: 'For safety, phone numbers, home addresses, and exact locations are never shown on public status lookups.'
        }
      });
    }

    return res.status(404).json({
      success: false,
      message: 'No public report matching that reference code was found.'
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCase = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const caseIndex = memoryStore.cases.findIndex(c => c.caseId.toLowerCase() === id.toLowerCase() || c._id === id);

    if (caseIndex !== -1) {
      const deletedCase = memoryStore.cases[caseIndex];
      memoryStore.cases.splice(caseIndex, 1);
      memoryStore.matches = memoryStore.matches.filter(
        (m) => m.caseId?.toLowerCase() !== deletedCase.caseId.toLowerCase()
      );
      memoryStore.sightings = (memoryStore.sightings || []).filter(
        (s: any) => s.caseId?.toLowerCase() !== deletedCase.caseId.toLowerCase()
      );
      memoryStore.permissions = (memoryStore.permissions || []).filter(
        (p: any) => p.caseId?.toLowerCase() !== deletedCase.caseId.toLowerCase()
      );

      memoryStore.auditLogs.unshift({
        id: `log-${Date.now()}`,
        userId: req.user?.id || 'usr-admin-1',
        userName: req.user?.name || 'Inspector Vikram Singh',
        userRole: req.user?.role || 'Admin',
        action: 'CASE_DELETE',
        resource: 'Cases',
        resourceId: deletedCase.caseId,
        ipAddress: req.ip || '127.0.0.1',
        details: `Deleted missing person case ${deletedCase.caseId} (${deletedCase.name}).`,
        timestamp: new Date().toISOString()
      });
    }

    return res.json({
      success: true,
      message: `Case ${id} removed successfully.`
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
