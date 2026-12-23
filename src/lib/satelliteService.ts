export interface LatLngPoint {
  lat: number;
  lng: number;
}

export type BoundaryStatus = 'drawn' | 'area_only' | 'survey_unverified';

export interface SavedFarmBoundary {
  id: string;
  name: string;
  points: LatLngPoint[];
  areaAcres: number;
  areaHectares: number;
  center: LatLngPoint;
  savedAt: string;
  village?: string;
  taluk?: string;
  district?: string;
  state?: string;
  pinCode?: string;
  surveyNumber?: string;
  subdivision?: string;
  boundaryStatus?: BoundaryStatus;
  sourceType?: string;
  isCloudSynced?: boolean;
}

export interface SatelliteSnapshot {
  id: string;
  parcelId?: string;
  parcelName: string;
  observedDate: string;
  sceneId?: string;
  cloudCover?: number;
  ndviValue?: number;
  surfaceWetnessPct?: number;
  rootZoneWetnessPct?: number;
  droughtIndicator?: string;
  soilPh?: number;
  soilOrganicCarbon?: number;
  soilTexture?: string;
  notes?: string;
  isCloudSynced?: boolean;
}

export interface DerivedInsight {
  id: string;
  level: 'good' | 'warn' | 'info';
  title: { ta: string; en: string; hi: string };
  detail: { ta: string; en: string; hi: string };
}

export interface Sentinel2Scene {
  id: string;
  datetime: string;
  dateShort: string;
  cloudCover: number;
  platform: string;
  mgrsGrid: string;
  bbox: [number, number, number, number];
  thumbnailUrl?: string;
  visualUrl?: string;
  redBandUrl?: string;
  nirBandUrl?: string;
  sclUrl?: string;
}

export interface NasaMoistureDay {
  date: string; // YYYY-MM-DD
  surfaceWetnessPct: number | null;
  rootZoneWetnessPct: number | null;
  precipMm: number | null;
  tempC: number | null;
}

export interface NasaMoistureResult {
  source: string;
  resolutionNote: string;
  fetchedAt: string;
  startDate: string;
  endDate: string;
  days: NasaMoistureDay[];
  latestSurfacePct: number | null;
  latestRootZonePct: number | null;
  delta7DaySurfacePct: number | null;
  droughtIndicator: 'dry' | 'moderate' | 'moist' | 'saturated' | 'unknown';
}

export interface SoilGridDepthValues {
  depth: string;
  ph: number | null;
  organicCarbonGKg: number | null;
  sandPct: number | null;
  siltPct: number | null;
  clayPct: number | null;
}

export interface SoilGridsResult {
  source: string;
  resolutionNote: string;
  fetchedAt: string;
  depths: SoilGridDepthValues[];
  topsoilTexture: string;
}

const BOUNDARIES_KEY = 'pasumai_thozhil_boundaries_v1';

export function loadSavedBoundaries(): SavedFarmBoundary[] {
  try {
    const raw = localStorage.getItem(BOUNDARIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedFarmBoundary[]) : [];
  } catch {
    return [];
  }
}

