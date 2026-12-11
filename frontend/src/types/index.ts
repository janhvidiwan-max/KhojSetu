export type UserRole = 'Admin' | 'Investigator' | 'Analyst' | 'Viewer' | 'Public';
export type ApprovalStatus = 'Approved' | 'Pending' | 'Revoked';
export type VerificationStatus = 'Pending Verification' | 'Verified' | 'Rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  phone?: string;
  status: 'Active' | 'Inactive' | 'Pending Approval';
  approvalStatus?: ApprovalStatus;
  createdAt: string;
}

export type CaseStatus = 'Active' | 'Under Investigation' | 'Potential Match' | 'Found' | 'Closed';
export type CasePriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface PhotoConsent {
  granted: boolean;
  consentedByRole: string;
  consentedAt: string;
  purpose: string;
  version: string;
}

export interface MissingPersonCase {
  caseId: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  height: string;
  weight: string;
  hairColor: string;
  eyeColor: string;
  distinguishingFeatures: string;
  lastSeenDate: string;
  lastSeenTime: string;
  lastSeenLocation: string;
  homeAddress?: string;
  latitude?: number;
  longitude?: number;
  description: string;
  clothingDescription: string;
  status: CaseStatus;
  priority: CasePriority;
  verificationStatus?: VerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  verificationNotes?: string;
  profileRemoved?: boolean;
  removedAt?: string;
  removedBy?: string;
  restrictedAccess?: boolean;
  photos: string[];
  photoConsent?: PhotoConsent;
  contactAuthority: string;
  contactNumber?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  assignedInvestigators?: string[]; // Array of emails authorized to investigate
  reporterEmail?: string; // Email of public citizen reporter
}

export interface SightingReport {
  sightingId: string;
  caseId: string;
  reportedArea: string;
  observedAt: string;
  description: string;
  submittedBy: string;
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  verificationNotes?: string;
  createdAt: string;
}

export interface CasePermission {
  permissionId: string;
  caseId: string;
  userId: string;
  userEmail: string;
  userName: string;
  grantedBy: string;
  status: 'Approved' | 'Pending' | 'Denied';
  grantedAt: string;
}

export type MatchStatus = 'Pending Review' | 'Accepted Lead' | 'Rejected' | 'Escalated' | 'Verified';
export type ConfidenceTier = 'HIGH' | 'MEDIUM' | 'LOW';

export interface CandidateMatch {
  matchId: string;
  caseId: string;
  missingPersonName: string;
  missingPersonPhoto: string;
  detectedFrameUrl: string;
  cameraId: string;
  cameraName: string;
  location: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  similarityScore: number;
  confidenceTier: ConfidenceTier;
  trackingId: string;
  status: MatchStatus;
  resultType?: 'INVESTIGATION_LEAD';
  isIdentification?: boolean;
  requiresHumanReview?: boolean;
  humanAcknowledged?: boolean;
  advisory?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
  createdAt: string;
}

export interface CameraFeed {
  cameraId: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  status: 'Online' | 'Offline' | 'Maintenance';
  resolution: string;
  fps: number;
}

export interface TimelineEvent {
  id: string;
  caseId: string;
  timestamp: string;
  user: string;
  action: string;
  description: string;
}

export interface AuditLogItem {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  resource: string;
  resourceId?: string;
  ipAddress: string;
  details: string;
  timestamp: string;
}

export interface DashboardStats {
  totalCases: number;
  activeCases: number;
  potentialMatches: number;
  verifiedMatches: number;
  resolvedCases: number;
}
