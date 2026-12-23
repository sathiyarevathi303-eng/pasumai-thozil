export type ParsedSearchKind = 'place' | 'pin' | 'coords' | 'survey' | 'invalid_pin' | 'invalid_coords' | 'empty';

export interface ParsedSearchInput {
  raw: string;
  kind: ParsedSearchKind;
  lat?: number;
  lng?: number;
  pinCode?: string;
  hint?: string;
}

export interface GeocodedLocation {
  placeId: string;
  displayName: string;
  name: string;
  village: string;
  taluk: string;
  district: string;
  state: string;
  pinCode: string;
  country: string;
  lat: number;
  lng: number;
  bbox?: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
  sourceType: 'nominatim' | 'coordinates' | 'preset';
  isPinCodeArea: boolean;
  attribution: string;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  label: string;
  lat: number;
  lng: number;
  pinCode?: string;
  district?: string;
  state?: string;
  searchedAt: string;
}

const GEOCODE_CACHE_KEY = 'pasumai_thozhil_geocode_cache_v1';
const SEARCH_HISTORY_KEY = 'pasumai_thozhil_land_search_history_v1';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

let lastNominatimCallAt = 0;

async function waitForNominatimThrottle() {
  const now = Date.now();
  const elapsed = now - lastNominatimCallAt;
  if (elapsed < 1050) {
    await new Promise((resolve) => window.setTimeout(resolve, 1050 - elapsed));
  }
  lastNominatimCallAt = Date.now();
}

