export interface ResolvedLocation {
  lat: number;
  lng: number;
  label: string;
  isExact: boolean;
}

interface KnownPlace {
  keywords: string[];
  lat: number;
  lng: number;
  label: string;
}

const KNOWN_PLACES: KnownPlace[] = [
  { keywords: ['raipur railway', 'raipur station', 'raipur sation', 'raipur jn', 'raipur junction'], lat: 21.2569, lng: 81.6296, label: 'Raipur Junction Railway Station, CG' },
  { keywords: ['raipur'], lat: 21.2514, lng: 81.6296, label: 'Raipur, Chhattisgarh' },
  { keywords: ['bilaspur railway', 'bilaspur station', 'bilaspur'], lat: 22.0697, lng: 82.1391, label: 'Bilaspur, Chhattisgarh' },
  { keywords: ['durg', 'bhilai'], lat: 21.1938, lng: 81.3509, label: 'Durg-Bhilai, Chhattisgarh' },
  { keywords: ['korba'], lat: 22.3595, lng: 82.7501, label: 'Korba, Chhattisgarh' },
  { keywords: ['jagdalpur', 'bastar'], lat: 19.0785, lng: 82.0218, label: 'Jagdalpur, Chhattisgarh' },
  { keywords: ['new delhi railway', 'paharganj', 'ajmeri gate'], lat: 28.6431, lng: 77.2197, label: 'New Delhi Railway Station, Delhi NCR' },
  { keywords: ['kashmere gate', 'isbt kashmere'], lat: 28.6675, lng: 77.2291, label: 'Kashmere Gate ISBT, Delhi NCR' },
  { keywords: ['anand vihar'], lat: 28.6469, lng: 77.3160, label: 'Anand Vihar Terminal, Delhi NCR' },
  { keywords: ['connaught place', 'rajiv chowk'], lat: 28.6315, lng: 77.2167, label: 'Connaught Place, New Delhi' },
  { keywords: ['delhi', 'new delhi'], lat: 28.6139, lng: 77.2090, label: 'New Delhi, Delhi NCR' },
  { keywords: ['noida'], lat: 28.5355, lng: 77.3910, label: 'Noida, NCR' },
  { keywords: ['gurgaon', 'gurugram'], lat: 28.4595, lng: 77.0266, label: 'Gurugram, NCR' },
  { keywords: ['ghaziabad'], lat: 28.6692, lng: 77.4538, label: 'Ghaziabad, NCR' },
  { keywords: ['faridabad'], lat: 28.4089, lng: 77.3178, label: 'Faridabad, NCR' },
  { keywords: ['dadar'], lat: 19.0178, lng: 72.8478, label: 'Dadar, Mumbai' },
  { keywords: ['bandra'], lat: 19.0596, lng: 72.8295, label: 'Bandra, Mumbai' },
  { keywords: ['andheri'], lat: 19.1136, lng: 72.8697, label: 'Andheri, Mumbai' },
  { keywords: ['csmt', 'chhatrapati shivaji', 'vt station', 'mumbai central'], lat: 18.9398, lng: 72.8355, label: 'CSMT / Central Mumbai' },
  { keywords: ['mumbai'], lat: 19.0760, lng: 72.8777, label: 'Mumbai, Maharashtra' },
  { keywords: ['thane'], lat: 19.2183, lng: 72.9781, label: 'Thane, Maharashtra' },
  { keywords: ['pune'], lat: 18.5204, lng: 73.8567, label: 'Pune, Maharashtra' },
  { keywords: ['nagpur'], lat: 21.1458, lng: 79.0882, label: 'Nagpur, Maharashtra' },
  { keywords: ['nashik'], lat: 19.9975, lng: 73.7898, label: 'Nashik, Maharashtra' },
  { keywords: ['bengaluru', 'bangalore', 'majestic', 'ksr bengaluru'], lat: 12.9716, lng: 77.5946, label: 'Bengaluru, Karnataka' },
  { keywords: ['mysuru', 'mysore'], lat: 12.2958, lng: 76.6394, label: 'Mysuru, Karnataka' },
  { keywords: ['hyderabad', 'secunderabad'], lat: 17.3850, lng: 78.4867, label: 'Hyderabad, Telangana' },
  { keywords: ['chennai'], lat: 13.0827, lng: 80.2707, label: 'Chennai, Tamil Nadu' },
  { keywords: ['coimbatore'], lat: 11.0168, lng: 76.9558, label: 'Coimbatore, Tamil Nadu' },
  { keywords: ['madurai'], lat: 9.9252, lng: 78.1198, label: 'Madurai, Tamil Nadu' },
  { keywords: ['howrah'], lat: 22.5839, lng: 88.3426, label: 'Howrah, West Bengal' },
  { keywords: ['kolkata', 'sealdah'], lat: 22.5726, lng: 88.3639, label: 'Kolkata, West Bengal' },
  { keywords: ['jaipur'], lat: 26.9124, lng: 75.7873, label: 'Jaipur, Rajasthan' },
  { keywords: ['jodhpur'], lat: 26.2389, lng: 73.0243, label: 'Jodhpur, Rajasthan' },
  { keywords: ['udaipur'], lat: 24.5854, lng: 73.7125, label: 'Udaipur, Rajasthan' },
  { keywords: ['kota'], lat: 25.2138, lng: 75.8648, label: 'Kota, Rajasthan' },
  { keywords: ['ahmedabad'], lat: 23.0225, lng: 72.5714, label: 'Ahmedabad, Gujarat' },
  { keywords: ['surat'], lat: 21.1702, lng: 72.8311, label: 'Surat, Gujarat' },
  { keywords: ['vadodara', 'baroda'], lat: 22.3072, lng: 73.1812, label: 'Vadodara, Gujarat' },
  { keywords: ['lucknow', 'charbagh'], lat: 26.8467, lng: 80.9462, label: 'Lucknow, Uttar Pradesh' },
  { keywords: ['kanpur'], lat: 26.4499, lng: 80.3319, label: 'Kanpur, Uttar Pradesh' },
  { keywords: ['varanasi', 'banaras'], lat: 25.3176, lng: 82.9739, label: 'Varanasi, Uttar Pradesh' },
  { keywords: ['agra'], lat: 27.1767, lng: 78.0081, label: 'Agra, Uttar Pradesh' },
  { keywords: ['prayagraj', 'allahabad'], lat: 25.4358, lng: 81.8463, label: 'Prayagraj, Uttar Pradesh' },
  { keywords: ['patna'], lat: 25.5941, lng: 85.1376, label: 'Patna, Bihar' },
  { keywords: ['ranchi'], lat: 23.3441, lng: 85.3096, label: 'Ranchi, Jharkhand' },
  { keywords: ['bhopal'], lat: 23.2599, lng: 77.4126, label: 'Bhopal, Madhya Pradesh' },
  { keywords: ['indore'], lat: 22.7196, lng: 75.8577, label: 'Indore, Madhya Pradesh' },
  { keywords: ['jabalpur'], lat: 23.1815, lng: 79.9864, label: 'Jabalpur, Madhya Pradesh' },
  { keywords: ['gwalior'], lat: 26.2183, lng: 78.1828, label: 'Gwalior, Madhya Pradesh' },
  { keywords: ['bhubaneswar'], lat: 20.2961, lng: 85.8245, label: 'Bhubaneswar, Odisha' },
  { keywords: ['cuttack'], lat: 20.4625, lng: 85.8830, label: 'Cuttack, Odisha' },
  { keywords: ['guwahati'], lat: 26.1445, lng: 91.7362, label: 'Guwahati, Assam' },
  { keywords: ['chandigarh'], lat: 30.7333, lng: 76.7794, label: 'Chandigarh' },
  { keywords: ['ludhiana'], lat: 30.9010, lng: 75.8573, label: 'Ludhiana, Punjab' },
  { keywords: ['amritsar'], lat: 31.6340, lng: 74.8723, label: 'Amritsar, Punjab' },
  { keywords: ['dehradun'], lat: 30.3165, lng: 78.0322, label: 'Dehradun, Uttarakhand' },
  { keywords: ['kochi', 'ernakulam'], lat: 9.9312, lng: 76.2673, label: 'Kochi, Kerala' },
  { keywords: ['thiruvananthapuram', 'trivandrum'], lat: 8.5241, lng: 76.9366, label: 'Thiruvananthapuram, Kerala' },
  { keywords: ['visakhapatnam', 'vizag'], lat: 17.6868, lng: 83.2185, label: 'Visakhapatnam, Andhra Pradesh' },
  { keywords: ['vijayawada'], lat: 16.5062, lng: 80.6480, label: 'Vijayawada, Andhra Pradesh' },
];

