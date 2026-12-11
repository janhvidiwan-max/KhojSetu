import { memoryStore } from '../store/memoryStore';

export interface RequestUser {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  organization?: string;
  approvalStatus?: string;
  status?: string;
}

const APPROVED_STAFF_ROLES = new Set(['Admin', 'Investigator', 'Analyst']);

/**
 * Checks whether a user belongs to an approved staff role and has not been revoked/left pending.
 */
export function isApprovedStaff(user?: RequestUser | null): boolean {
  if (!user || !user.role || !APPROVED_STAFF_ROLES.has(user.role)) {
    return false;
  }
  if (user.approvalStatus === 'Pending' || user.approvalStatus === 'Revoked') {
    return false;
  }
  if (user.status && user.status !== 'Active') {
    return false;
  }
  return true;
}

/**
 * Strips phone numbers, house/flat/street numbers, coordinates, and live pinpoint suffixes
 * so public pages, link previews, and status trackers never disclose home addresses, phones, or live locations.
 */
export function sanitizePublicLocation(rawLocation: unknown): string {
  if (typeof rawLocation !== 'string' || !rawLocation.trim()) {
    return 'General region (exact address & live location restricted)';
  }

  let cleaned = rawLocation
    // Strip phone-like sequences
    .replace(/\+?\d[\d\s\-()]{6,}\d/g, '[redacted]')
    // Strip GPS coordinate pairs
    .replace(/-?\d{1,3}\.\d+\s*°?\s*[NSns]?,?\s*-?\d{1,3}\.\d+\s*°?\s*[EWew]?/g, '')
    // Strip specific building/house/flat/street/gate/platform qualifiers
    .replace(
      /\b(house|flat|apt|apartment|floor|room|plot|door|street|st\.|lane|gali|sector|block|gate|platform|pin|pincode)\s*[#:\-]?\s*[a-z0-9\-]+/gi,
      ''
    )
    // Strip numeric prefixes / postcodes
    .replace(/\b\d{4,6}\b/g, '')
    .replace(/\s*[-–,]+\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // If the string had multiple comma/hyphen segments, keep only a coarse segment
  const parts = cleaned
    .split(/[-–,]/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    cleaned = parts[parts.length - 1];
  }

  if (!cleaned || cleaned.length < 3 || cleaned === '[redacted]') {
    return 'General region (exact address & live location restricted)';
  }

  return `${cleaned} (General Area — exact address & live location hidden)`;
}

/**
 * Redacts phone numbers, home addresses, and coordinates unless the requester is an approved & authorized user.
 */
export function canUserAccessFullCase(caseItem: any, user?: RequestUser | null): boolean {
  if (!isApprovedStaff(user)) return false;
  if (user?.role === 'Admin') return true;

  const userName = (user?.name || '').toLowerCase();
  const userEmail = (user?.email || '').toLowerCase();
  const createdBy = (caseItem.createdBy || '').toLowerCase();

  if (userName && createdBy && (createdBy.includes(userName) || userName.includes(createdBy))) {
    return true;
  }

  if (
    Array.isArray(caseItem.assignedInvestigators) &&
    userEmail &&
    caseItem.assignedInvestigators.some((e: string) => e.toLowerCase() === userEmail)
  ) {
    return true;
  }

  const perms = memoryStore.permissions || [];
  return perms.some(
    (p: any) =>
      p.caseId?.toLowerCase() === caseItem.caseId?.toLowerCase() &&
      p.userEmail?.toLowerCase() === userEmail &&
      p.status === 'Approved'
  );
}

/**
 * Returns either a full authorized record (for Admin / approved assigned staff) or a privacy-redacted summary.
 * Never exposes phone numbers, home addresses, or coordinates to unauthorized or unapproved callers.
 */
export function redactCaseForCaller(caseItem: any, user?: RequestUser | null) {
  if (caseItem.profileRemoved) {
    return {
      caseId: caseItem.caseId,
      name: '[Profile Removed]',
      status: 'Found',
      profileRemoved: true,
      removedAt: caseItem.removedAt,
      verificationStatus: caseItem.verificationStatus || 'Verified',
      lastSeenDate: caseItem.lastSeenDate,
      lastSeenLocation: '[Removed after person found]',
      photos: []
    };
  }

  if (canUserAccessFullCase(caseItem, user)) {
    return caseItem;
  }

  return {
    caseId: caseItem.caseId,
    name: caseItem.name,
    age: caseItem.age,
    gender: caseItem.gender,
    status: caseItem.status,
    priority: caseItem.priority,
    verificationStatus: caseItem.verificationStatus || 'Pending Verification',
    lastSeenDate: caseItem.lastSeenDate,
    lastSeenLocation: sanitizePublicLocation(caseItem.lastSeenLocation),
    contactAuthority: caseItem.contactAuthority,
    // Strip sensitive PII, phone numbers, home addresses, and live/exact coordinates
    contactNumber: undefined,
    homeAddress: undefined,
    latitude: undefined,
    longitude: undefined,
    photos: [],
    createdBy: caseItem.createdBy,
    createdAt: caseItem.createdAt,
    updatedAt: caseItem.updatedAt,
    restrictedAccess: true
  };
}