function readCache(): Record<string, { ts: number; data: GeocodedLocation[] }> {
  try {
    const raw = localStorage.getItem(GEOCODE_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeCache(key: string, data: GeocodedLocation[]) {
  try {
    const cache = readCache();
    cache[key] = { ts: Date.now(), data };
    const entries = Object.entries(cache)
      .sort((a, b) => b[1].ts - a[1].ts)
      .slice(0, 50);
    localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore quota errors
  }
}

export function loadSearchHistory(): SearchHistoryItem[] {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SearchHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function addSearchHistory(item: Omit<SearchHistoryItem, 'id' | 'searchedAt'>): SearchHistoryItem[] {
  const existing = loadSearchHistory().filter(
    (h) => !(h.label.toLowerCase() === item.label.toLowerCase() && Math.abs(h.lat - item.lat) < 0.001)
  );
  const next: SearchHistoryItem[] = [
    {
      ...item,
      id: `sh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      searchedAt: new Date().toISOString(),
    },
    ...existing,
  ].slice(0, 10);
  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearSearchHistory(): void {
  try {
    localStorage.removeItem(SEARCH_HISTORY_KEY);
  } catch {
    // ignore
  }
}

/**
 * Classifies user search input: coordinates, 6-digit Indian PIN code, survey number pattern, or place/address.
 */
export function parseSearchInput(rawInput: string): ParsedSearchInput {
  const raw = rawInput.trim();
  if (!raw) return { raw, kind: 'empty' };

  // GPS Coordinates: "11.3786, 77.8949" or "11.3786°N 77.8949°E" or "11.3786 77.8949"
  const coordRegex = /^\s*(-?\d+(?:\.\d+)?)\s*°?\s*([NSns])?\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*°?\s*([EWew])?\s*$/;
  const coordMatch = raw.match(coordRegex);
  if (coordMatch) {
    let lat = parseFloat(coordMatch[1]);
    const ns = coordMatch[2]?.toUpperCase();
    let lng = parseFloat(coordMatch[3]);
    const ew = coordMatch[4]?.toUpperCase();
    if (ns === 'S') lat = -Math.abs(lat);
    if (ew === 'W') lng = -Math.abs(lng);
    if (Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { raw, kind: 'coords', lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
    }
    return { raw, kind: 'invalid_coords', hint: 'Latitude must be -90 to 90 and longitude -180 to 180.' };
  }

  // Pure digits: check Indian postal PIN code (6 digits, starts 1-9)
  if (/^\d+$/.test(raw)) {
    if (/^[1-9]\d{5}$/.test(raw)) {
      return { raw, kind: 'pin', pinCode: raw };
    }
    return { raw, kind: 'invalid_pin', hint: 'Indian postal PIN codes must be 6 digits (e.g. 637207).' };
  }

  // Survey number pattern (e.g., "SF 123", "S.No 45/2", "survey 210/1A")
  if (/\b(s\.?\s*no\.?|sf\.?\s*no\.?|survey|subdiv|patta|chitta|சர்வே|புல எண்)\b/i.test(raw)) {
    return {
      raw,
      kind: 'survey',
      hint: 'Use the Survey Number tab to enter State, District, Taluk, Village and Survey details.',
    };
  }

  return { raw, kind: 'place' };
}

function normalizeNominatimItem(item: Record<string, unknown>, isPinCodeArea: boolean): GeocodedLocation {
  const addr = (item.address || {}) as Record<string, string | undefined>;
  const lat = parseFloat(String(item.lat ?? '0'));
  const lng = parseFloat(String(item.lon ?? '0'));
  const bbRaw = Array.isArray(item.boundingbox) ? item.boundingbox.map((v) => parseFloat(String(v))) : null;
  // Nominatim bbox is [southLat, northLat, westLon, eastLon]
  const bbox: [number, number, number, number] | undefined =
    bbRaw && bbRaw.length === 4 && bbRaw.every(Number.isFinite)
      ? [bbRaw[2], bbRaw[0], bbRaw[3], bbRaw[1]]
      : undefined;

  const village =
    addr.village || addr.hamlet || addr.suburb || addr.neighbourhood || addr.town || addr.city || addr.municipality || '';
  const taluk = addr.county || addr.subdistrict || addr.city_district || '';
  const district = addr.state_district || addr.district || addr.county || '';
  const state = addr.state || '';
  const pinCode = addr.postcode || '';
  const country = addr.country || '';

  return {
    placeId: String(item.place_id ?? `${lat}_${lng}`),
    displayName: String(item.display_name || item.name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`),
    name: String(item.name || village || district || `${lat.toFixed(4)}, ${lng.toFixed(4)}`),
    village,
    taluk,
    district,
    state,
    pinCode,
    country,
    lat,
    lng,
    bbox,
    sourceType: 'nominatim',
    isPinCodeArea,
    attribution: '© OpenStreetMap contributors (ODbL)',
  };
}

/**
 * Reverse-geocodes coordinates using OpenStreetMap Nominatim with caching & throttling.
 */
export async function reverseGeocode(lat: number, lng: number): Promise<GeocodedLocation> {
  const cacheKey = `rev:${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cache = readCache();
  const cached = cache[cacheKey];
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS && cached.data[0]) {
    return cached.data[0];
  }

  await waitForNominatimThrottle();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 10000);
  try {
    const url = `${NOMINATIM_BASE}/reverse?lat=${lat.toFixed(6)}&lon=${lng.toFixed(
      6
    )}&format=jsonv2&addressdetails=1`;
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!resp.ok) {
      throw new Error(`Geocoder responded with HTTP ${resp.status}`);
    }
    const json = (await resp.json()) as Record<string, unknown>;
    if (json.error) {
      throw new Error(String(json.error));
    }
    const loc = normalizeNominatimItem(json, false);
    loc.sourceType = 'coordinates';
    loc.lat = lat;
    loc.lng = lng;
    writeCache(cacheKey, [loc]);
    return loc;
  } catch {
    return {
      placeId: `coord_${lat}_${lng}`,
      displayName: `${lat.toFixed(5)}°N, ${lng.toFixed(5)}°E`,
      name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      village: '',
      taluk: '',
      district: '',
      state: '',
      pinCode: '',
      country: '',
      lat,
      lng,
      sourceType: 'coordinates',
      isPinCodeArea: false,
      attribution: 'Direct GPS coordinates (reverse lookup unavailable)',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Searches OpenStreetMap Nominatim for village, town, district, state, address, Indian PIN code, or GPS coordinates.
 */
export async function searchLocations(rawInput: string): Promise<{
  parsed: ParsedSearchInput;
  results: GeocodedLocation[];
  fromCache: boolean;
}> {
  const parsed = parseSearchInput(rawInput);

  if (parsed.kind === 'empty' || parsed.kind === 'invalid_pin' || parsed.kind === 'invalid_coords' || parsed.kind === 'survey') {
    return { parsed, results: [], fromCache: false };
  }

  if (parsed.kind === 'coords' && parsed.lat !== undefined && parsed.lng !== undefined) {
    const loc = await reverseGeocode(parsed.lat, parsed.lng);
    return { parsed, results: [loc], fromCache: false };
  }

  const normalizedKey = `q:${parsed.kind}:${parsed.raw.toLowerCase()}`;
  const cache = readCache();
  const cached = cache[normalizedKey];
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return { parsed, results: cached.data, fromCache: true };
  }

  await waitForNominatimThrottle();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 11000);
  try {
    let url: string;
    if (parsed.kind === 'pin' && parsed.pinCode) {
      url = `${NOMINATIM_BASE}/search?postalcode=${encodeURIComponent(
        parsed.pinCode
      )}&countrycodes=in&format=jsonv2&addressdetails=1&limit=6`;
    } else {
      const q = encodeURIComponent(parsed.raw);
      url = `${NOMINATIM_BASE}/search?q=${q}&countrycodes=in&format=jsonv2&addressdetails=1&limit=6`;
    }

    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (resp.status === 429) {
      throw new Error('Geocoding rate limit reached. Please wait a moment and try again.');
    }
    if (!resp.ok) {
      throw new Error(`Location service responded with status ${resp.status}.`);
    }

    let items = (await resp.json()) as Record<string, unknown>[];

    // Fallback global query if place search inside India returned empty
    if (Array.isArray(items) && items.length === 0 && parsed.kind === 'place') {
      await waitForNominatimThrottle();
      const globalResp = await fetch(
        `${NOMINATIM_BASE}/search?q=${encodeURIComponent(parsed.raw)}&format=jsonv2&addressdetails=1&limit=5`,
        { signal: controller.signal, headers: { Accept: 'application/json' } }
      );
      if (globalResp.ok) {
        items = (await globalResp.json()) as Record<string, unknown>[];
      }
    }

    const results = (Array.isArray(items) ? items : []).map((item) =>
      normalizeNominatimItem(item, parsed.kind === 'pin')
    );

    if (results.length > 0) {
      writeCache(normalizedKey, results);
    }
    return { parsed, results, fromCache: false };
  } finally {
    window.clearTimeout(timer);
  }
}
