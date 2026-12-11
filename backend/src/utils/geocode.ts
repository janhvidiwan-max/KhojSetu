interface KnownLocation {
  keywords: string[];
  lat: number;
  lng: number;
}

const KNOWN_LOCATIONS: KnownLocation[] = [
  { keywords: ['raipur railway', 'raipur station', 'raipur sation', 'raipur jn', 'raipur junction'], lat: 21.2569, lng: 81.6296 },
  { keywords: ['raipur'], lat: 21.2514, lng: 81.6296 },
  { keywords: ['bilaspur'], lat: 22.0697, lng: 82.1391 },
  { keywords: ['durg', 'bhilai'], lat: 21.1938, lng: 81.3509 },
  { keywords: ['new delhi railway', 'paharganj', 'ajmeri gate'], lat: 28.6431, lng: 77.2197 },
  { keywords: ['kashmere gate', 'isbt kashmere'], lat: 28.6675, lng: 77.2291 },
  { keywords: ['anand vihar'], lat: 28.6469, lng: 77.3160 },
  { keywords: ['delhi', 'new delhi'], lat: 28.6139, lng: 77.2090 },
  { keywords: ['noida'], lat: 28.5355, lng: 77.3910 },
  { keywords: ['gurgaon', 'gurugram'], lat: 28.4595, lng: 77.0266 },
  { keywords: ['mumbai', 'dadar', 'bandra', 'andheri', 'csmt'], lat: 19.0760, lng: 72.8777 },
  { keywords: ['pune'], lat: 18.5204, lng: 73.8567 },
  { keywords: ['nagpur'], lat: 21.1458, lng: 79.0882 },
  { keywords: ['bengaluru', 'bangalore'], lat: 12.9716, lng: 77.5946 },
  { keywords: ['hyderabad', 'secunderabad'], lat: 17.3850, lng: 78.4867 },
  { keywords: ['chennai'], lat: 13.0827, lng: 80.2707 },
  { keywords: ['kolkata', 'howrah', 'sealdah'], lat: 22.5726, lng: 88.3639 },
  { keywords: ['jaipur'], lat: 26.9124, lng: 75.7873 },
  { keywords: ['ahmedabad'], lat: 23.0225, lng: 72.5714 },
  { keywords: ['lucknow'], lat: 26.8467, lng: 80.9462 },
  { keywords: ['patna'], lat: 25.5941, lng: 85.1376 },
  { keywords: ['bhopal'], lat: 23.2599, lng: 77.4126 },
  { keywords: ['indore'], lat: 22.7196, lng: 75.8577 },
  { keywords: ['bhubaneswar'], lat: 20.2961, lng: 85.8245 },
  { keywords: ['ranchi'], lat: 23.3441, lng: 85.3096 },
  { keywords: ['guwahati'], lat: 26.1445, lng: 91.7362 },
  { keywords: ['chandigarh'], lat: 30.7333, lng: 76.7794 },
  { keywords: ['kochi', 'ernakulam'], lat: 9.9312, lng: 76.2673 },
];

export function resolveBackendCoordinates(
  location?: string,
  providedLat?: unknown,
  providedLng?: unknown
): { latitude: number; longitude: number } {
  const latNum = typeof providedLat === 'number' ? providedLat : Number(providedLat);
  const lngNum = typeof providedLng === 'number' ? providedLng : Number(providedLng);

  if (
    typeof providedLat !== 'undefined' &&
    typeof providedLng !== 'undefined' &&
    Number.isFinite(latNum) &&
    Number.isFinite(lngNum) &&
    (Math.abs(latNum) > 0.01 || Math.abs(lngNum) > 0.01)
  ) {
    return { latitude: latNum, longitude: lngNum };
  }

  const lower = (location || '').trim().toLowerCase();
  for (const place of KNOWN_LOCATIONS) {
    if (place.keywords.some((kw) => lower.includes(kw))) {
      return { latitude: place.lat, longitude: place.lng };
    }
  }

  return { latitude: 21.1458, longitude: 79.0882 };
}
