import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CloudRain,
  Coins,
  Droplets,
  FlaskConical,
  Loader2,
  MapPin,
  RefreshCw,
  Satellite,
  Search,
  Sprout,
  Thermometer,
  TrendingUp,
  X,
} from 'lucide-react';
import { Language, WeatherResponse } from '../../types';
import { APP_ASSETS, TN_PRESET_LOCATIONS } from '../../lib/assets';
import { GeocodedLocation, searchLocations } from '../../lib/geocodingService';

interface AutoContextResponse {
  lat: number;
  lon: number;
  location: { village: string; district: string; state: string; displayName: string };
  weather: {
    tempC: number | null;
    humidityPct: number | null;
    windKmh: number | null;
    soilMoistureTopM3: number | null;
    soilMoistureSubM3: number | null;
    rain7dMm: number;
    et07dMm: number;
    rainProbMaxPct: number;
    tempMaxC: number | null;
    tempMinC: number | null;
  } | null;
  nasa: {
    latestSurfacePct: number | null;
    latestRootZonePct: number | null;
    rainfall30dMm: number | null;
    avgTemp30dC: number | null;
    avgHumidity30dPct: number | null;
    waterStress: string;
    resolutionNote: string;
  } | null;
  soil: {
    ph: number | null;
    organicCarbonGKg: number | null;
    clayPct: number | null;
    sandPct: number | null;
    siltPct: number | null;
    topsoilTexture: string;
    resolutionNote: string;
  } | null;
  sentinel: {
    available: boolean;
    sceneId?: string;
    dateShort?: string;
    cloudCoverPct?: number | null;
    gridCode?: string;
    thumbnailUrl?: string | null;
    ndviStatus?: string;
    ndviNote?: string;
    note?: string;
  } | null;
  sources: string[];
  warnings: string[];
  fetchedAt: string;
  cached?: boolean;
}

interface SmartCropRecommendation {
  cropName: string;
  cropKey: string;
  category: string;
  suitabilityScore: number;
  soilSuitability: string;
  waterRequirement: string;
  weatherSuitability: string;
  bestSowingSeason: string;
  expectedHarvestPeriod: string;
  estimatedCultivationCost: string;
  potentialProfitRange: string;
  simpleExplanation: string;
}

interface SmartAdvisorResponse {
  overallOutlook: string;
  recommendations: SmartCropRecommendation[];
  generatedAt?: string;
  disclaimer?: string;
}

function getCropImage(cropKey: string, category: string): string {
  const k = cropKey.toLowerCase();
  if (k === 'paddy' || k === 'millet' || k === 'sugarcane') return APP_ASSETS.cropPaddy;
  if (k === 'tomato' || k === 'onion' || k === 'chilli') return APP_ASSETS.cropTomato;
  if (k === 'banana') return APP_ASSETS.cropBanana;
  if (k === 'groundnut' || k === 'pulses') return APP_ASSETS.cropPulses;
  if (k === 'turmeric') return APP_ASSETS.cropTurmeric;
  if (category === 'Fruits') return APP_ASSETS.cropBanana;
  if (category === 'Pulses') return APP_ASSETS.cropPulses;
  if (category === 'Spices') return APP_ASSETS.cropTurmeric;
  if (category === 'Vegetables') return APP_ASSETS.cropTomato;
  return APP_ASSETS.heroFarm;
}

