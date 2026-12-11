// ReturnHome Embedded Memory Store & Demo Data Generator

export interface SeedData {
  users: any[];
  cases: any[];
  cameras: any[];
  matches: any[];
  timeline: any[];
  auditLogs: any[];
  reports: any[];
  publicReports: any[];
  sightings: any[];
  permissions: any[];
  removedProfiles: any[];
}

export const initialMemoryStore: SeedData = {
  users: [
    {
      id: 'usr-admin-1',
      name: 'Inspector Vikram Singh',
      email: 'vikram.singh@returnhome.gov.in',
      role: 'Admin',
      organization: 'Special Missing Persons Unit, Delhi Police',
      status: 'Active',
      approvalStatus: 'Approved',
      createdAt: '2026-01-15T09:00:00.000Z'
    },
    {
      id: 'usr-admin-demo',
      name: 'Lead Administrator',
      email: 'admin@returnhome.gov.in',
      role: 'Admin',
      organization: 'ReturnHome Command Center',
      status: 'Active',
      approvalStatus: 'Approved',
      createdAt: '2026-01-20T09:00:00.000Z'
    },
    {
      id: 'usr-investigator-1',
      name: 'Officer Ananya Sen',
      email: 'ananya.sen@returnhome.gov.in',
      role: 'Investigator',
      organization: 'Crime Branch Investigation Division',
      status: 'Active',
      approvalStatus: 'Approved',
      createdAt: '2026-02-01T10:30:00.000Z'
    },
    {
      id: 'usr-investigator-demo',
      name: 'Field Investigator',
      email: 'investigator@returnhome.gov.in',
      role: 'Investigator',
      organization: 'ReturnHome Field Unit',
      status: 'Active',
      approvalStatus: 'Approved',
      createdAt: '2026-02-15T10:30:00.000Z'
    },
    {
      id: 'usr-analyst-1',
      name: 'Dr. Rajesh Rao',
      email: 'rajesh.rao@returnhome.gov.in',
      role: 'Analyst',
      organization: 'Forensic Video & AI Analysis Lab',
      status: 'Active',
      approvalStatus: 'Approved',
      createdAt: '2026-03-10T14:15:00.000Z'
    },
    {
      id: 'usr-viewer-1',
      name: 'Sunita Sharma (NGO Liaison)',
      email: 'sunita.sharma@childrescue.org',
      role: 'Viewer',
      organization: 'Child Rescue Alliance NGO',
      status: 'Active',
      approvalStatus: 'Pending',
      createdAt: '2026-04-05T11:00:00.000Z'
    }
  ],
  cases: [
    {
      caseId: 'MP-2026-0001',
      name: 'Aarav Sharma',
      age: 12,
      gender: 'Male',
      height: '4 ft 7 in',
      weight: '38 kg',
      hairColor: 'Black short hair',
      eyeColor: 'Dark Brown',
      distinguishingFeatures: 'Small scar above left eyebrow, wearing silver bracelet',
      lastSeenDate: '2026-09-05',
      lastSeenTime: '14:30',
      lastSeenLocation: 'New Delhi Railway Station - Platform 4',
      latitude: 28.6431,
      longitude: 77.2197,
      description: 'Aarav went missing while waiting at the station concourse. He was traveling with his uncle.',
      clothingDescription: 'Red hooded jacket, dark blue denim jeans, white canvas shoes',
      status: 'Potential Match',
      priority: 'Critical',
      photos: [
        'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=600&q=80'
      ],
      photoConsent: {
        granted: true,
        consentedByRole: 'Legal Guardian / Next of Kin',
        consentedAt: '2026-09-05T15:45:00.000Z',
        purpose: 'Missing-person facial feature search (human-reviewed leads only)',
        version: '2026.1'
      },
      contactAuthority: 'New Delhi Railway Police Station',
      contactNumber: '+91-11-23340001',
      createdBy: 'Officer Ananya Sen',
      createdAt: '2026-09-05T15:45:00.000Z',
      updatedAt: '2026-09-07T14:35:00.000Z'
    },
    {
      caseId: 'MP-2026-0002',
      name: 'Priya Verma',
      age: 24,
      gender: 'Female',
      height: '5 ft 4 in',
      weight: '52 kg',
      hairColor: 'Long dark brown hair',
      eyeColor: 'Brown',
      distinguishingFeatures: 'Black framed spectacles, tattoo of a leaf on right wrist',
      lastSeenDate: '2026-09-06',
      lastSeenTime: '19:15',
      lastSeenLocation: 'Kashmere Gate ISBT Bus Terminal',
      latitude: 28.6675,
      longitude: 77.2291,
      description: 'Priya boarded an inter-state bus from Terminal 2. Phone switched off shortly after.',
      clothingDescription: 'Yellow ethnic kurta, black leggings, beige shoulder handbag',
      status: 'Under Investigation',
      priority: 'High',
      photos: [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'
      ],
      photoConsent: {
        granted: true,
        consentedByRole: 'Legal Guardian / Next of Kin',
        consentedAt: '2026-09-06T20:10:00.000Z',
        purpose: 'Missing-person facial feature search (human-reviewed leads only)',
        version: '2026.1'
      },
      contactAuthority: 'Kashmere Gate Police Headquarters',
      contactNumber: '+91-11-23860002',
      createdBy: 'Inspector Vikram Singh',
      createdAt: '2026-09-06T20:10:00.000Z',
      updatedAt: '2026-09-07T10:20:00.000Z'
    },
    {
      caseId: 'MP-2026-0003',
      name: 'Rajesh Kumar',
      age: 68,
      gender: 'Male',
      height: '5 ft 7 in',
      weight: '65 kg',
      hairColor: 'Grey / Bald top',
      eyeColor: 'Dark Brown',
      distinguishingFeatures: 'Wears silver-framed reading glasses, mild Alzheimer’s',
      lastSeenDate: '2026-09-04',
      lastSeenTime: '11:00',
      lastSeenLocation: 'Chandni Chowk Market Entrance, Old Delhi',
      latitude: 28.6506,
      longitude: 77.2303,
      description: 'Elderly citizen with mild memory disorientation. Wandered away from family shop.',
      clothingDescription: 'White linen shirt, grey trousers, brown leather slippers',
      status: 'Potential Match',
      priority: 'Critical',
      photos: [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80'
      ],
      photoConsent: {
        granted: true,
        consentedByRole: 'Legal Guardian / Next of Kin',
        consentedAt: '2026-09-04T12:00:00.000Z',
        purpose: 'Missing-person facial feature search (human-reviewed leads only)',
        version: '2026.1'
      },
      contactAuthority: 'Kotwali Police Station',
      contactNumber: '+91-11-23275555',
      createdBy: 'Inspector Vikram Singh',
      createdAt: '2026-09-04T12:00:00Z',
      updatedAt: '2026-09-07T12:30:00Z'
    },
    {
      caseId: 'MP-2026-0004',
      name: 'Ananya Roy',
      age: 16,
      gender: 'Female',
      height: '5 ft 2 in',
      weight: '45 kg',
      hairColor: 'Shoulder length brown hair',
      eyeColor: 'Hazel',
      distinguishingFeatures: 'Silver wristwatch on left hand',
      lastSeenDate: '2026-09-03',
      lastSeenTime: '08:45',
      lastSeenLocation: 'Rajiv Chowk Metro Station - Gate 2 Exit',
      latitude: 28.6328,
      longitude: 77.2197,
      description: 'En route to morning tuition class, did not arrive at center.',
      clothingDescription: 'Navy blue school uniform, white sneakers, black backpack',
      status: 'Active',
      priority: 'Medium',
      photos: [
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80'
      ],
      photoConsent: {
        granted: true,
        consentedByRole: 'Legal Guardian / Next of Kin',
        consentedAt: '2026-09-03T10:00:00.000Z',
        purpose: 'Missing-person facial feature search (human-reviewed leads only)',
        version: '2026.1'
      },
      contactAuthority: 'Metro Rail Police Unit',
      contactNumber: '+91-11-23415555',
      createdBy: 'Officer Rajiv Menon',
      createdAt: '2026-09-03T10:00:00Z',
      updatedAt: '2026-09-06T16:20:00Z'
    }
  ],
  cameras: [
    {
      cameraId: 'CAM-01',
      name: 'Railway Station Gate 3 Feed',
      location: 'New Delhi Railway Station - Main Entrance',
      latitude: 28.6431,
      longitude: 77.2197,
      status: 'Online',
      resolution: '4K Ultra HD',
      fps: 30
    },
    {
      cameraId: 'CAM-02',
      name: 'ISBT Concourse North',
      location: 'Kashmere Gate Interstate Terminal',
      latitude: 28.6675,
      longitude: 77.2291,
      status: 'Online',
      resolution: '1080p Full HD',
      fps: 30
    },
    {
      cameraId: 'CAM-03',
      name: 'Connaught Place Outer Ring',
      location: 'CP Block B Roundabout',
      latitude: 28.6328,
      longitude: 77.2195,
      status: 'Online',
      resolution: '1080p Full HD',
      fps: 25
    },
    {
      cameraId: 'CAM-04',
      name: 'Metro Station Exit Gate 2',
      location: 'Rajiv Chowk Interchange',
      latitude: 28.6329,
      longitude: 77.2194,
      status: 'Online',
      resolution: '4K Ultra HD',
      fps: 60
    }
  ],
  matches: [
    {
      matchId: 'MATCH-2026-001',
      caseId: 'MP-2026-0001',
      missingPersonName: 'Aarav Sharma',
      missingPersonPhoto: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80',
      detectedFrameUrl: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=600&q=80',
      cameraId: 'CAM-01',
      cameraName: 'Railway Station Gate 3 Feed',
      location: 'New Delhi Railway Station - Gate 3 Concourse',
      latitude: 28.6431,
      longitude: 77.2197,
      timestamp: '2026-09-07T14:32:10',
      similarityScore: 0.91,
      confidenceTier: 'HIGH',
      trackingId: 'TRACK-00021',
      status: 'Pending Review',
      resultType: 'INVESTIGATION_LEAD',
      isIdentification: false,
      requiresHumanReview: true,
      humanAcknowledged: false,
      notes: 'High face similarity detected in camera frame cluster TRACK-00021. Pending human inspection.',
      createdAt: '2026-09-07T14:32:10.000Z'
    },
    {
      matchId: 'MATCH-2026-002',
      caseId: 'MP-2026-0002',
      missingPersonName: 'Priya Verma',
      missingPersonPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      detectedFrameUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
      cameraId: 'CAM-02',
      cameraName: 'ISBT Concourse North',
      location: 'Kashmere Gate Terminal 2',
      latitude: 28.6675,
      longitude: 77.2291,
      timestamp: '2026-09-07T15:10:45',
      similarityScore: 0.84,
      confidenceTier: 'MEDIUM',
      trackingId: 'TRACK-00045',
      status: 'Pending Review',
      resultType: 'INVESTIGATION_LEAD',
      isIdentification: false,
      requiresHumanReview: true,
      humanAcknowledged: false,
      notes: 'Subject spotted near ticketing queue. Candidate lead requires human verification.',
      createdAt: '2026-09-07T15:10:45.000Z'
    },
    {
      matchId: 'MATCH-2026-003',
      caseId: 'MP-2026-0001',
      missingPersonName: 'Aarav Sharma',
      missingPersonPhoto: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80',
      detectedFrameUrl: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80',
      cameraId: 'CAM-04',
      cameraName: 'Metro Station Exit Gate 2',
      location: 'Rajiv Chowk Metro Gate 2',
      latitude: 28.6329,
      longitude: 77.2194,
      timestamp: '2026-09-07T16:05:00',
      similarityScore: 0.87,
      confidenceTier: 'HIGH',
      trackingId: 'TRACK-00088',
      status: 'Accepted Lead',
      resultType: 'INVESTIGATION_LEAD',
      isIdentification: false,
      requiresHumanReview: true,
      humanAcknowledged: true,
      reviewedBy: 'Inspector Vikram Singh',
      reviewedAt: '2026-09-07T16:20:00',
      notes: 'Investigator visually compared frames and accepted as field lead matching clothing description.',
      createdAt: '2026-09-07T16:05:00.000Z'
    }
  ],
  timeline: [
    {
      id: 'evt-1',
      caseId: 'MP-2026-0001',
      timestamp: '2026-09-05T15:45:00.000Z',
      user: 'Officer Ananya Sen',
      action: 'Case Registered',
      description: 'Missing person case MP-2026-0001 created for Aarav Sharma.'
    },
    {
      id: 'evt-2',
      caseId: 'MP-2026-0001',
      timestamp: '2026-09-05T16:00:00.000Z',
      user: 'Officer Ananya Sen',
      action: 'Reference Photos Uploaded',
      description: 'Uploaded 2 high-quality reference face photographs for embedding extraction.'
    },
    {
      id: 'evt-3',
      caseId: 'MP-2026-0001',
      timestamp: '2026-09-07T14:00:00.000Z',
      user: 'Dr. Rajesh Rao',
      action: 'CCTV Evidence Uploaded',
      description: 'Ingested 45-minute CCTV video stream from CAM-01 (Railway Station).'
    },
    {
      id: 'evt-4',
      caseId: 'MP-2026-0001',
      timestamp: '2026-09-07T14:32:00.000Z',
      user: 'ReturnHome AI Service',
      action: 'AI Analysis Completed',
      description: 'Extracted 7,240 frames and detected 381 faces. Formed 18 deduplicated tracks.'
    },
    {
      id: 'evt-5',
      caseId: 'MP-2026-0001',
      timestamp: '2026-09-07T14:32:10.000Z',
      user: 'ReturnHome AI Engine',
      action: 'Potential Match Detected',
      description: 'Generated Candidate Match MATCH-2026-001 with 91% similarity score on CAM-01.'
    },
    {
      id: 'evt-6',
      caseId: 'MP-2026-0001',
      timestamp: '2026-09-07T16:20:00.000Z',
      user: 'Inspector Vikram Singh',
      action: 'Investigator Reviewed Match',
      description: 'Human verification complete. Match MATCH-2026-003 marked as Accepted Lead.'
    }
  ],
  auditLogs: [
    {
      id: 'log-1',
      userId: 'usr-admin-1',
      userName: 'Inspector Vikram Singh',
      userRole: 'Admin',
      action: 'USER_LOGIN',
      resource: 'Auth',
      ipAddress: '192.168.1.45',
      details: 'User logged in successfully via JWT.',
      timestamp: '2026-09-07T14:00:00.000Z'
    },
    {
      id: 'log-2',
      userId: 'usr-investigator-1',
      userName: 'Officer Ananya Sen',
      userRole: 'Investigator',
      action: 'CASE_CREATE',
      resource: 'Cases',
      resourceId: 'MP-2026-0001',
      ipAddress: '192.168.1.50',
      details: 'Registered missing person case MP-2026-0001 (Aarav Sharma).',
      timestamp: '2026-09-05T15:45:00.000Z'
    },
    {
      id: 'log-3',
      userId: 'usr-admin-1',
      userName: 'Inspector Vikram Singh',
      userRole: 'Admin',
      action: 'MATCH_VERIFY',
      resource: 'Matches',
      resourceId: 'MATCH-2026-003',
      ipAddress: '192.168.1.45',
      details: 'Human reviewer confirmed candidate match MATCH-2026-003 (Similarity: 87%). Rationale recorded.',
      timestamp: '2026-09-07T16:20:00.000Z'
    }
  ],
  reports: [],
  publicReports: [],
  sightings: [
    {
      sightingId: 'SIGHT-2026-001',
      caseId: 'MP-2026-0001',
      reportedArea: 'Delhi NCR Transport Corridor',
      observedAt: '2026-09-07T14:40:00Z',
      description: 'Reported spotting a minor matching red jacket description near exit concourse.',
      submittedBy: 'Public Tip Line',
      verificationStatus: 'Pending Verification',
      createdAt: '2026-09-07T14:45:00Z'
    }
  ],
  permissions: [
    {
      permissionId: 'perm-101',
      caseId: 'MP-2026-0001',
      userId: 'usr-investigator-demo',
      userEmail: 'investigator@returnhome.gov.in',
      userName: 'Field Investigator',
      grantedBy: 'Inspector Vikram Singh (Admin)',
      status: 'Approved',
      grantedAt: '2026-09-06T16:00:00Z'
    }
  ],
  removedProfiles: []
};

// Global in-memory cache
export const memoryStore = { ...initialMemoryStore };