const DELHI_LOCATION_HINTS = [
  'delhi',
  'ncr',
  'isbt',
  'kashmere',
  'paharganj',
  'connaught',
  'rajiv chowk',
  'anand vihar',
  'noida',
  'gurgaon',
  'gurugram',
  'faridabad',
  'ghaziabad',
];

function isDelhiText(location: string): boolean {
  const lower = location.toLowerCase();
  return DELHI_LOCATION_HINTS.some((hint) => lower.includes(hint));
}

export function isStaleDefaultDelhiCoords(
  lat?: number,
  lng?: number,
  location?: string
): boolean {
  if (typeof lat !== 'number' || typeof lng !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return true;
  }
  const nearDefaultDelhi = Math.abs(lat - 28.6139) < 0.025 && Math.abs(lng - 77.209) < 0.025;
  if (!nearDefaultDelhi) {
    return false;
  }
  return Boolean(location && location.trim() && !isDelhiText(location));
}

export function formatCoordStr(
  val: number,
  posHemisphere: 'N' | 'E',
  negHemisphere: 'S' | 'W'
): string {
  const hemi = val >= 0 ? posHemisphere : negHemisphere;
  return `${Math.abs(val).toFixed(4)}° ${hemi}`;
}

export function resolveCoordinatesSync(
  location?: string,
  existingLat?: number,
  existingLng?: number
): ResolvedLocation {
  const cleanLoc = (location || '').trim();
  const lower = cleanLoc.toLowerCase();

  // Check known specific landmarks/cities first if coordinates are missing or stale Delhi defaults
  const hasValidExisting =
    typeof existingLat === 'number' &&
    typeof existingLng === 'number' &&
    Number.isFinite(existingLat) &&
    Number.isFinite(existingLng) &&
    (Math.abs(existingLat) > 0.01 || Math.abs(existingLng) > 0.01) &&
    !isStaleDefaultDelhiCoords(existingLat, existingLng, cleanLoc);

  if (hasValidExisting) {
    return {
      lat: existingLat!,
      lng: existingLng!,
      label: cleanLoc || 'Target Location',
      isExact: true,
    };
  }

  for (const place of KNOWN_PLACES) {
    if (place.keywords.some((kw) => lower.includes(kw))) {
      return {
        lat: place.lat,
        lng: place.lng,
        label: place.label,
        isExact: true,
      };
    }
  }

  return {
    lat: 21.1458,
    lng: 79.0882,
    label: cleanLoc || 'Central India',
    isExact: false,
  };
}

export async function geocodeLocationAsync(
  location: string,
  timeoutMs = 4000
): Promise<{ lat: number; lng: number; displayName?: string } | null> {
  const cleanLoc = location.trim();
  if (!cleanLoc || typeof fetch === 'undefined' || typeof window === 'undefined') {
    return null;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const query = encodeURIComponent(cleanLoc);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ lat?: string; lon?: string; display_name?: string }>;
    if (!Array.isArray(data) || data.length === 0) return null;
    const lat = Number.parseFloat(data[0].lat || '');
    const lng = Number.parseFloat(data[0].lon || '');
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng, displayName: data[0].display_name };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
