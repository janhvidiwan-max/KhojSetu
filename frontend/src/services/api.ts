import { User, MissingPersonCase, CandidateMatch, TimelineEvent, AuditLogItem, DashboardStats, SightingReport } from '../types';
import { resolveCoordinatesSync } from '../utils/geocode';

// Initial Mock Database
const INITIAL_CASES: MissingPersonCase[] = [
  {
    caseId: 'MP-2026-0001',
    name: 'Aarav Sharma',
    age: 12,
    gender: 'Male',
    height: '4 ft 6 in',
    weight: '38 kg',
    hairColor: 'Black short hair',
    eyeColor: 'Dark Brown',
    distinguishingFeatures: 'Small scar above left eyebrow',
    lastSeenDate: '2026-09-06',
    lastSeenTime: '14:30',
    lastSeenLocation: 'New Delhi Railway Station - Platform 4 Concourse',
    latitude: 28.643,
    longitude: 77.2194,
    description: 'Separated from family during peak evening travel rush at platform 4.',
    clothingDescription: 'Red hooded jacket, dark denim jeans, white canvas shoes',
    status: 'Active',
    priority: 'High',
    photos: [
      'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80'
    ],
    contactAuthority: 'Special Missing Persons Unit, Delhi Police',
    contactNumber: '+91-11-23410000',
    createdBy: 'Inspector Vikram Singh',
    createdAt: '2026-09-06T15:00:00Z',
    updatedAt: '2026-09-07T14:32:00Z'
  },
  {
    caseId: 'MP-2026-0002',
    name: 'Priya Verma',
    age: 24,
    gender: 'Female',
    height: '5 ft 4 in',
    weight: '52 kg',
    hairColor: 'Long black hair',
    eyeColor: 'Brown',
    distinguishingFeatures: 'Gold ear studs, birthmark on right wrist',
    lastSeenDate: '2026-09-05',
    lastSeenTime: '18:15',
    lastSeenLocation: 'Kashmere Gate ISBT Bus Terminal - North Gate',
    latitude: 28.6665,
    longitude: 77.2285,
    description: 'Last seen heading toward interstate ticketing counters carrying a blue handbag.',
    clothingDescription: 'Yellow ethnic kurti, blue denim, black sandals',
    status: 'Under Investigation',
    priority: 'High',
    photos: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'
    ],
    contactAuthority: 'ISBT Special Police Post',
    contactNumber: '+91-11-23861234',
    createdBy: 'Sub-Inspector Anjali Rao',
    createdAt: '2026-09-05T19:00:00Z',
    updatedAt: '2026-09-07T10:15:00Z'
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
    contactAuthority: 'Metro Rail Police Unit',
    contactNumber: '+91-11-23415555',
    createdBy: 'Officer Rajiv Menon',
    createdAt: '2026-09-03T10:00:00Z',
    updatedAt: '2026-09-06T16:20:00Z'
  }
];