export function saveFarmBoundary(boundary: SavedFarmBoundary): SavedFarmBoundary[] {
  const existing = loadSavedBoundaries().filter((b) => b.id !== boundary.id);
  const next = [boundary, ...existing].slice(0, 30);
  try {
    localStorage.setItem(BOUNDARIES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function deleteFarmBoundary(id: string): SavedFarmBoundary[] {
  const next = loadSavedBoundaries().filter((b) => b.id !== id);
  try {
    localStorage.setItem(BOUNDARIES_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

const SNAPSHOTS_KEY = 'pasumai_thozhil_sat_snapshots_v1';

export function loadLocalSnapshots(): SatelliteSnapshot[] {
  try {
    const raw = localStorage.getItem(SNAPSHOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SatelliteSnapshot[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalSnapshot(snapshot: SatelliteSnapshot): SatelliteSnapshot[] {
  const existing = loadLocalSnapshots().filter((s) => s.id !== snapshot.id);
  const next = [snapshot, ...existing].slice(0, 40);
  try {
    localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function deleteLocalSnapshot(id: string): SatelliteSnapshot[] {
  const next = loadLocalSnapshots().filter((s) => s.id !== id);
  try {
    localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

/**
 * Computes approximate polygon area on Earth using spherical excess / projected shoelace.
 * Accurate for farm-scale parcels (sub-acre to thousands of hectares).
 */
export function computePolygonAreaAcres(points: LatLngPoint[]): { acres: number; hectares: number; center: LatLngPoint } {
  if (points.length < 3) {
    const center = points[0] || { lat: 10.787, lng: 79.1378 };
    return { acres: 0, hectares: 0, center };
  }
  const avgLat = points.reduce((s, p) => s + p.lat, 0) / points.length;
  const avgLng = points.reduce((s, p) => s + p.lng, 0) / points.length;
  const rad = Math.PI / 180;
  const metersPerLat = 111320;
  const metersPerLng = 111320 * Math.cos(avgLat * rad);

  let areaSum = 0;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    const x1 = (p1.lng - avgLng) * metersPerLng;
    const y1 = (p1.lat - avgLat) * metersPerLat;
    const x2 = (p2.lng - avgLng) * metersPerLng;
    const y2 = (p2.lat - avgLat) * metersPerLat;
    areaSum += x1 * y2 - x2 * y1;
  }
  const sqMeters = Math.abs(areaSum) / 2;
  const hectares = sqMeters / 10000;
  const acres = sqMeters / 4046.8564224;
  return {
    acres: Number(acres.toFixed(2)),
    hectares: Number(hectares.toFixed(2)),
    center: { lat: Number(avgLat.toFixed(6)), lng: Number(avgLng.toFixed(6)) },
  };
}

export function buildBboxAroundPoint(lat: number, lng: number, halfDeg = 0.04): [number, number, number, number] {
  return [
    Number((lng - halfDeg).toFixed(5)),
    Number((lat - halfDeg).toFixed(5)),
    Number((lng + halfDeg).toFixed(5)),
    Number((lat + halfDeg).toFixed(5)),
  ];
}

export function buildBboxFromPoints(points: LatLngPoint[]): [number, number, number, number] {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  return [
    Number((Math.min(...lngs) - 0.005).toFixed(5)),
    Number((Math.min(...lats) - 0.005).toFixed(5)),
    Number((Math.max(...lngs) + 0.005).toFixed(5)),
    Number((Math.max(...lats) + 0.005).toFixed(5)),
  ];
}

/**
 * Queries real Copernicus Sentinel-2 L2A scene metadata via Element 84 Earth Search STAC API (public, CORS-enabled).
 */
export async function fetchSentinel2Scenes(
  bbox: [number, number, number, number],
  maxCloudCover = 40,
  limit = 10
): Promise<Sentinel2Scene[]> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 14000);
  try {
    const resp = await fetch('https://earth-search.aws.element84.com/v1/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        collections: ['sentinel-2-l2a'],
        bbox,
        limit,
        sortby: [{ field: 'properties.datetime', direction: 'desc' }],
        query: {
          'eo:cloud_cover': { lt: Math.max(1, Math.min(100, maxCloudCover)) },
        },
      }),
    });
    if (!resp.ok) {
      throw new Error(`Sentinel-2 STAC catalog responded with status ${resp.status}.`);
    }
    const data = await resp.json();
    const features = Array.isArray(data?.features) ? data.features : [];
    return features.map((f: Record<string, unknown>) => {
      const props = (f.properties || {}) as Record<string, unknown>;
      const assets = (f.assets || {}) as Record<string, { href?: string }>;
      const dt = String(props.datetime || '');
      return {
        id: String(f.id || 'scene'),
        datetime: dt,
        dateShort: dt ? dt.slice(0, 10) : '—',
        cloudCover: Number((Number(props['eo:cloud_cover'] ?? 0)).toFixed(1)),
        platform: String(props.platform || 'sentinel-2'),
        mgrsGrid: String(props['grid:code'] || '—'),
        bbox: (Array.isArray(f.bbox) && f.bbox.length === 4 ? f.bbox : bbox) as [number, number, number, number],
        thumbnailUrl: assets.thumbnail?.href,
        visualUrl: assets.visual?.href,
        redBandUrl: assets.red?.href,
        nirBandUrl: assets.nir?.href,
        sclUrl: assets.scl?.href,
      };
    });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Queries real NASA POWER Agroclimatology daily soil wetness & rainfall data (public, CORS-enabled).
 * Note: Native NASA SMAP L3/L4 granules (9–36 km) require Earthdata Login server-side.
 * NASA POWER provides coarse ~0.5° × 0.5° (~50 km) satellite/model-assimilated regional estimates.
 */
export async function fetchNasaSoilMoisture(lat: number, lon: number, numDays = 30): Promise<NasaMoistureResult> {
  const end = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000); // allow NASA 3-day processing lag
  const start = new Date(end.getTime() - numDays * 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');
  const startStr = fmt(start);
  const endStr = fmt(end);

  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=GWETTOP,GWETROOT,PRECTOTCORR,T2M&community=AG&longitude=${lon.toFixed(
    4
  )}&latitude=${lat.toFixed(4)}&start=${startStr}&end=${endStr}&format=JSON`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 14000);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) {
      throw new Error(`NASA POWER API responded with status ${resp.status}.`);
    }
    const json = await resp.json();
    const params = json?.properties?.parameter || {};
    const gwetTop = (params.GWETTOP || {}) as Record<string, number>;
    const gwetRoot = (params.GWETROOT || {}) as Record<string, number>;
    const precip = (params.PRECTOTCORR || {}) as Record<string, number>;
    const temp = (params.T2M || {}) as Record<string, number>;

    const keys = Object.keys(gwetTop).sort();
    const cleanPct = (v: number | undefined) =>
      typeof v === 'number' && v >= 0 && v <= 1 ? Number((v * 100).toFixed(1)) : null;
    const cleanVal = (v: number | undefined) =>
      typeof v === 'number' && v > -900 ? Number(v.toFixed(1)) : null;

    const days: NasaMoistureDay[] = keys.map((k) => ({
      date: `${k.slice(0, 4)}-${k.slice(4, 6)}-${k.slice(6, 8)}`,
      surfaceWetnessPct: cleanPct(gwetTop[k]),
      rootZoneWetnessPct: cleanPct(gwetRoot[k]),
      precipMm: cleanVal(precip[k]),
      tempC: cleanVal(temp[k]),
    }));

    const validSurface = days.filter((d) => d.surfaceWetnessPct !== null);
    const validRoot = days.filter((d) => d.rootZoneWetnessPct !== null);
    const latestSurfacePct = validSurface.length ? validSurface[validSurface.length - 1].surfaceWetnessPct : null;
    const latestRootZonePct = validRoot.length ? validRoot[validRoot.length - 1].rootZoneWetnessPct : null;
    const prev7 = validSurface.length > 7 ? validSurface[validSurface.length - 8].surfaceWetnessPct : null;
    const delta7DaySurfacePct =
      latestSurfacePct !== null && prev7 !== null ? Number((latestSurfacePct - prev7).toFixed(1)) : null;

    let droughtIndicator: NasaMoistureResult['droughtIndicator'] = 'unknown';
    if (latestRootZonePct !== null) {
      if (latestRootZonePct < 30) droughtIndicator = 'dry';
      else if (latestRootZonePct < 50) droughtIndicator = 'moderate';
      else if (latestRootZonePct < 75) droughtIndicator = 'moist';
      else droughtIndicator = 'saturated';
    }

    return {
      source: 'NASA POWER Agroclimatology (MERRA-2 / SMAP-informed regional wetness)',
      resolutionNote: 'Coarse ~0.5° × 0.5° (~50 km) regional grid — not field-specific sensor moisture.',
      fetchedAt: new Date().toISOString(),
      startDate: days[0]?.date || start.toISOString().slice(0, 10),
      endDate: days[days.length - 1]?.date || end.toISOString().slice(0, 10),
      days,
      latestSurfacePct,
      latestRootZonePct,
      delta7DaySurfacePct,
      droughtIndicator,
    };
  } finally {
    window.clearTimeout(timer);
  }
}

function classifyUsdaTexture(sand: number | null, silt: number | null, clay: number | null): string {
  if (sand === null || silt === null || clay === null) return 'Unavailable';
  if (clay >= 40 && sand <= 45) return 'Clay';
  if (clay >= 27 && clay < 40 && sand >= 20 && sand <= 45) return 'Clay Loam';
  if (clay >= 20 && clay < 35 && silt < 28 && sand > 45) return 'Sandy Clay Loam';
  if (silt >= 50 && clay < 27) return 'Silt Loam';
  if (sand >= 70 && clay < 15) return 'Sandy / Loamy Sand';
  if (sand >= 52 && clay < 20) return 'Sandy Loam';
  return 'Loam';
}

/**
 * Queries real ISRIC SoilGrids v2.0 REST API (~250 m global modelled soil property estimates).
 */
export async function fetchSoilGrids(lat: number, lon: number): Promise<SoilGridsResult> {
  const url = `https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon.toFixed(
    5
  )}&lat=${lat.toFixed(
    5
  )}&property=phh2o&property=soc&property=sand&property=silt&property=clay&depth=0-5cm&depth=5-15cm&depth=15-30cm&value=mean`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 11000);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) {
      throw new Error(`ISRIC SoilGrids responded with status ${resp.status}.`);
    }
    const data = await resp.json();
    const layers = Array.isArray(data?.properties?.layers) ? data.properties.layers : [];
    const targetDepths = ['0-5cm', '5-15cm', '15-30cm'];

    const readMean = (propName: string, depthLabel: string, divisor: number): number | null => {
      const layer = layers.find((l: { name?: string }) => l.name === propName);
      const d = layer?.depths?.find((dp: { label?: string }) => dp.label === depthLabel);
      const mean = d?.values?.mean;
      return typeof mean === 'number' ? Number((mean / divisor).toFixed(2)) : null;
    };

    const depths: SoilGridDepthValues[] = targetDepths.map((depth) => ({
      depth,
      ph: readMean('phh2o', depth, 10),
      organicCarbonGKg: readMean('soc', depth, 10),
      sandPct: readMean('sand', depth, 10),
      siltPct: readMean('silt', depth, 10),
      clayPct: readMean('clay', depth, 10),
    }));

    const top = depths[0];
    return {
      source: 'ISRIC SoilGrids v2.0 (Global Digital Soil Mapping)',
      resolutionNote: 'Approximate 250 m modelled estimate — NOT a laboratory soil test.',
      fetchedAt: new Date().toISOString(),
      depths,
      topsoilTexture: classifyUsdaTexture(top.sandPct, top.siltPct, top.clayPct),
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function computeNdvi(nir: number, red: number): number | null {
  if (!Number.isFinite(nir) || !Number.isFinite(red) || nir < 0 || red < 0) return null;
  const denom = nir + red;
  if (denom === 0) return null;
  return Number(((nir - red) / denom).toFixed(3));
}

export function interpretNdvi(ndvi: number): {
  band: 'water_bare' | 'sparse' | 'moderate' | 'dense';
  color: string;
  label: { ta: string; en: string; hi: string };
} {
  if (ndvi < 0.15) {
    return {
      band: 'water_bare',
      color: '#b45309',
      label: {
        ta: 'தரிசு / நீர் / மிகக் குறைந்த பசுமை',
        en: 'Water, bare soil, or rock',
        hi: 'जल, खाली मिट्टी या चट्टान',
      },
    };
  }
  if (ndvi < 0.35) {
    return {
      band: 'sparse',
      color: '#ca8a04',
      label: {
        ta: 'குறைந்த தாவர வளர்ச்சி / அழுத்தக் குறிப்பு',
        en: 'Sparse vegetation / early stage or stress',
        hi: 'कम वनस्पति / प्रारंभिक अवस्था या तनाव',
      },
    };
  }
  if (ndvi < 0.6) {
    return {
      band: 'moderate',
      color: '#65a30d',
      label: {
        ta: 'மிதமான பயிர் பசுமை',
        en: 'Moderate canopy greenness',
        hi: 'मध्यम फसल हरियाली',
      },
    };
  }
  return {
    band: 'dense',
    color: '#15803d',
    label: {
      ta: 'அடர்த்தியான ஆரோக்கியமான பயிர் பசுமை',
      en: 'Dense, vigorous green canopy',
      hi: 'घनी, स्वस्थ हरी फसल',
    },
  };
}

/**
 * Generates deterministic, strictly observation-backed insights without fabricating missing metrics.
 */
export function deriveAgriculturalInsights(params: {
  boundaryStatus: BoundaryStatus;
  areaAcres: number;
  scenes: Sentinel2Scene[];
  currNdvi: number | null;
  prevNdvi: number | null;
  nasa: NasaMoistureResult | null;
  soil: SoilGridsResult | null;
  soilError: string | null;
}): DerivedInsight[] {
  const insights: DerivedInsight[] = [];

  // Boundary verification status
  if (params.boundaryStatus !== 'drawn') {
    insights.push({
      id: 'boundary-needed',
      level: 'info',
      title: {
        ta: 'பண்ணை எல்லையை வரைந்து உறுதிப்படுத்தவும்',
        en: 'Draw & confirm exact farm boundary',
        hi: 'खेत की सटीक सीमा बनाएं और पुष्टि करें',
      },
      detail: {
        ta: 'தேர்ந்தெடுக்கப்பட்ட இடம் பொதுவான பகுதியைக் காட்டுகிறது (PIN / கிராமம் / சர்வே எண் சரிபார்க்கப்படவில்லை). துல்லியமான பரப்பளவுக்கு வரைபடத்தில் எல்லையை வரையவும்.',
        en: 'The current selection marks a general area (not an exact verified parcel). Draw your farm polygon on the satellite map to calculate exact area.',
        hi: 'वर्तमान चयन केवल सामान्य क्षेत्र दिखाता है। सटीक क्षेत्रफल के लिए मानचित्र पर खेत की सीमा बनाएं।',
      },
    });
  } else if (params.areaAcres > 0) {
    insights.push({
      id: 'boundary-ok',
      level: 'good',
      title: {
        ta: `எல்லை பதிவு செய்யப்பட்டது (${params.areaAcres} ஏக்கர்)`,
        en: `Farm boundary defined (${params.areaAcres} acres)`,
        hi: `खेत सीमा निर्धारित (${params.areaAcres} एकड़)`,
      },
      detail: {
        ta: 'நீங்கள் வரைந்த எல்லை அடிப்படையில் செயற்கைக்கோள் காட்சிகள் மற்றும் பரப்பளவு கணக்கிடப்பட்டது.',
        en: 'Sentinel-2 queries and area estimates are anchored to your user-drawn polygon.',
        hi: 'Sentinel-2 खोज और क्षेत्रफल आपके द्वारा बनाई गई सीमा पर आधारित हैं।',
      },
    });
  }

  // Sentinel-2 cloud / observation availability
  if (params.scenes.length > 0) {
    const latest = params.scenes[0];
    if (latest.cloudCover <= 20) {
      insights.push({
        id: 'scene-clear',
        level: 'good',
        title: {
          ta: `தெளிவான Sentinel-2 காட்சி (${latest.dateShort})`,
          en: `Clear Sentinel-2 pass (${latest.dateShort})`,
          hi: `स्पष्ट Sentinel-2 दृश्य (${latest.dateShort})`,
        },
        detail: {
          ta: `மேகமூட்டம் ${latest.cloudCover}% மட்டுமே. B04 (Red) மற்றும் B08 (NIR) அலைவரிசை இணைப்புகள் ஆய்வு செய்யத் தயாராக உள்ளன.`,
          en: `Cloud cover is only ${latest.cloudCover}%. B04 (Red) and B08 (NIR) bands are ready for canopy inspection.`,
          hi: `बादल आवरण केवल ${latest.cloudCover}% है। B04 और B08 बैंड निरीक्षण हेतु उपलब्ध हैं।`,
        },
      });
    } else {
      insights.push({
        id: 'scene-cloudy',
        level: 'warn',
        title: {
          ta: `அதிக மேகமூட்டம் (${latest.cloudCover}%)`,
          en: `Moderate-to-high cloud cover (${latest.cloudCover}%)`,
          hi: `अधिक बादल आवरण (${latest.cloudCover}%)`,
        },
        detail: {
          ta: 'மேகங்கள் தாவர குறியீட்டை மறைக்கலாம். குறைந்த மேகமூட்டம் உள்ள முந்தைய காட்சியைத் தேர்ந்தெடுத்து ஒப்பிடவும்.',
          en: 'Clouds can obscure crop reflectance. Select an older low-cloud scene from the list for clearer inspection.',
          hi: 'बादल फसल परावर्तन को छिपा सकते हैं। कम बादल वाले पुराने दृश्य की तुलना करें।',
        },
      });
    }
  } else {
    insights.push({
      id: 'scene-missing',
      level: 'info',
      title: {
        ta: 'Sentinel-2 காட்சி தகவல் இல்லை',
        en: 'Sentinel-2 scenes unavailable',
        hi: 'Sentinel-2 दृश्य उपलब्ध नहीं',
      },
      detail: {
        ta: 'மேகமூட்ட வரம்பை அதிகரித்து மீண்டும் தேடவும்.',
        en: 'No scenes matched the current cloud filter. Increase the cloud cover threshold and reload.',
        hi: 'वर्तमान बादल सीमा में कोई दृश्य नहीं मिला। सीमा बढ़ाकर पुनः प्रयास करें।',
      },
    });
  }

  // NDVI trend
  if (params.currNdvi !== null && params.prevNdvi !== null) {
    const delta = Number((params.currNdvi - params.prevNdvi).toFixed(3));
    if (delta < -0.08) {
      insights.push({
        id: 'ndvi-drop',
        level: 'warn',
        title: {
          ta: `பசுமை குறியீடு குறைந்துள்ளது (${delta})`,
          en: `Declining NDVI detected (${delta})`,
          hi: `NDVI में गिरावट (${delta})`,
        },
        detail: {
          ta: 'நீர் பற்றாக்குறை, பூச்சி தாக்குதல் அல்லது ஊட்டச்சத்து குறைபாடு இருக்கலாம். நேரடியாக வயலைப் பார்வையிட்டு இலைகளைச் சரிபார்க்கவும்.',
          en: 'Drop exceeds -0.08 between readings. Inspect the field on foot for moisture stress, yellowing, pest damage, or recent harvest.',
          hi: 'रीडिंग में -0.08 से अधिक गिरावट। नमी तनाव, कीट क्षति या कटाई हेतु खेत का प्रत्यक्ष निरीक्षण करें।',
        },
      });
    } else if (delta > 0.08) {
      insights.push({
        id: 'ndvi-rise',
        level: 'good',
        title: {
          ta: `பசுமை குறியீடு உயர்ந்துள்ளது (+${delta})`,
          en: `Improving canopy greenness (+${delta})`,
          hi: `फसल हरियाली में सुधार (+${delta})`,
        },
        detail: {
          ta: 'பயிர் வளர்ச்சி அல்லது இலை அடர்த்தி முந்தைய மதிப்பை விட மேம்பட்டுள்ளது.',
          en: 'User-computed NDVI increased compared to the previous reading, indicating denser green canopy.',
          hi: 'पिछली रीडिंग की तुलना में NDVI बढ़ा है।',
        },
      });
    }
  } else if (params.currNdvi !== null && params.currNdvi < 0.25) {
    insights.push({
      id: 'ndvi-low',
      level: 'warn',
      title: {
        ta: `குறைந்த NDVI மதிப்பு (${params.currNdvi})`,
        en: `Low NDVI value (${params.currNdvi})`,
        hi: `कम NDVI मान (${params.currNdvi})`,
      },
      detail: {
        ta: 'தரிசு மண், ஆரம்ப வளர்ச்சி நிலை அல்லது பயிர் அழுத்தத்தைக் குறிக்கலாம். வயலில் ஈரப்பதம் மற்றும் முளைப்பைச் சரிபார்க்கவும்.',
        en: 'May indicate bare soil, early emergence, or canopy stress. Walk the field to inspect soil moisture and crop stand.',
        hi: 'यह खाली मिट्टी, प्रारंभिक अवस्था या तनाव का संकेत हो सकता है।',
      },
    });
  }

  // NASA moisture stress
  if (params.nasa) {
    if (params.nasa.droughtIndicator === 'dry') {
      insights.push({
        id: 'nasa-dry',
        level: 'warn',
        title: {
          ta: `பிராந்திய வறட்சி எச்சரிக்கை (${params.nasa.latestRootZonePct ?? '—'}%)`,
          en: `Regional dry soil signal (${params.nasa.latestRootZonePct ?? '—'}%)`,
          hi: `क्षेत्रीय शुष्क मिट्टी संकेत (${params.nasa.latestRootZonePct ?? '—'}%)`,
        },
        detail: {
          ta: 'NASA ~50 கிமீ பிராந்திய மதிப்பீட்டில் வேர்ப்பகுதி ஈரப்பதம் குறைவாக உள்ளது. உங்கள் வயலில் நேரடி மண் ஈரப்பதத்தைச் சரிபார்க்கவும்.',
          en: 'Coarse ~50 km NASA regional grid shows low root-zone wetness. Check local soil moisture directly before scheduling irrigation.',
          hi: 'NASA ~50 किमी ग्रिड में जड़-क्षेत्र नमी कम है। सिंचाई से पहले खेत की मिट्टी जांचें।',
        },
      });
    } else if (params.nasa.delta7DaySurfacePct !== null && params.nasa.delta7DaySurfacePct <= -8) {
      insights.push({
        id: 'nasa-drop',
        level: 'warn',
        title: {
          ta: `7 நாட்களில் மேற்பரப்பு ஈரப்பதம் குறைவு (${params.nasa.delta7DaySurfacePct}%)`,
          en: `Rapid 7-day drying trend (${params.nasa.delta7DaySurfacePct}%)`,
          hi: `7 दिन में नमी में तेज़ गिरावट (${params.nasa.delta7DaySurfacePct}%)`,
        },
        detail: {
          ta: 'கடந்த வாரத்துடன் ஒப்பிடும்போது பிராந்திய ஈரப்பதம் குறைந்துள்ளது. நீர் மேலாண்மையைத் திட்டமிடவும்.',
          en: 'Regional surface wetness fell sharply over the past week. Inspect topsoil moisture and plan irrigation carefully.',
          hi: 'पिछले सप्ताह में क्षेत्रीय नमी तेज़ी से घटी है।',
        },
      });
    } else if (params.nasa.latestRootZonePct !== null) {
      insights.push({
        id: 'nasa-ok',
        level: 'good',
        title: {
          ta: `NASA பிராந்திய ஈரப்பதம்: ${params.nasa.latestRootZonePct}%`,
          en: `NASA regional root-zone wetness: ${params.nasa.latestRootZonePct}%`,
          hi: `NASA क्षेत्रीय जड़ नमी: ${params.nasa.latestRootZonePct}%`,
        },
        detail: {
          ta: 'குறிப்பு: இது ~50 கிமீ பிராந்திய மதிப்பீடு மட்டுமே — தனிப்பட்ட வயல் சென்சார் அளவு அல்ல.',
          en: 'Note: coarse ~50 km regional estimate only — confirm moisture at root depth inside your field.',
          hi: 'नोट: यह केवल ~50 किमी क्षेत्रीय अनुमान है — खेत में सीधे नमी जांचें।',
        },
      });
    }
  }

  // ISRIC SoilGrids insight
  if (params.soil && params.soil.depths[0]) {
    const top = params.soil.depths[0];
    if (top.ph !== null) {
      const phNote =
        top.ph < 5.8
          ? { ta: 'சற்று அமிலத்தன்மை', en: 'moderately acidic', hi: 'थोड़ी अम्लीय' }
          : top.ph > 8.0
          ? { ta: 'சற்று காரத்தன்மை', en: 'moderately alkaline', hi: 'थोड़ी क्षारीय' }
          : { ta: 'சமநிலையான pH', en: 'near-neutral pH', hi: 'संतुलित pH' };
      insights.push({
        id: 'soil-ph',
        level: top.ph < 5.8 || top.ph > 8.0 ? 'warn' : 'info',
        title: {
          ta: `SoilGrids pH மதிப்பீடு: ${top.ph} (${phNote.ta})`,
          en: `SoilGrids topsoil pH ~${top.ph} (${phNote.en})`,
          hi: `SoilGrids ऊपरी मिट्टी pH ~${top.ph} (${phNote.hi})`,
        },
        detail: {
          ta: `கணித்த மண் வகை: ${params.soil.topsoilTexture}. இது ~250 மீ மாதிரி மதிப்பீடு மட்டுமே; உர மேலாண்மைக்கு முன் ஆய்வகப் பரிசோதனை செய்யவும்.`,
          en: `Estimated texture: ${params.soil.topsoilTexture}. Modelled ~250 m estimate — verify NPK/pH via an accredited soil testing lab before fertilizing.`,
          hi: `अनुमानित मिट्टी बनावट: ${params.soil.topsoilTexture}। यह ~250 मी मॉडल अनुमान है; लैब परीक्षण से पुष्टि करें।`,
        },
      });
    }
  } else if (params.soilError) {
    insights.push({
      id: 'soil-missing',
      level: 'info',
      title: {
        ta: 'SoilGrids தரவு தற்போது கிடைக்கவில்லை',
        en: 'ISRIC SoilGrids data unavailable',
        hi: 'ISRIC SoilGrids डेटा उपलब्ध नहीं',
      },
      detail: {
        ta: 'மண் மதிப்பு எதுவும் பொய்யாக உருவாக்கப்படவில்லை. பின்னர் மீண்டும் முயற்சிக்கவும் அல்லது ஆய்வக மண் அறிக்கையை Soil Health பகுப்பில் பதிவேற்றவும்.',
        en: 'No soil estimates were fabricated. Retry later or enter your laboratory soil test in the Soil Health Analyzer module.',
        hi: 'कोई नकली मिट्टी डेटा नहीं बनाया गया। बाद में पुनः प्रयास करें या लैब रिपोर्ट दर्ज करें।',
      },
    });
  }

  return insights;
}
