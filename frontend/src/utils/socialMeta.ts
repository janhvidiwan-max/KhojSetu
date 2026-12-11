export interface SocialMetaOptions {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: string;
}

const DEFAULT_META: Required<SocialMetaOptions> = {
  title: 'ReturnHome — Reconnecting Loved Ones (From Missing to Found)',
  description:
    'Independent missing-person investigation support platform. Every AI match is a lead for human verification, never an identification. Not affiliated with police or government.',
  image: '/og-card.png',
  url: '/',
  type: 'website'
};

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function toAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith('data:')) {
    return pathOrUrl;
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
  }
  return pathOrUrl;
}

export function updateSocialMetaTags(options: SocialMetaOptions) {
  if (typeof document === 'undefined') return;

  const title = options.title || DEFAULT_META.title;
  const description = options.description || DEFAULT_META.description;
  const rawImage = options.image && !options.image.startsWith('data:') ? options.image : DEFAULT_META.image;
  const image = toAbsoluteUrl(rawImage);
  const url = toAbsoluteUrl(options.url || (typeof window !== 'undefined' ? window.location.pathname : '/'));
  const type = options.type || DEFAULT_META.type;

  document.title = title;
  upsertMeta('name', 'description', description);

  upsertMeta('property', 'og:site_name', 'ReturnHome');
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:image', image);
  upsertMeta('property', 'og:image:alt', title);
  upsertMeta('property', 'og:url', url);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', image);
}

export function resetDefaultSocialMetaTags() {
  updateSocialMetaTags(DEFAULT_META);
}

export interface CaseSharePreviewParams {
  name?: string;
  age?: string | number;
  location?: string;
  lastSeenDate?: string;
  photo?: string;
}

export function sanitizePublicArea(rawLocation?: string): string {
  if (!rawLocation || !rawLocation.trim()) {
    return 'General region (exact address & live location hidden)';
  }
  let cleaned = rawLocation
    .replace(/\+?\d[\d\s\-()]{6,}\d/g, '[redacted]')
    .replace(/-?\d{1,3}\.\d+\s*°?\s*[NSns]?,?\s*-?\d{1,3}\.\d+\s*°?\s*[EWew]?/g, '')
    .replace(/\b(house|flat|apt|apartment|floor|room|plot|door|street|st\.|lane|gali|sector|block|gate|platform|pin|pincode)\s*[#:\-]?\s*[a-z0-9\-]+/gi, '')
    .replace(/\b\d{4,6}\b/g, '')
    .replace(/\s*[-–,]+\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const parts = cleaned.split(/[-–,]/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) cleaned = parts[parts.length - 1];
  if (!cleaned || cleaned.length < 3 || cleaned === '[redacted]') {
    return 'General region (exact address & live location hidden)';
  }
  return cleaned;
}

export function buildCaseShareUrl(caseId: string, preview?: CaseSharePreviewParams): string {
  const basePath = `/share/cases/${encodeURIComponent(caseId)}`;
  const origin =
    typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
  const search = new URLSearchParams();
  if (preview?.name) search.set('name', preview.name);
  if (preview?.age !== undefined && preview?.age !== '') search.set('age', String(preview.age));
  if (preview?.location) search.set('loc', sanitizePublicArea(preview.location));
  if (preview?.lastSeenDate) search.set('date', preview.lastSeenDate);
  if (preview?.photo && /^https?:\/\//i.test(preview.photo)) search.set('photo', preview.photo);
  const qs = search.toString();
  return `${origin}${basePath}${qs ? `?${qs}` : ''}`;
}