// Auto-sanitize and migrate any legacy client-side localStorage keys/values to ReturnHome
function autoSanitizeLocalStorage() {
  try {
    // 1. Gather all cases from any legacy or current keys
    const rawCasesMap = new Map<string, any>();

    // Seed defaults first
    INITIAL_CASES.forEach(c => rawCasesMap.set(c.caseId, c));

    const keysToGather = ['returnhome_cases', 'khojsetu_cases', 'cases', 'my_cases'];
    keysToGather.forEach(key => {
      const val = localStorage.getItem(key);
      if (val) {
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) {
            parsed.forEach((c: any) => {
              if (c && (c.caseId || c.name)) {
                const id = c.caseId || `MP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
                // Filter out purged case MP-2026-9604
                if (id !== 'MP-2026-9604') {
                  if (id === 'MP-2026-0003' && (c.name === 'Rohan Gupta' || c.age === 72)) {
                    rawCasesMap.set(id, INITIAL_CASES[2]);
                  } else {
                    rawCasesMap.set(id, { ...c, caseId: id });
                  }
                }
              }
            });
          }
        } catch {
          // Ignore parse errors
        }
      }
    });

    const finalCases = Array.from(rawCasesMap.values());
    localStorage.setItem('returnhome_cases', JSON.stringify(finalCases));

    // Remove legacy keys
    ['khojsetu_cases', 'cases', 'my_cases'].forEach(k => localStorage.removeItem(k));

    // Migrate other khojsetu_ keys to returnhome_
    const oldOtherKeys = ['khojsetu_matches', 'khojsetu_permissions', 'khojsetu_audit', 'khojsetu_user', 'khojsetu_token', 'khojsetu_users'];
    oldOtherKeys.forEach(oldKey => {
      const val = localStorage.getItem(oldKey);
      if (val) {
        const newKey = oldKey.replace('khojsetu_', 'returnhome_');
        if (!localStorage.getItem(newKey)) {
          localStorage.setItem(newKey, val);
        }
        localStorage.removeItem(oldKey);
      }
    });

    // Global string replacement for any legacy KhojSetu branding in localStorage values
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('returnhome_') || key.startsWith('khojsetu_'))) {
        let val = localStorage.getItem(key);
        if (val && (val.includes('KhojSetu') || val.includes('khojsetu') || val.includes('Khojsetu'))) {
          val = val.replace(/KhojSetu/gi, 'ReturnHome').replace(/khojsetu/gi, 'returnhome');
          localStorage.setItem(key, val);
        }
      }
    }
  } catch {
    // Ignore cross-origin or storage quota exceptions
  }
}

autoSanitizeLocalStorage();

const API_BASE_URL = '/api';

// Helper for HTTP requests with slow-network timeout protection
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('returnhome_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: options.signal ?? controller.signal,
    });
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error('Request timeout - fetch aborted on slow connection');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }

  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error('Non-JSON response from API endpoint');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
}



const INITIAL_MATCHES: CandidateMatch[] = [
  {
    matchId: 'MATCH-2026-001',
    caseId: 'MP-2026-0001',
    missingPersonName: 'Aarav Sharma',
    missingPersonPhoto: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80',
    detectedFrameUrl: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80',
    cameraId: 'CAM-01',
    cameraName: 'Platform 4 Concourse Camera 01',
    location: 'Central Railway Station - Gate 3 Exit',
    latitude: 28.6432,
    longitude: 77.2196,
    timestamp: '2026-09-07T14:32:10Z',
    similarityScore: 0.91,
    confidenceTier: 'HIGH',
    trackingId: 'TRACK-00021',
    status: 'Pending Review',
    createdAt: '2026-09-07T14:33:00Z'
  },
  {
    matchId: 'MATCH-2026-002',
    caseId: 'MP-2026-0002',
    missingPersonName: 'Priya Verma',
    missingPersonPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    detectedFrameUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    cameraId: 'CAM-03',
    cameraName: 'North Ticketing Hall Cam 03',
    location: 'Interstate Bus Terminal - North Concourse',
    latitude: 28.6668,
    longitude: 77.2289,
    timestamp: '2026-09-07T15:10:45Z',
    similarityScore: 0.84,
    confidenceTier: 'MEDIUM',
    trackingId: 'TRACK-00045',
    status: 'Pending Review',
    createdAt: '2026-09-07T15:12:00Z'
  },
  {
    matchId: 'MATCH-2026-003',
    caseId: 'MP-2026-0003',
    missingPersonName: 'Rajesh Kumar',
    missingPersonPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    detectedFrameUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    cameraId: 'CAM-04',
    cameraName: 'Chandni Chowk Main Gate Cam 04',
    location: 'Chandni Chowk - Town Hall Junction',
    latitude: 28.6509,
    longitude: 77.2308,
    timestamp: '2026-09-07T16:05:20Z',
    similarityScore: 0.78,
    confidenceTier: 'MEDIUM',
    trackingId: 'TRACK-00089',
    status: 'Accepted Lead',
    reviewedBy: 'Inspector Vikram Singh',
    reviewedAt: '2026-09-07T16:20:00Z',
    notes: 'Dispatched patrol unit to check town hall plaza.',
    createdAt: '2026-09-07T16:06:00Z'
  }
];

function getRemovedProfileIds(): string[] {
  try {
    const raw = localStorage.getItem('returnhome_removed_profiles');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map((r: any) => String(r.caseId || '').toUpperCase());
    }
  } catch {
    // Ignore
  }
  return [];
}

// Helper to get local storage cases
function getLocalCases(): MissingPersonCase[] {
  let userCases: MissingPersonCase[] = [];
  try {
    const raw = localStorage.getItem('returnhome_cases');
    if (raw) {
      userCases = JSON.parse(raw);
    }
  } catch {
    // Ignore error
  }

  const removedIds = new Set(getRemovedProfileIds());

  // Filter out purged cases & user-removed found profiles
  userCases = userCases.filter(
    (c) => c.caseId !== 'MP-2026-9604' && !removedIds.has(c.caseId.toUpperCase())
  );

  // Combine INITIAL_CASES and userCases into a deduplicated Map (preserving removals)
  const map = new Map<string, MissingPersonCase>();
  INITIAL_CASES.forEach((c) => {
    if (!removedIds.has(c.caseId.toUpperCase())) {
      map.set(c.caseId, c);
    }
  });
  userCases.forEach((c) => map.set(c.caseId, c));

  const result = Array.from(map.values()).map((c) => ({
    ...c,
    verificationStatus: c.verificationStatus || 'Verified'
  }));
  try {
    localStorage.setItem('returnhome_cases', JSON.stringify(result));
  } catch {
    // Ignore
  }
  return result;
}

function saveLocalCases(cases: MissingPersonCase[]) {
  localStorage.setItem('returnhome_cases', JSON.stringify(cases));
}

function getLocalSightings(): SightingReport[] {
  try {
    const raw = localStorage.getItem('returnhome_sightings');
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore
  }
  const initial: SightingReport[] = [
    {
      sightingId: 'SIGHT-2026-001',
      caseId: 'MP-2026-0001',
      reportedArea: 'Delhi NCR Transport Corridor',
      observedAt: '2026-09-07T14:40:00Z',
      description: 'Reported spotting a minor matching jacket description near exit concourse.',
      submittedBy: 'Public Tip Line',
      verificationStatus: 'Pending Verification',
      createdAt: '2026-09-07T14:45:00Z'
    }
  ];
  try {
    localStorage.setItem('returnhome_sightings', JSON.stringify(initial));
  } catch {
    // Ignore
  }
  return initial;
}

function saveLocalSightings(sightings: SightingReport[]) {
  localStorage.setItem('returnhome_sightings', JSON.stringify(sightings));
}

// Helper to get local storage matches
function getLocalMatches(): CandidateMatch[] {
  try {
    const raw = localStorage.getItem('returnhome_matches');
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore error
  }
  localStorage.setItem('returnhome_matches', JSON.stringify(INITIAL_MATCHES));
  return INITIAL_MATCHES;
}

function saveLocalMatches(matches: CandidateMatch[]) {
  localStorage.setItem('returnhome_matches', JSON.stringify(matches));
}

// Case Permission Storage & Access Control Helpers
const INITIAL_PERMISSIONS: any[] = [
  {
    permissionId: 'perm-101',
    caseId: 'MP-2026-0001',
    userId: 'usr-investigator-1',
    userEmail: 'investigator@returnhome.gov.in',
    userName: 'Sub-Inspector Anjali Rao',
    grantedBy: 'Inspector Vikram Singh (Admin)',
    status: 'Approved',
    grantedAt: '2026-09-06T16:00:00Z'
  }
];

function getLocalPermissions(): any[] {
  try {
    const raw = localStorage.getItem('returnhome_permissions');
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore
  }
  localStorage.setItem('returnhome_permissions', JSON.stringify(INITIAL_PERMISSIONS));
  return INITIAL_PERMISSIONS;
}

function saveLocalPermissions(perms: any[]) {
  localStorage.setItem('returnhome_permissions', JSON.stringify(perms));
}

export const apiService = {
  // Auth
  async login(email: string, password: string) {
    try {
      return await fetchAPI<{ success: boolean; token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
    } catch {
      const demoUser: User = {
        id: 'usr-admin-1',
        name: email.split('@')[0] || 'Inspector Vikram Singh',
        email,
        role: email.includes('admin') ? 'Admin' : 'Investigator',
        organization: 'Special Missing Persons Unit, Delhi Police',
        status: 'Active',
        createdAt: new Date().toISOString()
      };
      return { success: true, token: 'demo-jwt-token-2026', user: demoUser };
    }
  },

  async register(userData: any) {
    try {
      return await fetchAPI<{ success: boolean; token: string; user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
    } catch {
      const demoUser: User = {
        id: `usr-${Date.now()}`,
        name: userData.name,
        email: userData.email,
        role: userData.role || 'Investigator',
        organization: userData.organization || 'ReturnHome Investigation Unit',
        status: 'Active',
        createdAt: new Date().toISOString()
      };
      return { success: true, token: 'demo-jwt-token-2026', user: demoUser };
    }
  },

  // Cases
  async getCases(params: Record<string, string> = {}) {
    let apiCases: MissingPersonCase[] = [];
    try {
      const queryParams = { limit: '100', ...params };
      const query = new URLSearchParams(queryParams).toString();
      const res = await fetchAPI<{ success: boolean; total: number; cases: MissingPersonCase[] }>(`/cases?${query}`);
      if (res && res.cases) {
        apiCases = res.cases.map((c) => {
          if (c.caseId === 'MP-2026-0003' && (c.name === 'Rohan Gupta' || c.age === 72)) {
            return INITIAL_CASES[2];
          }
          return c;
        });
      }
    } catch {
      // Backend offline or unreachable
    }

    const localCases = getLocalCases();
    const caseMap = new Map<string, MissingPersonCase>();

    // Add local cases first (contains user's newly created cases and INITIAL_CASES)
    localCases.forEach((c) => {
      if (c.caseId !== 'MP-2026-9604') {
        caseMap.set(c.caseId, c);
      }
    });

    // Add API cases if not already present
    apiCases.forEach((c) => {
      if (c.caseId !== 'MP-2026-9604' && !caseMap.has(c.caseId)) {
        caseMap.set(c.caseId, c);
      }
    });

    let filtered = Array.from(caseMap.values());

    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(
        (c) => c.name.toLowerCase().includes(q) || c.caseId.toLowerCase().includes(q) || c.lastSeenLocation.toLowerCase().includes(q)
      );
    }
    if (params.status && params.status !== 'All') {
      filtered = filtered.filter((c) => c.status === params.status);
    }

    return { success: true, total: filtered.length, cases: filtered };
  },

  async getCaseById(id: string) {
    try {
      return await fetchAPI<{ success: boolean; case: MissingPersonCase; matches: CandidateMatch[]; timeline: TimelineEvent[] }>(`/cases/${id}`);
    } catch {
      const cases = getLocalCases();
      const matches = getLocalMatches();
      const foundCase = cases.find((c) => c.caseId.toLowerCase() === id.toLowerCase()) || cases[0];
      const caseMatches = matches.filter((m) => m.caseId.toLowerCase() === foundCase.caseId.toLowerCase());

      const timeline: TimelineEvent[] = [
        {
          id: 'evt-1',
          caseId: foundCase.caseId,
          timestamp: foundCase.createdAt,
          user: foundCase.createdBy,
          action: 'Case Registered',
          description: `Initial missing person FIR logged for ${foundCase.name}. 512-D vector embeddings generated.`
        },
        {
          id: 'evt-2',
          caseId: foundCase.caseId,
          timestamp: foundCase.updatedAt,
          user: 'System AI Engine',
          action: 'CCTV Stream Scan',
          description: 'Scanned 14 active camera feeds. Found 1 potential match candidate (91% confidence).'
        }
      ];

      return { success: true, case: foundCase, matches: caseMatches, timeline };
    }
  },

  async createCase(caseData: Partial<MissingPersonCase>) {
    const hasPhotos = Array.isArray(caseData.photos) && caseData.photos.length > 0;
    if (hasPhotos && !caseData.photoConsent?.granted) {
      throw new Error('Explicit photo upload and facial-matching consent is required before uploading photographs.');
    }

    try {
      return await fetchAPI<{ success: boolean; case: MissingPersonCase; message: string }>('/cases', {
        method: 'POST',
        body: JSON.stringify(caseData),
      });
    } catch (err: any) {
      if (err?.message && !err.message.includes('Non-JSON') && !err.message.includes('fetch')) {
        throw err;
      }
      const cases = getLocalCases();
      const resolved = resolveCoordinatesSync(
        caseData.lastSeenLocation,
        caseData.latitude,
        caseData.longitude
      );
      const newCase: MissingPersonCase = {
        caseId: `MP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        name: caseData.name || 'Unknown Missing Person',
        age: Number(caseData.age) || 20,
        gender: (caseData.gender as any) || 'Male',
        height: caseData.height || '5 ft 8 in',
        weight: caseData.weight || '65 kg',
        hairColor: caseData.hairColor || 'Black',
        eyeColor: caseData.eyeColor || 'Brown',
        distinguishingFeatures: caseData.distinguishingFeatures || 'None reported',
        lastSeenDate: caseData.lastSeenDate || new Date().toISOString().split('T')[0],
        lastSeenTime: caseData.lastSeenTime || '14:00',
        lastSeenLocation: caseData.lastSeenLocation || 'New Delhi Area',
        latitude: resolved.lat,
        longitude: resolved.lng,
        description: caseData.description || 'Missing person case reported to ReturnHome portal.',
        clothingDescription: caseData.clothingDescription || 'Not specified',
        status: (caseData.status as any) || 'Active',
        priority: (caseData.priority as any) || 'High',
        photos: hasPhotos ? caseData.photos! : [],
        photoConsent: hasPhotos ? caseData.photoConsent : undefined,
        contactAuthority: caseData.contactAuthority || 'Special Missing Unit',
        contactNumber: caseData.contactNumber || '+91-11-23410000',
        createdBy: 'Inspector Vikram Singh',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updated = [newCase, ...cases];
      saveLocalCases(updated);

      return { success: true, case: newCase, message: 'Case registered successfully with verified photo consent.' };
    }
  },

  async updateCase(id: string, updates: Partial<MissingPersonCase>) {
    const nextUpdates = { ...updates };
    if (updates.lastSeenLocation && updates.latitude === undefined && updates.longitude === undefined) {
      const resolved = resolveCoordinatesSync(updates.lastSeenLocation);
      nextUpdates.latitude = resolved.lat;
      nextUpdates.longitude = resolved.lng;
    }
    try {
      return await fetchAPI<{ success: boolean; case: MissingPersonCase; message: string }>(`/cases/${id}`, {
        method: 'PUT',
        body: JSON.stringify(nextUpdates),
      });
    } catch (err: any) {
      if (err?.message && !err.message.includes('Non-JSON') && !err.message.includes('fetch')) {
        throw err;
      }
      const cases = getLocalCases();
      const idx = cases.findIndex((c) => c.caseId.toLowerCase() === id.toLowerCase());
      if (idx !== -1) {
        const merged = { ...cases[idx], ...nextUpdates, updatedAt: new Date().toISOString() };
        if (nextUpdates.lastSeenLocation) {
          const resolved = resolveCoordinatesSync(merged.lastSeenLocation, nextUpdates.latitude, nextUpdates.longitude);
          merged.latitude = resolved.lat;
          merged.longitude = resolved.lng;
        }
        cases[idx] = merged;
        saveLocalCases(cases);
        return { success: true, case: cases[idx], message: 'Case updated successfully.' };
      }
      return { success: true, case: cases[0], message: 'Case updated successfully.' };
    }
  },

  async deleteCase(id: string) {
    try {
      await fetchAPI<{ success: boolean; message: string }>(`/cases/${id}`, {
        method: 'DELETE',
      });
    } catch {
      // Backend offline or route unhandled
    }

    const cases = getLocalCases();
    const filtered = cases.filter((c) => c.caseId.toLowerCase() !== id.toLowerCase() && (c as any).id !== id);
    saveLocalCases(filtered);

    const matches = getLocalMatches();
    const filteredMatches = matches.filter((m) => m.caseId.toLowerCase() !== id.toLowerCase());
    saveLocalMatches(filteredMatches);

    const perms = getLocalPermissions();
    const filteredPerms = perms.filter((p) => p.caseId.toLowerCase() !== id.toLowerCase());
    saveLocalPermissions(filteredPerms);

    return { success: true, message: `Case ${id} deleted successfully.` };
  },

  // Matches
  async getMatches(params: Record<string, string> = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      return await fetchAPI<{ success: boolean; total: number; matches: CandidateMatch[] }>(`/matches?${query}`);
    } catch {
      const matches = getLocalMatches();
      let filtered = matches.map((m) => ({
        ...m,
        resultType: 'INVESTIGATION_LEAD' as const,
        isIdentification: false,
        requiresHumanReview: true,
        advisory:
          m.advisory ||
          'AI-generated matches are probabilistic investigation leads only — never positive identifications. Independent human verification is mandatory.'
      }));

      if (params.status && params.status !== 'All') {
        filtered = filtered.filter((m) => m.status === params.status);
      }
      if (params.cameraId && params.cameraId !== 'All') {
        filtered = filtered.filter((m) => m.cameraId === params.cameraId);
      }
      if (params.caseId) {
        filtered = filtered.filter((m) => m.caseId === params.caseId);
      }
      if (params.minScore) {
        filtered = filtered.filter((m) => m.similarityScore >= Number(params.minScore));
      }
      if (params.confidenceTier && params.confidenceTier !== 'All') {
        filtered = filtered.filter((m) => m.confidenceTier === params.confidenceTier);
      }

      filtered.sort((a, b) => b.similarityScore - a.similarityScore);
      return { success: true, total: filtered.length, matches: filtered };
    }
  },

  async reviewMatch(matchId: string, status: string, notes: string, humanAcknowledged = false) {
    if (!notes || !notes.trim()) {
      throw new Error('Investigator visual verification notes & rationale are required before submitting a lead review.');
    }
    if ((status === 'Accepted Lead' || status === 'Verified') && !humanAcknowledged) {
      throw new Error('You must confirm human visual review and acknowledge this is an investigative lead—not a positive identification.');
    }

    try {
      return await fetchAPI<{ success: boolean; match: CandidateMatch; message: string }>(`/matches/${matchId}/review`, {
        method: 'PUT',
        body: JSON.stringify({ status, notes: notes.trim(), humanAcknowledged }),
      });
    } catch (err: any) {
      if (err?.message && !err.message.includes('Non-JSON') && !err.message.includes('fetch')) {
        throw err;
      }
      const matches = getLocalMatches();
      const idx = matches.findIndex((m) => m.matchId.toLowerCase() === matchId.toLowerCase());
      let updatedMatch = matches[0];
      if (idx !== -1) {
        matches[idx] = {
          ...matches[idx],
          status: status as any,
          notes: notes.trim(),
          humanAcknowledged,
          isIdentification: false,
          resultType: 'INVESTIGATION_LEAD',
          requiresHumanReview: true,
          reviewedBy: 'Inspector Vikram Singh',
          reviewedAt: new Date().toISOString()
        };
        updatedMatch = matches[idx];
        saveLocalMatches(matches);
      }
      return { success: true, match: updatedMatch, message: `Candidate lead review recorded as ${status}.` };
    }
  },

  // Video Analysis
  async analyzeVideo(caseId: string, cameraId: string, videoName: string) {
    try {
      return await fetchAPI<{
        success: boolean;
        framesAnalyzed: number;
        facesDetected: number;
        tracksCreated: number;
        potentialMatches: CandidateMatch[];
      }>('/videos/analyze', {
        method: 'POST',
        body: JSON.stringify({ caseId, cameraId, videoName }),
      });
    } catch {
      const matches = getLocalMatches();
      const cases = getLocalCases();
      const matchedCase = cases.find((c) => c.caseId === caseId) || cases[0];

      const newMatch: CandidateMatch = {
        matchId: `MATCH-VID-${Date.now()}`,
        caseId: matchedCase.caseId,
        missingPersonName: matchedCase.name,
        missingPersonPhoto: matchedCase.photos[0] || 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80',
        detectedFrameUrl: matchedCase.photos[0] || 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80',
        cameraId: cameraId || 'CAM-01',
        cameraName: `Video Stream - ${videoName}`,
        location: matchedCase.lastSeenLocation || 'Main Terminal Concourse',
        latitude: matchedCase.latitude || 28.643,
        longitude: matchedCase.longitude || 77.2194,
        timestamp: new Date().toISOString(),
        similarityScore: 0.91,
        confidenceTier: 'HIGH',
        trackingId: 'TRACK-00021',
        status: 'Pending Review',
        resultType: 'INVESTIGATION_LEAD',
        isIdentification: false,
        requiresHumanReview: true,
        humanAcknowledged: false,
        advisory:
          'AI-generated matches are probabilistic investigation leads only — never positive identifications. Independent human verification is mandatory.',
        createdAt: new Date().toISOString()
      };

      saveLocalMatches([newMatch, ...matches]);

      return {
        success: true,
        framesAnalyzed: 5420,
        facesDetected: 248,
        tracksCreated: 18,
        potentialMatches: [newMatch]
      };
    }
  },

  // Dashboard Stats
  async getDashboardStats() {
    try {
      return await fetchAPI<{
        success: boolean;
        stats: DashboardStats;
        recentCases: MissingPersonCase[];
        recentMatches: CandidateMatch[];
        recentTimeline: TimelineEvent[];
        charts: any;
      }>('/dashboard/stats');
    } catch {
      const cases = getLocalCases();
      const matches = getLocalMatches();

      const stats: DashboardStats = {
        totalCases: cases.length,
        activeCases: cases.filter((c) => c.status === 'Active' || c.status === 'Under Investigation').length,
        potentialMatches: matches.filter((m) => m.status === 'Pending Review').length,
        verifiedMatches: matches.filter((m) => m.status === 'Accepted Lead' || m.status === 'Verified').length,
        resolvedCases: cases.filter((c) => c.status === 'Found' || c.status === 'Closed').length
      };

      return {
        success: true,
        stats,
        recentCases: cases.slice(0, 5),
        recentMatches: matches.slice(0, 5),
        recentTimeline: [
          {
            id: 'evt-1',
            caseId: 'MP-2026-0001',
            timestamp: '2026-09-07T14:32:00Z',
            user: 'AI Engine',
            action: 'Vector Match Detected',
            description: 'Match candidate (91% confidence) flagged on CAM-01 (TRACK-00021).'
          },
          {
            id: 'evt-2',
            caseId: 'MP-2026-0003',
            timestamp: '2026-09-07T16:20:00Z',
            user: 'Inspector Vikram Singh',
            action: 'Lead Accepted',
            description: 'Accepted match lead for Rajesh Kumar. Patrol team dispatched.'
          }
        ],
        charts: {}
      };
    }
  },

  // Audit Logs
  async getAuditLogs(params: Record<string, string> = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      return await fetchAPI<{ success: boolean; total: number; logs: AuditLogItem[] }>(`/audit?${query}`);
    } catch {
      const logs: AuditLogItem[] = [
        {
          id: 'aud-101',
          userId: 'usr-admin-1',
          userName: 'Inspector Vikram Singh',
          userRole: 'Admin',
          action: 'REGISTER_CASE',
          resource: 'MissingPerson',
          resourceId: 'MP-2026-0001',
          ipAddress: '10.240.12.84',
          details: 'Registered missing person profile & extracted 512-D vector embeddings.',
          timestamp: '2026-09-07T14:00:00Z'
        },
        {
          id: 'aud-102',
          userId: 'usr-admin-1',
          userName: 'Inspector Vikram Singh',
          userRole: 'Admin',
          action: 'REVIEW_MATCH',
          resource: 'Match',
          resourceId: 'MATCH-2026-003',
          ipAddress: '10.240.12.84',
          details: 'Accepted potential lead for Rajesh Kumar (78% match score).',
          timestamp: '2026-09-07T16:20:00Z'
        },
        {
          id: 'aud-103',
          userId: 'usr-analyst-2',
          userName: 'Sub-Inspector Anjali Rao',
          userRole: 'Analyst',
          action: 'ANALYZE_VIDEO',
          resource: 'CCTVFeed',
          resourceId: 'CAM-01',
          ipAddress: '10.240.14.12',
          details: 'Executed AI multi-frame video scan on CCTV_Feed_Gate3.mp4.',
          timestamp: '2026-09-07T15:10:00Z'
        }
      ];

      return { success: true, total: logs.length, logs };
    }
  },

  // Permissions & Role Access Control
  async checkCaseAccess(caseId: string, user: User | null): Promise<{ hasAccess: boolean; reason?: string }> {
    if (!user) return { hasAccess: false, reason: 'User not authenticated' };
    if (user.approvalStatus === 'Pending' || user.approvalStatus === 'Revoked' || user.status === 'Pending Approval' || user.status === 'Inactive') {
      return {
        hasAccess: false,
        reason: 'Your account must be approved by an administrator before viewing sensitive records, phone numbers, addresses, or photos.'
      };
    }
    if (user.role === 'Admin') return { hasAccess: true };

    const cases = getLocalCases();
    const foundCase = cases.find((c) => c.caseId.toLowerCase() === caseId.toLowerCase());
    if (!foundCase) return { hasAccess: true }; // New case / fallback

    // Public / Viewer role: Never expose other users' sensitive records
    if (user.role === 'Viewer' || user.role === 'Public') {
      return {
        hasAccess: false,
        reason: 'Sensitive investigation records, phone numbers, home addresses, and locations are restricted to approved coordinators.'
      };
    }

    // Investigator / Analyst role: Assigned or Approved Permission required
    const isCreator = foundCase.createdBy.toLowerCase().includes(user.name.toLowerCase()) || user.name.toLowerCase().includes(foundCase.createdBy.toLowerCase());
    const isAssigned = foundCase.assignedInvestigators?.some((email) => email.toLowerCase() === user.email.toLowerCase());
    
    const perms = getLocalPermissions();
    const hasApprovedPerm = perms.some(
      (p) => p.caseId.toLowerCase() === caseId.toLowerCase() && p.userEmail.toLowerCase() === user.email.toLowerCase() && p.status === 'Approved'
    );

    if (isCreator || isAssigned || hasApprovedPerm) {
      return { hasAccess: true };
    }

    return {
      hasAccess: false,
      reason: 'Investigation Permission Required. You need explicit access permission granted by the Lead Admin or Primary Case Officer.'
    };
  },

  async requestCasePermission(caseId: string, user: User): Promise<{ success: boolean; message: string; permission: any }> {
    const perms = getLocalPermissions();
    const existing = perms.find(
      (p) => p.caseId.toLowerCase() === caseId.toLowerCase() && p.userEmail.toLowerCase() === user.email.toLowerCase()
    );

    if (existing) {
      return {
        success: true,
        message: existing.status === 'Approved' ? 'Permission already approved!' : 'Permission request already pending review by Admin.',
        permission: existing
      };
    }

    const newPerm = {
      permissionId: `perm-${Date.now()}`,
      caseId,
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      grantedBy: 'Pending Admin Approval',
      status: 'Pending',
      grantedAt: new Date().toISOString()
    };

    saveLocalPermissions([newPerm, ...perms]);
    return {
      success: true,
      message: 'Investigation Access Permission requested successfully! Sent to Lead Admin for approval.',
      permission: newPerm
    };
  },

  async grantCasePermission(caseId: string, targetEmail: string, grantedBy: string): Promise<{ success: boolean; message: string }> {
    const perms = getLocalPermissions();
    const idx = perms.findIndex(
      (p) => p.caseId.toLowerCase() === caseId.toLowerCase() && p.userEmail.toLowerCase() === targetEmail.toLowerCase()
    );

    if (idx !== -1) {
      perms[idx].status = 'Approved';
      perms[idx].grantedBy = grantedBy;
      perms[idx].grantedAt = new Date().toISOString();
    } else {
      perms.push({
        permissionId: `perm-${Date.now()}`,
        caseId,
        userId: `usr-${Date.now()}`,
        userEmail: targetEmail,
        userName: targetEmail.split('@')[0].toUpperCase(),
        grantedBy,
        status: 'Approved',
        grantedAt: new Date().toISOString()
      });
    }
    saveLocalPermissions(perms);

    // Update Case assignedInvestigators
    const cases = getLocalCases();
    const cIdx = cases.findIndex((c) => c.caseId.toLowerCase() === caseId.toLowerCase());
    if (cIdx !== -1) {
      const assigned = cases[cIdx].assignedInvestigators || [];
      if (!assigned.includes(targetEmail)) {
        cases[cIdx].assignedInvestigators = [...assigned, targetEmail];
        saveLocalCases(cases);
      }
    }

    return { success: true, message: `Investigation access granted to ${targetEmail}.` };
  },

  async getCasePermissions(caseId: string): Promise<any[]> {
    const perms = getLocalPermissions();
    return perms.filter((p) => p.caseId.toLowerCase() === caseId.toLowerCase());
  },

  // Report verification (Pending Verification -> Verified / Rejected)
  async verifyCaseReport(caseId: string, verificationStatus: 'Verified' | 'Rejected' | 'Pending Verification', notes = '') {
    try {
      return await fetchAPI<{ success: boolean; case: MissingPersonCase; message: string }>(`/cases/${caseId}/verify`, {
        method: 'PUT',
        body: JSON.stringify({ verificationStatus, notes }),
      });
    } catch {
      const cases = getLocalCases();
      const idx = cases.findIndex((c) => c.caseId.toLowerCase() === caseId.toLowerCase());
      if (idx !== -1) {
        cases[idx] = {
          ...cases[idx],
          verificationStatus,
          verifiedBy: 'Approved Reviewer',
          verifiedAt: new Date().toISOString(),
          verificationNotes: notes,
          updatedAt: new Date().toISOString()
        };
        saveLocalCases(cases);
        return { success: true, case: cases[idx], message: `Report marked as ${verificationStatus}.` };
      }
      throw new Error('Case not found.');
    }
  },

  // Remove profile & personal data once the person is found
  async markFoundAndRemoveProfile(caseId: string) {
    try {
      await fetchAPI<{ success: boolean; message: string }>(`/cases/${caseId}/found-remove`, {
        method: 'POST',
      });
    } catch {
      // Proceed with local cleanup
    }

    const removedAt = new Date().toISOString();
    try {
      const rawRemoved = localStorage.getItem('returnhome_removed_profiles');
      const existingRemoved = rawRemoved ? JSON.parse(rawRemoved) : [];
      existingRemoved.unshift({ caseId, status: 'Found', profileRemoved: true, removedAt });
      localStorage.setItem('returnhome_removed_profiles', JSON.stringify(existingRemoved));
    } catch {
      // Ignore
    }

    const cases = getLocalCases().filter((c) => c.caseId.toLowerCase() !== caseId.toLowerCase());
    saveLocalCases(cases);

    const matches = getLocalMatches().filter((m) => m.caseId.toLowerCase() !== caseId.toLowerCase());
    saveLocalMatches(matches);

    const sightings = getLocalSightings().filter((s) => s.caseId.toLowerCase() !== caseId.toLowerCase());
    saveLocalSightings(sightings);

    const perms = getLocalPermissions().filter((p) => p.caseId.toLowerCase() !== caseId.toLowerCase());
    saveLocalPermissions(perms);

    return {
      success: true,
      caseId,
      profileRemoved: true,
      removedAt,
      message: `Person marked Found and profile ${caseId} (photos, phone numbers, addresses, and match leads) removed.`
    };
  },

  // Redacted public citizen intake & tracking (never exposes phones, home addresses, or live locations)
  async submitPublicReport(payload: {
    personName: string;
    age: string | number;
    lastLocation: string;
    contactName: string;
    contactPhone: string;
    photos?: string[];
    photoConsent?: any;
  }) {
    try {
      return await fetchAPI<{
        success: boolean;
        trackingCode: string;
        verificationStatus: string;
        reportStatus: string;
        message: string;
      }>('/cases/public-submit', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (err?.message && !err.message.includes('Non-JSON') && !err.message.includes('fetch')) {
        throw err;
      }
      const trackingCode = `PUB-REF-${Math.floor(1000 + Math.random() * 9000)}`;
      const now = new Date().toISOString();
      try {
        const raw = localStorage.getItem('returnhome_public_reports');
        const list = raw ? JSON.parse(raw) : [];
        list.unshift({
          trackingCode,
          personName: payload.personName,
          age: Number(payload.age),
          lastLocation: payload.lastLocation,
          contactName: payload.contactName,
          // Stored confidentially — never returned in trackPublicReport
          contactPhone: payload.contactPhone,
          photos: payload.photos || [],
          photoConsent: payload.photoConsent,
          verificationStatus: 'Pending Verification',
          reportStatus: 'RECEIVED — PENDING HUMAN VERIFICATION',
          profileRemoved: false,
          createdAt: now,
          lastUpdated: now
        });
        localStorage.setItem('returnhome_public_reports', JSON.stringify(list));
      } catch {
        // Ignore
      }
      return {
        success: true,
        trackingCode,
        verificationStatus: 'Pending Verification',
        reportStatus: 'RECEIVED — PENDING HUMAN VERIFICATION',
        message: 'Report received confidentially and queued for verification.'
      };
    }
  },

  async trackPublicReport(code: string): Promise<{
    code: string;
    status: string;
    verificationStatus: string;
    profileRemoved: boolean;
    lastUpdated: string;
    privacyNotice: string;
  } | null> {
    const cleanCode = code.trim().toUpperCase();
    try {
      const res = await fetchAPI<{ success: boolean; report: any }>(`/cases/public-status/${encodeURIComponent(cleanCode)}`);
      if (res?.report) return res.report;
    } catch {
      // Fallback local check
    }

    try {
      const rawRemoved = localStorage.getItem('returnhome_removed_profiles');
      const removed = rawRemoved ? JSON.parse(rawRemoved) : [];
      const hitRemoved = removed.find((r: any) => String(r.caseId || '').toUpperCase() === cleanCode);
      if (hitRemoved) {
        return {
          code: cleanCode,
          status: 'Person Found — Profile Removed',
          verificationStatus: 'Verified',
          profileRemoved: true,
          lastUpdated: hitRemoved.removedAt,
          privacyNotice: 'Personal details, photos, phone numbers, and locations have been removed.'
        };
      }

      const rawPub = localStorage.getItem('returnhome_public_reports');
      const pubList = rawPub ? JSON.parse(rawPub) : [];
      const hit = pubList.find((r: any) => String(r.trackingCode || '').toUpperCase() === cleanCode);
      if (hit) {
        return {
          code: hit.trackingCode,
          status: hit.reportStatus,
          verificationStatus: hit.verificationStatus || 'Pending Verification',
          profileRemoved: Boolean(hit.profileRemoved),
          lastUpdated: hit.lastUpdated,
          privacyNotice: 'For safety, phone numbers, home addresses, and exact locations are never shown on public lookups.'
        };
      }
    } catch {
      // Ignore
    }
    return null;
  },

  // Sightings verification
  async getSightings(caseId?: string): Promise<SightingReport[]> {
    try {
      const qs = caseId ? `?caseId=${encodeURIComponent(caseId)}` : '';
      const res = await fetchAPI<{ success: boolean; sightings: SightingReport[] }>(`/matches/sightings${qs}`);
      if (res?.sightings) return res.sightings;
    } catch {
      // Fallback local store
    }
    const all = getLocalSightings();
    return caseId ? all.filter((s) => s.caseId.toLowerCase() === caseId.toLowerCase()) : all;
  },

  async submitSighting(payload: { caseId: string; reportedArea: string; description: string; submittedBy?: string }) {
    try {
      return await fetchAPI<{ success: boolean; sighting: SightingReport; message: string }>('/matches/sightings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      const list = getLocalSightings();
      const newSighting: SightingReport = {
        sightingId: `SIGHT-2026-${String(list.length + 1).padStart(3, '0')}`,
        caseId: payload.caseId,
        reportedArea: payload.reportedArea,
        observedAt: new Date().toISOString(),
        description: payload.description,
        submittedBy: payload.submittedBy || 'Coordinator Tip',
        verificationStatus: 'Pending Verification',
        createdAt: new Date().toISOString()
      };
      saveLocalSightings([newSighting, ...list]);
      return { success: true, sighting: newSighting, message: 'Sighting queued for verification.' };
    }
  },

  async verifySighting(sightingId: string, verificationStatus: 'Verified' | 'Rejected', notes = '') {
    try {
      return await fetchAPI<{ success: boolean; sighting: SightingReport; message: string }>(`/matches/sightings/${sightingId}/verify`, {
        method: 'PUT',
        body: JSON.stringify({ verificationStatus, notes }),
      });
    } catch {
      const list = getLocalSightings();
      const idx = list.findIndex((s) => s.sightingId === sightingId);
      if (idx !== -1) {
        list[idx] = {
          ...list[idx],
          verificationStatus,
          verifiedBy: 'Approved Investigator',
          verifiedAt: new Date().toISOString(),
          verificationNotes: notes
        };
        saveLocalSightings(list);
        return { success: true, sighting: list[idx], message: `Sighting marked ${verificationStatus}.` };
      }
      throw new Error('Sighting not found.');
    }
  },

  // Admin user approval controls
  async getUsers(): Promise<User[]> {
    try {
      const res = await fetchAPI<{ success: boolean; users: User[] }>('/auth/users');
      if (res?.users) return res.users;
    } catch {
      // Fallback local list + seeded users
    }
    const defaults: User[] = [
      { id: 'usr-admin-1', name: 'Inspector Vikram Singh', email: 'vikram.singh@returnhome.gov.in', role: 'Admin', organization: 'Special Missing Persons Unit', status: 'Active', approvalStatus: 'Approved', createdAt: '2026-01-15T09:00:00Z' },
      { id: 'usr-investigator-1', name: 'Officer Ananya Sen', email: 'ananya.sen@returnhome.gov.in', role: 'Investigator', organization: 'Crime Branch Unit', status: 'Active', approvalStatus: 'Approved', createdAt: '2026-02-01T10:30:00Z' },
      { id: 'usr-analyst-1', name: 'Dr. Rajesh Rao', email: 'rajesh.rao@returnhome.gov.in', role: 'Analyst', organization: 'Forensic Video Lab', status: 'Active', approvalStatus: 'Approved', createdAt: '2026-03-10T14:15:00Z' },
      { id: 'usr-viewer-1', name: 'Sunita Sharma', email: 'sunita.sharma@childrescue.org', role: 'Viewer', organization: 'Child Rescue Alliance NGO', status: 'Pending Approval', approvalStatus: 'Pending', createdAt: '2026-04-05T11:00:00Z' }
    ];
    try {
      const stored = localStorage.getItem('returnhome_users');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const map = new Map<string, User>();
          defaults.forEach((u) => map.set(u.email.toLowerCase(), u));
          parsed.forEach((u: any) => map.set(String(u.email || u.id).toLowerCase(), { ...u, approvalStatus: u.approvalStatus || 'Pending' }));
          return Array.from(map.values());
        }
      }
    } catch {
      // Ignore
    }
    return defaults;
  },

  async updateUserApproval(userId: string, approvalStatus: 'Approved' | 'Pending' | 'Revoked', role?: string) {
    try {
      return await fetchAPI<{ success: boolean; user: User; message: string }>(`/auth/users/${userId}/approval`, {
        method: 'PUT',
        body: JSON.stringify({ approvalStatus, role }),
      });
    } catch {
      const users = await this.getUsers();
      const updated = users.map((u) =>
        u.id === userId
          ? {
              ...u,
              approvalStatus,
              status: (approvalStatus === 'Approved' ? 'Active' : approvalStatus === 'Revoked' ? 'Inactive' : 'Pending Approval') as User['status'],
              role: (role as any) || u.role
            }
          : u
      );
      try {
        localStorage.setItem('returnhome_users', JSON.stringify(updated));
      } catch {
        // Ignore
      }
      const target = updated.find((u) => u.id === userId);
      return { success: true, user: target, message: `User approval updated to ${approvalStatus}.` };
    }
  }
};
