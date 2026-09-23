/**
 * Utility Perhitungan Jarak & Geocoding Home Service
 */

// Koordinat Studio Frame Studio (SMK Negeri 4 Kota Malang)
export const STUDIO_COORDINATES = {
  lat: -7.9898343,
  lon: 112.6273107,
  address: 'Jl. Tanimbar No. 22, Kasin, Kec. Klojen, Kota Malang, Jawa Timur 65117',
};

export const MAX_FREE_HOME_SERVICE_KM = 5.0;

/**
 * Menghitung jarak garis lurus antara dua titik latitude/longitude
 * menggunakan rumus Haversine (dikembalikan dalam km, 1 desimal).
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius Bumi dalam km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10;
}

export function isValidLatitude(lat: number): boolean {
  return Number.isFinite(lat) && lat >= -90 && lat <= 90;
}

export function isValidLongitude(lon: number): boolean {
  return Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

export function isValidCustomerCoordinates(lat: number, lon: number): boolean {
  return isValidLatitude(lat) && isValidLongitude(lon);
}

/** Jarak Home Service dari koordinat customer (sumber utama, bukan geocoding alamat). */
export function getHomeServiceDistanceFromCoords(
  customerLat: number,
  customerLon: number
): { distanceKm: number; isWithinRadius: boolean } {
  const distanceKm = calculateHaversineDistance(
    STUDIO_COORDINATES.lat,
    STUDIO_COORDINATES.lon,
    customerLat,
    customerLon
  );
  return {
    distanceKm,
    isWithinRadius: distanceKm <= MAX_FREE_HOME_SERVICE_KM,
  };
}

const HOME_SERVICE_COORD_PATTERN = /Koord:\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/i;

export function parseHomeServiceCoordsFromNote(
  note: string | null | undefined
): { lat: number; lon: number } | null {
  if (!note) return null;
  const match = note.match(HOME_SERVICE_COORD_PATTERN);
  if (!match) return null;
  const lat = parseFloat(match[1]);
  const lon = parseFloat(match[2]);
  if (!isValidCustomerCoordinates(lat, lon)) return null;
  return { lat, lon };
}

export function buildHomeServiceLocationNote(params: {
  distanceKm: number;
  isWithinRadius: boolean;
  lat: number;
  lon: number;
  userNote?: string | null;
}): string {
  const radiusLabel = params.isWithinRadius
    ? 'Gratis <= 5 km'
    : 'Di luar radius 5 km';
  const distText = `Jarak: ${params.distanceKm} km (${radiusLabel})`;
  const coordText = `Koord: ${params.lat},${params.lon}`;
  const userNote = params.userNote?.trim();
  if (userNote) {
    return `${distText} | ${coordText} | Catatan: ${userNote}`;
  }
  return `${distText} | ${coordText}`;
}

export function parseHomeServiceLocationNote(note: string | null | undefined): {
  distanceKm: number | null;
  isWithinRadius: boolean | null;
  coords: { lat: number; lon: number } | null;
} {
  const coords = parseHomeServiceCoordsFromNote(note);
  if (!note) {
    return { distanceKm: null, isWithinRadius: null, coords: null };
  }
  const distMatch = note.match(/Jarak:\s*([\d.]+)\s*km/i);
  const distanceKm = distMatch ? parseFloat(distMatch[1]) : null;
  let isWithinRadius: boolean | null = null;
  if (/Gratis\s*<=\s*5\s*km/i.test(note)) {
    isWithinRadius = true;
  } else if (/Di luar radius 5 km/i.test(note)) {
    isWithinRadius = false;
  } else if (distanceKm !== null) {
    isWithinRadius = distanceKm <= MAX_FREE_HOME_SERVICE_KM;
  }
  return { distanceKm, isWithinRadius, coords };
}

export function googleMapsCoordUrl(lat: number, lon: number): string {
  return `https://www.google.com/maps?q=${lat},${lon}`;
}