export function CropAdvisorModule({
  lang,
  weather,
  savedCoords,
  onLocationChange,
}: {
  lang: Language;
  weather: WeatherResponse | null;
  savedCoords?: { lat: number; lon: number; isManual: boolean; label?: string } | null;
  onLocationChange?: (lat: number, lon: number, label: string | undefined, isManual: boolean) => void;
}) {
  const [coords, setCoords] = useState<{ lat: number; lon: number; manualLabel?: string } | null>(() =>
    savedCoords ? { lat: savedCoords.lat, lon: savedCoords.lon, manualLabel: savedCoords.label } : null
  );
  const [gpsState, setGpsState] = useState<'detecting' | 'ready' | 'fallback'>(
    savedCoords || weather?.location.lat ? 'ready' : 'detecting'
  );

  const [contextLoading, setContextLoading] = useState(false);
  const [contextError, setContextError] = useState<string | null>(null);
  const [ctx, setCtx] = useState<AutoContextResponse | null>(null);

  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);
  const [advisor, setAdvisor] = useState<SmartAdvisorResponse | null>(null);

  // Manual location search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<GeocodedLocation[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  const runAdvisor = useCallback(
    async (c: AutoContextResponse, manualLabel?: string) => {
      setAdvisorLoading(true);
      setAdvisorError(null);
      try {
        const weatherSummary = c.weather
          ? `Temp ${c.weather.tempC ?? 'NA'}°C (${c.weather.tempMinC ?? 'NA'}–${c.weather.tempMaxC ?? 'NA'}°C), humidity ${c.weather.humidityPct ?? 'NA'}%, 7-day forecast rain ${c.weather.rain7dMm}mm (max prob ${c.weather.rainProbMaxPct}%), ET0 ${c.weather.et07dMm}mm.`
          : 'Live weather unavailable.';
        const moistureSummary = c.nasa
          ? `NASA surface wetness ${c.nasa.latestSurfacePct ?? 'NA'}%, root-zone wetness ${c.nasa.latestRootZonePct ?? 'NA'}%, 30-day rainfall ${c.nasa.rainfall30dMm ?? 'NA'}mm, water stress: ${c.nasa.waterStress} (coarse ~50km estimate).`
          : 'NASA regional wetness unavailable.';
        const soilSummary = c.soil
          ? `ISRIC SoilGrids topsoil (~250m modeled): pH ${c.soil.ph ?? 'NA'}, texture ${c.soil.topsoilTexture}, organic carbon ${c.soil.organicCarbonGKg ?? 'NA'} g/kg, clay ${c.soil.clayPct ?? 'NA'}%, sand ${c.soil.sandPct ?? 'NA'}%.`
          : 'SoilGrids estimate unavailable.';
        const sentinelSummary = c.sentinel?.available
          ? `Sentinel-2 L2A scene ${c.sentinel.dateShort}, cloud cover ${c.sentinel.cloudCoverPct ?? 'NA'}% (no pixel NDVI synthesized).`
          : 'No recent clear Sentinel-2 scene available.';

        const resp = await fetch('/api/smart-crop-advisor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: lang,
            locationLabel: manualLabel || c.location.displayName,
            village: c.location.village,
            district: c.location.district,
            state: c.location.state,
            lat: c.lat,
            lon: c.lon,
            weatherSummary,
            moistureSummary,
            soilSummary,
            sentinelSummary,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Unable to generate recommendations.');
        setAdvisor(data as SmartAdvisorResponse);
      } catch (err) {
        setAdvisorError(
          err instanceof Error
            ? err.message
            : lang === 'ta'
            ? 'AI பயிர் பரிந்துரை பெற முடியவில்லை.'
            : 'Unable to generate crop recommendations.'
        );
      } finally {
        setAdvisorLoading(false);
      }
    },
    [lang]
  );

  const loadForCoords = useCallback(
    async (lat: number, lon: number, manualLabel?: string, forceRefresh = false) => {
      setCoords({ lat, lon, manualLabel });
      setContextLoading(true);
      setContextError(null);
      setAdvisor(null);
      setAdvisorError(null);
      try {
        const resp = await fetch(
          `/api/auto-crop-context?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}${
            forceRefresh ? '&refresh=1' : ''
          }`
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Unable to load satellite and weather data.');
        const loaded = data as AutoContextResponse;
        setCtx(loaded);
        await runAdvisor(loaded, manualLabel);
      } catch (err) {
        setContextError(
          err instanceof Error
            ? err.message
            : lang === 'ta'
            ? 'செயற்கைக்கோள் / வானிலை தரவைப் பெற முடியவில்லை.'
            : 'Unable to load satellite and weather data.'
        );
      } finally {
        setContextLoading(false);
      }
    },
    [lang, runAdvisor]
  );

  const detectGps = useCallback(() => {
    setGpsState('detecting');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsState('fallback');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsState('ready');
        onLocationChange?.(pos.coords.latitude, pos.coords.longitude, undefined, false);
        void loadForCoords(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setGpsState('fallback');
        // Fall back to saved app/weather location if available
        if (savedCoords) {
          void loadForCoords(savedCoords.lat, savedCoords.lon, savedCoords.label);
        } else if (weather?.location.lat && weather?.location.lon) {
          void loadForCoords(weather.location.lat, weather.location.lon, weather.location.placeName);
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, [loadForCoords, onLocationChange, savedCoords, weather]);

  useEffect(() => {
    // Always reuse the saved app-wide Current Location / Live GPS on entry without re-prompting
    if (savedCoords) {
      setGpsState('ready');
      void loadForCoords(savedCoords.lat, savedCoords.lon, savedCoords.label);
    } else if (weather?.location.lat && weather?.location.lon) {
      setGpsState('ready');
      void loadForCoords(weather.location.lat, weather.location.lon, weather.location.placeName);
    } else {
      detectGps();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleManualSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchLoading(true);
    setSearchError(null);
    setShowSearchResults(true);
    try {
      const { parsed, results } = await searchLocations(q);
      if (parsed.kind === 'invalid_pin' || parsed.kind === 'invalid_coords') {
        setSearchResults([]);
        setSearchError(
          parsed.hint ||
            (lang === 'ta'
              ? 'சரியான இடப் பெயர், 6 இலக்க அஞ்சல் குறியீடு அல்லது GPS ஆயங்களை உள்ளிடவும்.'
              : 'Enter a valid village/district name, 6-digit PIN code, or GPS coordinates.')
        );
        return;
      }
      if (parsed.kind === 'survey') {
        setSearchResults([]);
        setSearchError(
          lang === 'ta'
            ? 'கிராமம், நகரம், மாவட்டம், 6 இலக்க அஞ்சல் குறியீடு அல்லது GPS ஆயங்கள் மூலம் தேடவும்.'
            : 'Search by village, town, district, 6-digit PIN code, or GPS coordinates.'
        );
        return;
      }
      if (results.length === 0) {
        setSearchResults([]);
        setSearchError(
          lang === 'ta'
            ? 'இருப்பிடம் கிடைக்கவில்லை. வேறு கிராமம், மாவட்டம் அல்லது அஞ்சல் குறியீட்டை முயலவும்.'
            : 'No matching location found. Try another village, district, or PIN code.'
        );
        return;
      }
      setSearchResults(results);
    } catch (err) {
      setSearchResults([]);
      setSearchError(
        err instanceof Error
          ? err.message
          : lang === 'ta'
          ? 'இருப்பிடம் தேட முடியவில்லை. மீண்டும் முயலவும்.'
          : 'Unable to search location. Please try again.'
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectSearchResult = (loc: GeocodedLocation) => {
    const shortLabel = [loc.village || loc.name, loc.district, loc.state]
      .filter(Boolean)
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .join(', ');
    const finalLabel = shortLabel || loc.displayName;
    setGpsState('ready');
    setSearchQuery(finalLabel);
    setShowSearchResults(false);
    setSearchResults([]);
    setSearchError(null);
    setShowPresets(false);
    onLocationChange?.(loc.lat, loc.lng, finalLabel, true);
    void loadForCoords(loc.lat, loc.lng, finalLabel);
  };

  const waterStressLabel = (s?: string) => {
    if (s === 'high') return lang === 'ta' ? 'அதிக வறட்சி அழுத்தம்' : 'High water stress';
    if (s === 'moderate') return lang === 'ta' ? 'மிதமான நீர் அழுத்தம்' : 'Moderate stress';
    if (s === 'low') return lang === 'ta' ? 'சீரான ஈரப்பதம்' : 'Healthy moisture';
    if (s === 'excess_moisture') return lang === 'ta' ? 'அதிக ஈரப்பதம்' : 'Excess moisture';
    return lang === 'ta' ? 'தகவல் இல்லை' : 'Unavailable';
  };

  return (
    <div className="space-y-5">
      {/* Header & Location Bar */}
      <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-forest-950 flex items-center gap-2">
              <Sprout className="h-5 w-5 text-leaf-600" />
              <span>
                {lang === 'ta'
                  ? 'தானியங்கி செயற்கைக்கோள் பயிர் ஆலோசகர்'
                  : 'Automatic Satellite Smart Crop Advisor'}
              </span>
            </h2>
            <p className="mt-1 text-xs text-forest-900/70">
              {lang === 'ta'
                ? 'உங்கள் இருப்பிடம், வானிலை, மழை மற்றும் செயற்கைக்கோள் ஈரப்பதத்தைத் தானாக ஆய்வு செய்து சிறந்த 3 பயிர்களைப் பரிந்துரைக்கிறது.'
                : 'Automatically detects your location, analyzes live weather and satellite datasets, and recommends the best 3 crops.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                coords
                  ? void loadForCoords(coords.lat, coords.lon, coords.manualLabel, true)
                  : detectGps()
              }
              disabled={contextLoading || advisorLoading}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-mint-50 px-3.5 text-xs font-semibold text-forest-900 hover:bg-mint-100 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${contextLoading || advisorLoading ? 'animate-spin' : ''}`} />
              <span>{lang === 'ta' ? 'புதுப்பி' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={detectGps}
              disabled={contextLoading}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-forest-900 px-3.5 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? 'GPS இருப்பிடம்' : 'Detect GPS'}</span>
            </button>
          </div>
        </div>

        {/* Detected Location Display */}
        <div className="rounded-2xl bg-mint-50/75 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-leaf-700 shrink-0" />
            <span className="font-bold text-forest-950">
              {gpsState === 'detecting' && !ctx
                ? lang === 'ta'
                  ? 'GPS இருப்பிடம் கண்டறியப்படுகிறது...'
                  : 'Detecting your GPS location...'
                : coords?.manualLabel || ctx?.location.displayName || (lang === 'ta' ? 'இருப்பிடத்தைத் தேர்ந்தெடுக்கவும்' : 'Select a location below')}
            </span>
          </div>
          {ctx?.fetchedAt && (
            <span className="text-[11px] text-forest-900/60 tabular-nums">
              {lang === 'ta' ? 'புதுப்பிக்கப்பட்டது:' : 'Updated:'}{' '}
              {new Date(ctx.fetchedAt).toLocaleTimeString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
              {ctx.cached ? (lang === 'ta' ? ' · சேமிப்பு' : ' · cached') : ''}
            </span>
          )}
        </div>

        {/* Manual Location Search Bar (Always Available) */}
        <div className="space-y-2">
          <form onSubmit={handleManualSearch} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-forest-900/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (!e.target.value.trim()) {
                    setShowSearchResults(false);
                    setSearchResults([]);
                    setSearchError(null);
                  }
                }}
                placeholder={
                  lang === 'ta'
                    ? 'கிராமம், மாவட்டம், மாநிலம், அஞ்சல் குறியீடு அல்லது GPS தேடவும்...'
                    : 'Search village, district, state, PIN code, or GPS coordinates...'
                }
                aria-label={lang === 'ta' ? 'இருப்பிடத்தைத் தேடுக' : 'Search location'}
                className="w-full min-h-[40px] rounded-xl bg-white border border-forest-900/15 pl-10 pr-9 text-xs text-forest-950 placeholder:text-forest-900/45 focus:border-leaf-600 focus:outline-none focus:ring-2 focus:ring-leaf-600/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                    setSearchError(null);
                    setShowSearchResults(false);
                  }}
                  aria-label={lang === 'ta' ? 'அழிக்க' : 'Clear search'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-forest-900/45 hover:text-forest-950 hover:bg-mint-50 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={searchLoading || !searchQuery.trim()}
                className="inline-flex min-h-[40px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-leaf-700 px-4 text-xs font-semibold text-white hover:bg-leaf-800 disabled:opacity-55 cursor-pointer"
              >
                {searchLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
                <span>{lang === 'ta' ? 'தேடு' : 'Search'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPresets((v) => !v)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-mint-50 border border-forest-900/10 px-3 text-xs font-semibold text-forest-900 hover:bg-mint-100 cursor-pointer whitespace-nowrap"
              >
                {lang === 'ta' ? 'மாவட்டங்கள்' : 'Districts'}
              </button>
            </div>
          </form>

          {searchError && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2">
              {searchError}
            </p>
          )}

          {showSearchResults && searchResults.length > 0 && (
            <div className="rounded-2xl border border-forest-900/12 bg-white divide-y divide-forest-900/8 overflow-hidden shadow-sm">
              {searchResults.map((loc) => {
                const sub = [loc.district, loc.state, loc.pinCode].filter(Boolean).join(', ');
                return (
                  <button
                    key={loc.placeId}
                    type="button"
                    onClick={() => handleSelectSearchResult(loc)}
                    className="w-full px-4 py-2.5 text-left hover:bg-mint-50/80 transition flex items-start gap-2.5 cursor-pointer"
                  >
                    <MapPin className="h-4 w-4 text-leaf-700 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-forest-950 truncate">
                        {loc.village || loc.name}
                      </p>
                      <p className="text-[11px] text-forest-900/65 truncate">
                        {sub || loc.displayName}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick District Presets */}
        {(showPresets || gpsState === 'fallback' || !ctx) && (
          <div className="space-y-2">
            <p className="text-xs text-forest-900/70">
              {gpsState === 'fallback'
                ? lang === 'ta'
                  ? 'GPS கிடைக்கவில்லை என்றால், கீழே உள்ள மாவட்டத்தைத் தேர்ந்தெடுக்கவும்:'
                  : 'GPS unavailable — choose your nearest district manually:'
                : lang === 'ta'
                ? 'அல்லது மாவட்டத்தை விரைவாகத் தேர்ந்தெடுக்கவும்:'
                : 'Or quickly select a district:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {TN_PRESET_LOCATIONS.map((city) => {
                const cityName = (city.name as Record<string, string>)[lang] || city.name.en;
                return (
                  <button
                    key={city.key}
                    type="button"
                    onClick={() => {
                      setShowPresets(false);
                      setShowSearchResults(false);
                      setSearchQuery(cityName);
                      onLocationChange?.(city.lat, city.lon, cityName, true);
                      void loadForCoords(city.lat, city.lon, cityName);
                    }}
                    className="min-h-[36px] rounded-xl bg-white border border-forest-900/12 px-3 text-xs font-medium text-forest-950 hover:bg-forest-900 hover:text-white transition cursor-pointer"
                  >
                    {cityName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {contextError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-900 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{contextError}</span>
          </div>
        )}
      </section>

      {/* Loading Environmental Data */}
      {contextLoading && (
        <div className="soft-card rounded-3xl p-8 text-center space-y-2">
          <Loader2 className="h-7 w-7 animate-spin mx-auto text-leaf-600" />
          <p className="text-sm font-semibold text-forest-950">
            {lang === 'ta'
              ? 'செயற்கைக்கோள், மண் ஈரப்பதம் & வானிலை தரவுகள் பகுப்பாய்வு செய்யப்படுகின்றன...'
              : 'Analyzing satellite, weather, and modeled soil datasets...'}
          </p>
        </div>
      )}

      {/* Environmental & Satellite Snapshot Cards */}
      {ctx && !contextLoading && (
        <section className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Weather */}
            <div className="soft-card-sm rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-forest-900/65 flex items-center gap-1.5">
                <Thermometer className="h-4 w-4 text-amber-600" />
                <span>{lang === 'ta' ? 'வானிலை (7 நாட்கள்)' : 'Weather & 7-Day Rain'}</span>
              </p>
              {ctx.weather ? (
                <>
                  <p className="text-lg font-bold text-forest-950 tabular-nums">
                    {ctx.weather.tempC !== null ? `${Math.round(ctx.weather.tempC)}°C` : '—'} ·{' '}
                    <span className="text-sm font-semibold text-sky-700">{ctx.weather.rain7dMm} mm</span>
                  </p>
                  <p className="text-[11px] text-forest-900/65 tabular-nums">
                    {lang === 'ta' ? 'ஈரப்பதம்' : 'Humidity'} {ctx.weather.humidityPct ?? '—'}% ·{' '}
                    {lang === 'ta' ? 'மழை வாய்ப்பு' : 'Max rain prob'} {ctx.weather.rainProbMaxPct}%
                  </p>
                </>
              ) : (
                <p className="text-xs text-forest-900/60">{lang === 'ta' ? 'தரவு கிடைக்கவில்லை' : 'Unavailable'}</p>
              )}
            </div>

            {/* NASA Moisture */}
            <div className="soft-card-sm rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-forest-900/65 flex items-center gap-1.5">
                <Droplets className="h-4 w-4 text-sky-600" />
                <span>{lang === 'ta' ? 'மண் ஈரப்பதம் (NASA)' : 'Soil Moisture (NASA)'}</span>
              </p>
              {ctx.nasa ? (
                <>
                  <p className="text-lg font-bold text-forest-950 tabular-nums">
                    {ctx.nasa.latestRootZonePct !== null ? `${ctx.nasa.latestRootZonePct}%` : '—'}{' '}
                    <span className="text-xs font-semibold text-leaf-700">{waterStressLabel(ctx.nasa.waterStress)}</span>
                  </p>
                  <p className="text-[11px] text-forest-900/65">
                    {lang === 'ta' ? '30 நாள் மழை:' : '30d rain:'} {ctx.nasa.rainfall30dMm ?? '—'} mm · ~50km est.
                  </p>
                </>
              ) : (
                <p className="text-xs text-forest-900/60">{lang === 'ta' ? 'தரவு கிடைக்கவில்லை' : 'Unavailable'}</p>
              )}
            </div>

            {/* SoilGrids Modeled Estimate */}
            <div className="soft-card-sm rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-forest-900/65 flex items-center gap-1.5">
                <FlaskConical className="h-4 w-4 text-forest-800" />
                <span>{lang === 'ta' ? 'மண் மதிப்பீடு (SoilGrids)' : 'Modeled Soil (SoilGrids)'}</span>
              </p>
              {ctx.soil ? (
                <>
                  <p className="text-base font-bold text-forest-950 leading-snug">
                    {ctx.soil.topsoilTexture}
                  </p>
                  <p className="text-[11px] text-forest-900/65 tabular-nums">
                    pH {ctx.soil.ph ?? '—'} · OC {ctx.soil.organicCarbonGKg ?? '—'} g/kg · ~250m est.
                  </p>
                </>
              ) : (
                <p className="text-xs text-forest-900/60">{lang === 'ta' ? 'தரவு கிடைக்கவில்லை' : 'Unavailable'}</p>
              )}
            </div>

            {/* Sentinel-2 Scene */}
            <div className="soft-card-sm rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-forest-900/65 flex items-center gap-1.5">
                <Satellite className="h-4 w-4 text-leaf-700" />
                <span>Sentinel-2 L2A</span>
              </p>
              {ctx.sentinel?.available ? (
                <>
                  <p className="text-base font-bold text-forest-950 tabular-nums">
                    {ctx.sentinel.dateShort}
                  </p>
                  <p className="text-[11px] text-forest-900/65 tabular-nums">
                    {lang === 'ta' ? 'மேகம்:' : 'Cloud:'} {ctx.sentinel.cloudCoverPct ?? '—'}% ·{' '}
                    {ctx.sentinel.gridCode || 'STAC'}
                  </p>
                </>
              ) : (
                <p className="text-[11px] text-forest-900/65">
                  {ctx.sentinel?.note || (lang === 'ta' ? 'தெளிவான படம் இல்லை' : 'No recent clear scene')}
                </p>
              )}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-forest-900/65 px-1">
            <strong>{lang === 'ta' ? 'தரவு ஆதாரங்கள்:' : 'Data sources:'}</strong>{' '}
            {ctx.sources.length ? ctx.sources.join(' · ') : 'Unavailable'}.{' '}
            {lang === 'ta'
              ? 'குறிப்பு: செயற்கைக்கோள்/SoilGrids மதிப்பீடுகள் நேரடி மண் ஆய்வகப் பரிசோதனையோ நிலத்தடி நீர் அளவீடோ அல்ல.'
              : 'Important: Satellite and SoilGrids outputs are regional/modeled estimates — never direct soil lab tests or groundwater measurements.'}
          </p>
          {ctx.warnings.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200/80 px-3.5 py-2 text-[11px] text-amber-950">
              {ctx.warnings.join(' · ')}
            </div>
          )}
        </section>
      )}

      {/* AI Best 3 Crops Results */}
      {advisorLoading && (
        <div className="soft-card rounded-3xl p-8 text-center space-y-2">
          <Loader2 className="h-7 w-7 animate-spin mx-auto text-leaf-600" />
          <p className="text-sm font-semibold text-forest-950">
            {lang === 'ta'
              ? 'AI சிறந்த 3 பயிர்களைத் தேர்ந்தெடுக்கிறது...'
              : 'AI is selecting the best 3 crops for your farm...'}
          </p>
        </div>
      )}

      {advisorError && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-900">
          {advisorError}
        </div>
      )}

      {advisor && advisor.recommendations.length > 0 && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-mint-50 border border-forest-900/10 px-4 py-3 text-xs leading-relaxed text-forest-950">
            {advisor.overallOutlook}
          </div>

          <h3 className="text-base font-bold text-forest-950">
            {lang === 'ta' ? 'பரிந்துரைக்கப்படும் சிறந்த 3 பயிர்கள்' : 'Top 3 Recommended Crops'}
          </h3>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {advisor.recommendations.map((crop, idx) => (
              <article key={`${crop.cropName}_${idx}`} className="soft-card rounded-3xl overflow-hidden flex flex-col">
                <div className="relative h-44 w-full bg-mint-50">
                  <img
                    src={getCropImage(crop.cropKey, crop.category)}
                    alt={crop.cropName}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2 text-white">
                    <div>
                      <p className="text-[11px] font-medium text-gold-300">{crop.category}</p>
                      <h4 className="text-lg font-bold leading-tight">{crop.cropName}</h4>
                    </div>
                    <span className="text-xl font-bold tabular-nums text-gold-300">
                      {crop.suitabilityScore}%
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 space-y-2.5 text-xs">
                  <p className="leading-relaxed text-forest-900/85">{crop.simpleExplanation}</p>

                  <div className="space-y-1.5 border-t border-forest-900/8 pt-2.5 text-forest-900/80">
                    <p className="flex items-start gap-2">
                      <FlaskConical className="h-3.5 w-3.5 shrink-0 mt-0.5 text-forest-800" />
                      <span>
                        <strong>{lang === 'ta' ? 'மண் பொருத்தம்:' : 'Soil:'}</strong> {crop.soilSuitability}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <CloudRain className="h-3.5 w-3.5 shrink-0 mt-0.5 text-sky-600" />
                      <span>
                        <strong>{lang === 'ta' ? 'நீர் தேவை:' : 'Water:'}</strong> {crop.waterRequirement}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Thermometer className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                      <span>
                        <strong>{lang === 'ta' ? 'வானிலை:' : 'Weather:'}</strong> {crop.weatherSuitability}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 mt-0.5 text-leaf-700" />
                      <span>
                        <strong>{lang === 'ta' ? 'விதைப்பு பருவம்:' : 'Sowing:'}</strong> {crop.bestSowingSeason}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Sprout className="h-3.5 w-3.5 shrink-0 mt-0.5 text-leaf-600" />
                      <span>
                        <strong>{lang === 'ta' ? 'அறுவடைக் காலம்:' : 'Harvest:'}</strong> {crop.expectedHarvestPeriod}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Coins className="h-3.5 w-3.5 shrink-0 mt-0.5 text-forest-900" />
                      <span>
                        <strong>{lang === 'ta' ? 'சாகுபடிச் செலவு (மதிப்பீடு):' : 'Est. cost:'}</strong> {crop.estimatedCultivationCost}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <TrendingUp className="h-3.5 w-3.5 shrink-0 mt-0.5 text-leaf-700" />
                      <span>
                        <strong>{lang === 'ta' ? 'வருமான வரம்பு (மதிப்பீடு):' : 'Est. profit range:'}</strong> {crop.potentialProfitRange}
                      </span>
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {advisor.disclaimer && (
            <p className="text-[11px] leading-relaxed text-forest-900/60 px-1">{advisor.disclaimer}</p>
          )}
        </section>
      )}
    </div>
  );
}
