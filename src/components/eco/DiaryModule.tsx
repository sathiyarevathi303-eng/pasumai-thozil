import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Cloud,
  CloudRain,
  Download,
  Droplets,
  Eye,
  Filter,
  Loader2,
  MapPin,
  Pencil,
  RefreshCw,
  Search,
  Thermometer,
  Trash2,
  Wind,
  X,
  AlertCircle,
} from 'lucide-react';
import { DiaryEntryRecord, Language, WeatherResponse } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { createOwned, deleteOwned, listOwned, updateOwned } from '../../lib/ecoService';
import { describeWeatherCode } from '../../lib/weatherUtils';
import { GeocodedLocation, reverseGeocode, searchLocations } from '../../lib/geocodingService';

const DIARY_LOCAL_KEY = 'pasumai_thozhil_diary_v1';

export const DIARY_ACTIVITY_TYPES: Array<{ value: string; label: string }> = [
  { value: 'daily_work', label: 'Daily Farm Work (தினசரி விவசாய வேலை)' },
  { value: 'irrigation', label: 'Irrigation (நீர்ப்பாசனம்)' },
  { value: 'fertilizer', label: 'Fertilizer Application (உரமிடுதல்)' },
  { value: 'pesticide', label: 'Pesticide Application (பூச்சிக்கொல்லி தெளித்தல்)' },
  { value: 'crop_growth', label: 'Crop Growth (பயிர் வளர்ச்சி)' },
  { value: 'harvesting', label: 'Harvesting (அறுவடை செய்தல்)' },
  { value: 'observation', label: 'Observation (வயல் கண்காணிப்பு)' },
  { value: 'weeding', label: 'Weeding (களை எடுத்தல்)' },
  { value: 'seed_sowing', label: 'Seed Sowing (விதை விதைத்தல்)' },
  { value: 'other', label: 'Other Activities (மற்ற விவசாயப் பணிகள்)' },
];

function getActivityLabel(category: string): string {
  const exact = DIARY_ACTIVITY_TYPES.find((a) => a.value === category);
  if (exact) return exact.label;
  // Legacy key mapping for older records
  if (category === 'harvest') return 'Harvesting (அறுவடை செய்தல்)';
  if (category === 'pest') return 'Observation (வயல் கண்காணிப்பு)';
  const byLabel = DIARY_ACTIVITY_TYPES.find((a) => a.label === category);
  return byLabel ? byLabel.label : category || 'Other Activities (மற்ற விவசாயப் பணிகள்)';
}

function getLocalDateStr(d = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatPlace(loc: Pick<GeocodedLocation, 'village' | 'district' | 'state' | 'displayName'>): string {
  const parts = [loc.village, loc.district, loc.state].map((s) => s.trim()).filter(Boolean);
  const unique: string[] = [];
  for (const p of parts) {
    if (!unique.some((u) => u.toLowerCase() === p.toLowerCase())) unique.push(p);
  }
  return unique.join(', ') || loc.displayName;
}

function loadLocalEntries(): DiaryEntryRecord[] {
  try {
    const raw = localStorage.getItem(DIARY_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DiaryEntryRecord[]) : [];
  } catch {
    return [];
  }
}

function saveLocalEntries(items: DiaryEntryRecord[]) {
  try {
    localStorage.setItem(DIARY_LOCAL_KEY, JSON.stringify(items.slice(0, 150)));
  } catch {
    // ignore storage quota errors
  }
}

function mergeEntries(remote: DiaryEntryRecord[], local: DiaryEntryRecord[]): DiaryEntryRecord[] {
  const map = new Map<string, DiaryEntryRecord>();
  for (const item of local) map.set(item.id, item);
  for (const item of remote) map.set(item.id, item);
  return Array.from(map.values()).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

interface DiaryWeatherSnapshot {
  condition?: string;
  tempC?: number;
  humidityPct?: number;
  rainMm?: number;
  windKmh?: number;
  source: 'live' | 'historical' | 'manual';
  note: string;
}

function buildWeatherNoteString(info: {
  tempC?: number | null;
  tempMinC?: number | null;
  tempMaxC?: number | null;
  condition?: string;
  humidityPct?: number | null;
  rainMm?: number | null;
  windKmh?: number | null;
}): string {
  const parts: string[] = [];
  if (typeof info.tempC === 'number' && Number.isFinite(info.tempC)) {
    parts.push(`${info.tempC.toFixed(1)}°C`);
  } else if (typeof info.tempMinC === 'number' && typeof info.tempMaxC === 'number') {
    parts.push(`${info.tempMinC.toFixed(0)}–${info.tempMaxC.toFixed(0)}°C`);
  }
  if (info.condition && info.condition !== 'Unknown') parts.push(info.condition);
  if (typeof info.humidityPct === 'number' && Number.isFinite(info.humidityPct)) {
    parts.push(`Humidity ${Math.round(info.humidityPct)}%`);
  }
  if (typeof info.rainMm === 'number' && Number.isFinite(info.rainMm)) {
    parts.push(`Rain ${info.rainMm.toFixed(1)}mm`);
  }
  if (typeof info.windKmh === 'number' && Number.isFinite(info.windKmh)) {
    parts.push(`Wind ${info.windKmh.toFixed(1)} km/h`);
  }
  return parts.join(', ').slice(0, 240);
}

interface DiaryModuleProps {
  lang: Language;
  weather?: WeatherResponse | null;
  savedCoords?: { lat: number; lon: number; isManual: boolean; label?: string } | null;
  onLocationChange?: (lat: number, lon: number, label: string | undefined, isManual: boolean) => void;
}

export function DiaryModule({ lang, weather, savedCoords, onLocationChange }: DiaryModuleProps) {
  const { user } = useAuth();
  const isTa = lang === 'ta';
  const isHi = lang === 'hi';
  const canUseCloud = Boolean(user && user.emailVerified);
  const todayLocal = useMemo(() => getLocalDateStr(), []);
  const formRef = useRef<HTMLFormElement | null>(null);

  const [entries, setEntries] = useState<DiaryEntryRecord[]>(() => loadLocalEntries());
  const [loadingEntries, setLoadingEntries] = useState(false);

  // Form fields
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('daily_work');
  const [date, setDate] = useState(todayLocal);
  const [locationText, setLocationText] = useState('');
  const [activeCoords, setActiveCoords] = useState<{ lat: number; lon: number } | null>(() =>
    savedCoords
      ? { lat: savedCoords.lat, lon: savedCoords.lon }
      : weather
      ? { lat: weather.location.lat, lon: weather.location.lon }
      : null
  );
  const [weatherNote, setWeatherNote] = useState('');
  const [weatherMeta, setWeatherMeta] = useState<DiaryWeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherStatusMsg, setWeatherStatusMsg] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Manual location search UI
  const [locLoading, setLocLoading] = useState(false);
  const [locSearchOpen, setLocSearchOpen] = useState(false);
  const [locQuery, setLocQuery] = useState('');
  const [locResults, setLocResults] = useState<GeocodedLocation[]>([]);
  const [locSearching, setLocSearching] = useState(false);
  const [locStatusMsg, setLocStatusMsg] = useState<string | null>(null);

  // Track whether user manually edited weatherNote so auto-fetch doesn't overwrite
  const manualWeatherEditRef = useRef(false);
  const editingPreservedWeatherRef = useRef(false);

  // Filters & modals
  const [search, setSearch] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [viewingEntry, setViewingEntry] = useState<DiaryEntryRecord | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<DiaryEntryRecord | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  // Load entries (cloud + local merged)
  const loadEntries = useCallback(async () => {
    const local = loadLocalEntries();
    if (!canUseCloud || !user) {
      setEntries(local.sort((a, b) => (b.date || '').localeCompare(a.date || '')));
      return;
    }
    setLoadingEntries(true);
    try {
      const remote = await listOwned<DiaryEntryRecord>('diaryEntries', user.uid, 100);
      const merged = mergeEntries(remote, local.filter((x) => x.ownerId === user.uid || x.ownerId === 'local'));
      setEntries(merged);
      saveLocalEntries(merged);
    } catch {
      setEntries(local.sort((a, b) => (b.date || '').localeCompare(a.date || '')));
    } finally {
      setLoadingEntries(false);
    }
  }, [canUseCloud, user]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  // Sync savedCoords/weather into activeCoords & locationText once on initial mount
  useEffect(() => {
    if (savedCoords && !activeCoords) {
      setActiveCoords({ lat: savedCoords.lat, lon: savedCoords.lon });
    } else if (weather && !activeCoords) {
      setActiveCoords({ lat: weather.location.lat, lon: weather.location.lon });
    }
    if (!locationText && !editingId) {
      const preferredLabel = savedCoords?.label || weather?.location.placeName || '';
      if (preferredLabel) {
        setLocationText(preferredLabel);
      } else if (savedCoords || weather) {
        const lat = savedCoords?.lat ?? weather!.location.lat;
        const lon = savedCoords?.lon ?? weather!.location.lon;
        setLocLoading(true);
        reverseGeocode(lat, lon)
          .then((loc) => {
            const label = formatPlace(loc);
            setLocationText(label);
            onLocationChange?.(lat, lon, label, Boolean(savedCoords?.isManual));
          })
          .finally(() => setLocLoading(false));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedCoords, weather]);

  // Fetch weather for selected date & coordinates
  const fetchWeatherForDate = useCallback(
    async (targetDate: string, coords: { lat: number; lon: number } | null, force = false) => {
      if (!force && (manualWeatherEditRef.current || editingPreservedWeatherRef.current)) return;

      const currentToday = getLocalDateStr();
      if (targetDate > currentToday) {
        setWeatherMeta(null);
        setWeatherStatusMsg(
          isTa
            ? 'எதிர்கால தேதி — வானிலையை கைமுறையாக உள்ளிடலாம்.'
            : isHi
            ? 'भविष्य की तिथि — मौसम जानकारी स्वयं दर्ज करें।'
            : 'Future date — enter weather notes manually if needed.'
        );
        return;
      }

      if (targetDate === currentToday) {
        setWeatherLoading(true);
        setWeatherStatusMsg(null);
        try {
          // If we have coordinates different from cached home weather, or no cached weather, fetch fresh live weather
          let wData: WeatherResponse | null = weather || null;
          const coordsDiffer =
            coords &&
            weather &&
            (Math.abs(coords.lat - weather.location.lat) > 0.05 ||
              Math.abs(coords.lon - weather.location.lon) > 0.05);

          if ((!wData || coordsDiffer || force) && coords) {
            const res = await fetch(
              `/api/weather?lat=${coords.lat}&lon=${coords.lon}&lang=en`
            );
            if (res.ok) {
              wData = (await res.json()) as WeatherResponse;
            }
          }

          if (!wData) {
            setWeatherMeta(null);
            setWeatherStatusMsg(
              isTa
                ? 'நேரடி வானிலை கிடைக்கவில்லை. இருப்பிடத்தைத் தேர்ந்தெடுக்கவும் அல்லது கைமுறையாக உள்ளிடவும்.'
                : isHi
                ? 'लाइव मौसम उपलब्ध नहीं है। स्थान चुनें या स्वयं दर्ज करें।'
                : 'Live weather unavailable. Detect location or enter weather manually.'
            );
            return;
          }

          const condition = describeWeatherCode(wData.current.weatherCode, 'en').label;
          const note = buildWeatherNoteString({
            tempC: wData.current.temperature,
            condition,
            humidityPct: wData.current.humidity,
            rainMm: wData.current.precipitation,
            windKmh: wData.current.windSpeed,
          });
          setWeatherNote(note);
          setWeatherMeta({
            condition,
            tempC: Number(wData.current.temperature.toFixed(1)),
            humidityPct: Math.round(wData.current.humidity),
            rainMm: Number(wData.current.precipitation.toFixed(1)),
            windKmh: Number(wData.current.windSpeed.toFixed(1)),
            source: 'live',
            note,
          });
          setWeatherStatusMsg(
            isTa
              ? 'தற்போதைய நேரடி வானிலை தானாக நிரப்பப்பட்டது.'
              : isHi
              ? 'वर्तमान लाइव मौसम स्वतः भर दिया गया है।'
              : 'Live weather auto-filled for today.'
          );
        } catch {
          setWeatherMeta(null);
          setWeatherStatusMsg(
            isTa
              ? 'வானிலை சேவையை இணைக்க முடியவில்லை. கைமுறையாக உள்ளிடவும்.'
              : isHi
              ? 'मौसम सेवा उपलब्ध नहीं है। स्वयं दर्ज करें।'
              : 'Unable to fetch live weather. You can enter weather manually.'
          );
        } finally {
          setWeatherLoading(false);
        }
        return;
      }

      // Past date -> Historical Weather ONLY (never today's weather!)
      if (!coords) {
        setWeatherMeta(null);
        if (!editingId || force) setWeatherNote('');
        setWeatherStatusMsg(
          isTa
            ? 'கடந்த தேதி வானிலையைப் பெற இருப்பிடத்தைத் தேர்ந்தெடுக்கவும் அல்லது கைமுறையாக உள்ளிடவும்.'
            : isHi
            ? 'पिछली तिथि का मौसम देखने के लिए स्थान चुनें या स्वयं दर्ज करें।'
            : 'Select a location to fetch historical weather, or enter weather manually.'
        );
        return;
      }

      setWeatherLoading(true);
      setWeatherStatusMsg(null);
      try {
        const res = await fetch(
          `/api/historical-weather?lat=${coords.lat}&lon=${coords.lon}&date=${targetDate}`
        );
        const data = (await res.json()) as {
          available?: boolean;
          condition?: string;
          tempAvgC?: number | null;
          tempMinC?: number | null;
          tempMaxC?: number | null;
          humidityPct?: number | null;
          rainfallMm?: number | null;
          windSpeedKmh?: number | null;
          source?: string;
          message?: string;
        };

        if (!res.ok || !data.available) {
          setWeatherMeta(null);
          if (force) setWeatherNote('');
          setWeatherStatusMsg(
            data.message ||
              (isTa
                ? 'இந்தத் தேதிக்கு கடந்த கால வானிலை தரவு கிடைக்கவில்லை. கைமுறையாக உள்ளிடவும்.'
                : isHi
                ? 'इस तिथि के लिए ऐतिहासिक मौसम उपलब्ध नहीं है। स्वयं दर्ज करें।'
                : 'Historical weather is unavailable for this date. Enter weather manually.')
          );
          return;
        }

        const note = buildWeatherNoteString({
          tempMinC: data.tempMinC,
          tempMaxC: data.tempMaxC,
          condition: data.condition,
          humidityPct: data.humidityPct,
          rainMm: data.rainfallMm,
          windKmh: data.windSpeedKmh,
        });
        setWeatherNote(note);
        setWeatherMeta({
          condition: data.condition,
          tempC: typeof data.tempAvgC === 'number' ? data.tempAvgC : undefined,
          humidityPct: typeof data.humidityPct === 'number' ? data.humidityPct : undefined,
          rainMm: typeof data.rainfallMm === 'number' ? data.rainfallMm : undefined,
          windKmh: typeof data.windSpeedKmh === 'number' ? data.windSpeedKmh : undefined,
          source: 'historical',
          note,
        });
        setWeatherStatusMsg(
          isTa
            ? `கடந்த கால வானிலை பெறப்பட்டது (${data.source || 'Archive'}).`
            : isHi
            ? `ऐतिहासिक मौसम प्राप्त हुआ (${data.source || 'Archive'})।`
            : `Historical weather fetched (${data.source || 'Archive'}).`
        );
      } catch {
        setWeatherMeta(null);
        setWeatherStatusMsg(
          isTa
            ? 'கடந்த கால வானிலை காப்பகத்தை அணுக முடியவில்லை. கைமுறையாக உள்ளிடவும்.'
            : isHi
            ? 'ऐतिहासिक मौसम संग्रह उपलब्ध नहीं है। स्वयं दर्ज करें।'
            : 'Historical weather archive unreachable. Please enter weather manually.'
        );
      } finally {
        setWeatherLoading(false);
      }
    },
    [editingId, isTa, isHi, weather]
  );

  useEffect(() => {
    void fetchWeatherForDate(date, activeCoords, false);
  }, [date, activeCoords, fetchWeatherForDate]);

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setLocStatusMsg(
        isTa
          ? 'இந்தச் சாதனத்தில் GPS கிடைக்கவில்லை. இடத்தை கைமுறையாகத் தேடவும்.'
          : isHi
          ? 'इस डिवाइस में GPS उपलब्ध नहीं है। स्थान खोजें।'
          : 'GPS is not available on this browser. Please search or type your location.'
      );
      setLocSearchOpen(true);
      return;
    }
    setLocLoading(true);
    setLocStatusMsg(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setActiveCoords({ lat, lon });
        try {
          const loc = await reverseGeocode(lat, lon);
          const label = formatPlace(loc);
          setLocationText(label);
          onLocationChange?.(lat, lon, label, false);
          setLocStatusMsg(
            isTa
              ? 'GPS இருப்பிடம் கண்டறியப்பட்டது.'
              : isHi
              ? 'GPS स्थान मिल गया।'
              : 'Live GPS location detected.'
          );
          manualWeatherEditRef.current = false;
          void fetchWeatherForDate(date, { lat, lon }, true);
        } finally {
          setLocLoading(false);
        }
      },
      () => {
        setLocLoading(false);
        setLocStatusMsg(
          isTa
            ? 'இருப்பிட அனுமதி மறுக்கப்பட்டது. கைமுறையாகத் தேடவும் அல்லது உள்ளிடவும்.'
            : isHi
            ? 'लोकेशन अनुमति अस्वीकार की गई। स्थान खोजें या स्वयं लिखें।'
            : 'Location permission denied. Use manual search or type your village/district.'
        );
        setLocSearchOpen(true);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleSearchLocation = async () => {
    if (!locQuery.trim()) return;
    setLocSearching(true);
    setLocStatusMsg(null);
    try {
      const { results } = await searchLocations(locQuery);
      setLocResults(results);
      if (results.length === 0) {
        setLocStatusMsg(
          isTa
            ? 'பொருந்தும் இடம் கிடைக்கவில்லை.'
            : isHi
            ? 'कोई स्थान नहीं मिला।'
            : 'No matching location found.'
        );
      }
    } catch {
      setLocStatusMsg(
        isTa
          ? 'இடத் தேடல் தோல்வியடைந்தது.'
          : isHi
          ? 'स्थान खोज विफल रही।'
          : 'Location search failed. You can type the place name manually.'
      );
    } finally {
      setLocSearching(false);
    }
  };

  const handlePickLocation = (loc: GeocodedLocation) => {
    const label = formatPlace(loc);
    setLocationText(label);
    setActiveCoords({ lat: loc.lat, lon: loc.lng });
    setLocResults([]);
    setLocQuery('');
    setLocSearchOpen(false);
    onLocationChange?.(loc.lat, loc.lng, label, true);
    manualWeatherEditRef.current = false;
    void fetchWeatherForDate(date, { lat: loc.lat, lon: loc.lng }, true);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('daily_work');
    const localToday = getLocalDateStr();
    setDate(localToday);
    setContent('');
    setFormError(null);
    manualWeatherEditRef.current = false;
    editingPreservedWeatherRef.current = false;
    setWeatherNote('');
    setWeatherMeta(null);
    void fetchWeatherForDate(localToday, activeCoords, true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const cleanTitle = title.trim().slice(0, 140);
    const cleanContent = content.trim().slice(0, 2000);
    const cleanLocation = locationText.trim().slice(0, 180);
    const cleanWeatherNote = weatherNote.trim().slice(0, 240);

    if (!cleanTitle) {
      setFormError(
        isTa
          ? 'பதிவு தலைப்பு கட்டாயம் தேவை.'
          : isHi
          ? 'एंट्री शीर्षक अनिवार्य है।'
          : 'Entry Title is required.'
      );
      return;
    }
    if (!cleanContent) {
      setFormError(
        isTa
          ? 'தினசரி செயல்பாடுகள் குறிப்பு கட்டாயம் தேவை.'
          : isHi
          ? 'दैनिक गतिविधियाँ विवरण अनिवार्य है।'
          : 'Daily Activities notes are required.'
      );
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setFormError(
        isTa
          ? 'சரியான தேதியைத் தேர்ந்தெடுக்கவும்.'
          : isHi
          ? 'कृपया सही तिथि चुनें।'
          : 'Please select a valid date.'
      );
      return;
    }

    setFormError(null);
    setSaving(true);

    const wSource: 'live' | 'historical' | 'manual' = manualWeatherEditRef.current
      ? 'manual'
      : weatherMeta?.source || (cleanWeatherNote ? 'manual' : 'manual');

    // Strictly build payload matching firebase-blueprint.json schema (no undefined fields)
    const firestorePayload: Record<string, unknown> = {
      title: cleanTitle,
      category: category.slice(0, 80),
      content: cleanContent,
      date,
    };
    if (cleanLocation) firestorePayload.location = cleanLocation;
    if (cleanWeatherNote) {
      firestorePayload.weatherNote = cleanWeatherNote;
      firestorePayload.weatherSource = wSource;
    }
    if (weatherMeta && wSource !== 'manual') {
      if (weatherMeta.condition) firestorePayload.weatherCondition = weatherMeta.condition.slice(0, 60);
      if (typeof weatherMeta.tempC === 'number' && Number.isFinite(weatherMeta.tempC)) {
        firestorePayload.weatherTempC = weatherMeta.tempC;
      }
      if (typeof weatherMeta.humidityPct === 'number' && Number.isFinite(weatherMeta.humidityPct)) {
        firestorePayload.weatherHumidityPct = weatherMeta.humidityPct;
      }
      if (typeof weatherMeta.rainMm === 'number' && Number.isFinite(weatherMeta.rainMm)) {
        firestorePayload.weatherRainMm = weatherMeta.rainMm;
      }
      if (typeof weatherMeta.windKmh === 'number' && Number.isFinite(weatherMeta.windKmh)) {
        firestorePayload.weatherWindKmh = weatherMeta.windKmh;
      }
    }

    const recordData: Omit<DiaryEntryRecord, 'id' | 'ownerId'> = {
      title: cleanTitle,
      category,
      content: cleanContent,
      date,
      ...(cleanLocation ? { location: cleanLocation } : {}),
      ...(cleanWeatherNote ? { weatherNote: cleanWeatherNote, weatherSource: wSource } : {}),
      ...(weatherMeta && wSource !== 'manual'
        ? {
            weatherCondition: weatherMeta.condition,
            weatherTempC: weatherMeta.tempC,
            weatherHumidityPct: weatherMeta.humidityPct,
            weatherRainMm: weatherMeta.rainMm,
            weatherWindKmh: weatherMeta.windKmh,
          }
        : {}),
    };

    try {
      if (editingId) {
        const isLocalOnly = editingId.startsWith('local_');
        if (canUseCloud && user && !isLocalOnly) {
          await updateOwned('diaryEntries', editingId, firestorePayload);
        }
        setEntries((prev) => {
          const next = prev
            .map((x) => (x.id === editingId ? { ...x, ...recordData } : x))
            .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
          saveLocalEntries(next);
          return next;
        });
        showToast(
          'success',
          isTa
            ? 'நாட்குறிப்பு பதிவு புதுப்பிக்கப்பட்டது.'
            : isHi
            ? 'डायरी प्रविष्टि अपडेट की गई।'
            : 'Diary entry updated successfully.'
        );
      } else {
        let newId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        let ownerId = user?.uid || 'local';
        if (canUseCloud && user) {
          newId = await createOwned('diaryEntries', 'diary', user.uid, firestorePayload);
          ownerId = user.uid;
        }
        const created: DiaryEntryRecord = { id: newId, ownerId, ...recordData };
        setEntries((prev) => {
          const next = [created, ...prev].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
          saveLocalEntries(next);
          return next;
        });
        showToast(
          'success',
          isTa
            ? 'நாட்குறிப்பு பதிவு சேமிக்கப்பட்டது.'
            : isHi
            ? 'डायरी प्रविष्टि सहेजी गई।'
            : 'Diary entry saved successfully.'
        );
      }
      resetForm();
    } catch {
      showToast(
        'error',
        isTa
          ? 'பதிவைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
          : isHi
          ? 'प्रविष्टि सहेजी नहीं जा सकी। फिर से प्रयास करें।'
          : 'Failed to save entry. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEntry || deletingBusy) return;
    setDeletingBusy(true);
    try {
      const isLocalOnly = deletingEntry.id.startsWith('local_');
      if (canUseCloud && user && !isLocalOnly) {
        await deleteOwned('diaryEntries', deletingEntry.id);
      }
      setEntries((prev) => {
        const next = prev.filter((x) => x.id !== deletingEntry.id);
        saveLocalEntries(next);
        return next;
      });
      if (editingId === deletingEntry.id) resetForm();
      setDeletingEntry(null);
      showToast(
        'success',
        isTa
          ? 'பதிவு நீக்கப்பட்டது.'
          : isHi
          ? 'प्रविष्टि हटाई गई।'
          : 'Diary entry deleted.'
      );
    } catch {
      showToast(
        'error',
        isTa
          ? 'பதிவை நீக்க முடியவில்லை.'
          : isHi
          ? 'प्रविष्टि हटाई नहीं जा सकी।'
          : 'Could not delete entry. Please try again.'
      );
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleStartEdit = (item: DiaryEntryRecord) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setDate(item.date);
    setLocationText(item.location || '');
    setWeatherNote(item.weatherNote || '');
    setWeatherMeta(
      item.weatherNote
        ? {
            condition: item.weatherCondition,
            tempC: item.weatherTempC,
            humidityPct: item.weatherHumidityPct,
            rainMm: item.weatherRainMm,
            windKmh: item.weatherWindKmh,
            source: item.weatherSource || 'manual',
            note: item.weatherNote,
          }
        : null
    );
    editingPreservedWeatherRef.current = true;
    manualWeatherEditRef.current = false;
    setContent(item.content);
    setFormError(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleExportCsv = () => {
    const header = 'Date,Entry Title,Activity Type,Location,Weather,Weather Source,Daily Activities\n';
    const rows = entries
      .map((e) =>
        [
          e.date,
          e.title,
          getActivityLabel(e.category),
          e.location || '',
          e.weatherNote || '',
          e.weatherSource || '',
          e.content,
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pasumai-farm-diary-${getLocalDateStr()}.csv`;
    a.click();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      if (filterDate && item.date !== filterDate) return false;
      if (filterCategory !== 'all' && item.category !== filterCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        (item.location || '').toLowerCase().includes(q) ||
        (item.weatherNote || '').toLowerCase().includes(q) ||
        getActivityLabel(item.category).toLowerCase().includes(q)
      );
    });
  }, [entries, filterCategory, filterDate, search]);

  const weatherBadgeLabel = (src?: string) => {
    if (src === 'live') return isTa ? 'நேரடி வானிலை' : isHi ? 'लाइव मौसम' : 'Live Weather';
    if (src === 'historical') return isTa ? 'கடந்த கால வானிலை' : isHi ? 'ऐतिहासिक मौसम' : 'Historical Weather';
    return isTa ? 'கைமுறை வானிலை' : isHi ? 'मैनुअल मौसम' : 'Manual Weather';
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.kind === 'success'
              ? 'bg-forest-900 text-white'
              : 'bg-red-700 text-white'
          }`}
          role="status"
        >
          {toast.kind === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Entry Form */}
      <form ref={formRef} onSubmit={handleSave} className="soft-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-900 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-forest-950">
                {editingId
                  ? isTa
                    ? 'பதிவைத் திருத்துக'
                    : isHi
                    ? 'प्रविष्टि संपादित करें'
                    : 'Edit Diary Entry'
                  : isTa
                  ? 'டிஜிட்டல் பண்ணை நாட்குறிப்பு'
                  : isHi
                  ? 'डिजिटल फार्म डायरी'
                  : 'Digital Farm Diary'}
              </h1>
              <p className="text-xs text-forest-900/65">
                {canUseCloud
                  ? isTa
                    ? 'உங்கள் கணக்கில் பாதுகாப்பாக சேமிக்கப்படும்'
                    : isHi
                    ? 'आपके खाते में सुरक्षित रूप से सहेजा गया'
                    : 'Synced to your verified farmer account'
                  : isTa
                  ? 'இந்தச் சாதனத்தில் பாதுகாப்பாக சேமிக்கப்படும்'
                  : isHi
                  ? 'इस डिवाइस में सुरक्षित रूप से सहेजा जाएगा'
                  : 'Saved securely on this device (sign in with Google to cloud sync)'}
              </p>
            </div>
          </div>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-mint-50 px-3.5 text-xs font-semibold text-forest-900 transition hover:bg-mint-100 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
          )}
        </div>

        {formError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* Row 1: Entry Title, Activity Type, Date */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="space-y-1">
            <span className="text-xs font-bold text-forest-950">
              {isTa ? 'பதிவு தலைப்பு *' : isHi ? 'एंट्री शीर्षक *' : 'Entry Title *'}
            </span>
            <input
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isTa
                  ? 'எ.கா: நெல் வயல் நீர்ப்பாசனம்'
                  : isHi
                  ? 'उदा: धान खेत की सिंचाई'
                  : 'e.g., Paddy Field Irrigation'
              }
              className="min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm text-forest-950 outline-none focus:border-forest-700"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold text-forest-950">
              {isTa ? 'செயல்பாட்டு வகை *' : isHi ? 'गतिविधि प्रकार *' : 'Activity Type *'}
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm text-forest-950 outline-none focus:border-forest-700"
            >
              {DIARY_ACTIVITY_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold text-forest-950">
              {isTa ? 'தேதி (தானியங்கி) *' : isHi ? 'तिथि (ऑटो) *' : 'Date (Auto-Detected) *'}
            </span>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                manualWeatherEditRef.current = false;
                editingPreservedWeatherRef.current = false;
              }}
              className="min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm text-forest-950 outline-none focus:border-forest-700"
            />
          </label>
        </div>

        {/* Row 2: Location Detection & Manual Selection */}
        <div className="space-y-2 rounded-2xl border border-forest-900/10 bg-mint-50/45 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-950">
              <MapPin className="h-4 w-4 text-leaf-700" />
              {isTa ? 'இருப்பிடம் (கிராமம், மாவட்டம், மாநிலம்)' : isHi ? 'स्थान (गाँव, जिला, राज्य)' : 'Location (Village/Town, District, State)'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={locLoading}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-forest-900 px-3 text-[11px] font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
              >
                {locLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MapPin className="h-3.5 w-3.5" />}
                <span>{isTa ? 'GPS கண்டறி' : isHi ? 'GPS पहचानें' : 'Detect GPS'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLocSearchOpen((v) => !v)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white px-3 text-[11px] font-semibold text-forest-900 border border-forest-900/15 cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
                <span>{isTa ? 'தேடுக' : isHi ? 'खोजें' : 'Search Place'}</span>
              </button>
            </div>
          </div>

          <input
            maxLength={180}
            value={locationText}
            onChange={(e) => setLocationText(e.target.value)}
            placeholder={
              isTa
                ? 'எ.கா: மல்லூர், சேலம், தமிழ்நாடு'
                : isHi
                ? 'उदा: मल्लूर, सेलम, तमिलनाडु'
                : 'e.g., Mallur, Salem, Tamil Nadu'
            }
            className="min-h-[42px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm text-forest-950 outline-none focus:border-forest-700"
          />

          {locSearchOpen && (
            <div className="space-y-2 pt-1">
              <div className="flex gap-2">
                <input
                  value={locQuery}
                  onChange={(e) => setLocQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleSearchLocation();
                    }
                  }}
                  placeholder={
                    isTa
                      ? 'கிராமம் / நகரம் / PIN குறியீடு...'
                      : isHi
                      ? 'गाँव / शहर / पिन कोड...'
                      : 'Search village, town, district, or PIN...'
                  }
                  className="min-h-[40px] flex-1 rounded-xl border border-forest-900/15 bg-white px-3 text-xs text-forest-950"
                />
                <button
                  type="button"
                  onClick={() => void handleSearchLocation()}
                  disabled={locSearching}
                  className="min-h-[40px] rounded-xl bg-leaf-700 px-3.5 text-xs font-semibold text-white cursor-pointer"
                >
                  {locSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : isTa ? 'தேடு' : isHi ? 'खोजें' : 'Find'}
                </button>
              </div>
              {locResults.length > 0 && (
                <div className="max-h-44 overflow-y-auto rounded-xl border border-forest-900/10 bg-white divide-y divide-forest-900/5">
                  {locResults.map((r) => (
                    <button
                      key={r.placeId}
                      type="button"
                      onClick={() => handlePickLocation(r)}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-mint-50 cursor-pointer"
                    >
                      <p className="font-semibold text-forest-950">{formatPlace(r)}</p>
                      <p className="truncate text-[11px] text-forest-900/60">{r.displayName}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {locStatusMsg && <p className="text-[11px] font-medium text-forest-900/75">{locStatusMsg}</p>}
        </div>

        {/* Row 3: Auto Live / Historical Weather */}
        <div className="space-y-2 rounded-2xl border border-forest-900/10 bg-mint-50/45 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-950">
              <Cloud className="h-4 w-4 text-sky-700" />
              {date < todayLocal
                ? isTa
                  ? 'வானிலை (கடந்த கால தரவு)'
                  : isHi
                  ? 'मौसम (ऐतिहासिक डेटा)'
                  : 'Weather (Historical Date)'
                : isTa
                ? 'வானிலை (தானியங்கி நேரடித் தரவு)'
                : isHi
                ? 'मौसम (ऑटो लाइव डेटा)'
                : 'Weather (Auto-Detected)'}
            </span>
            <button
              type="button"
              onClick={() => {
                manualWeatherEditRef.current = false;
                editingPreservedWeatherRef.current = false;
                void fetchWeatherForDate(date, activeCoords, true);
              }}
              disabled={weatherLoading}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white px-3 text-[11px] font-semibold text-forest-900 border border-forest-900/15 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
              <span>
                {isTa ? 'வானிலையைப் புதுப்பிக்க' : isHi ? 'मौसम रीफ्रेश करें' : 'Auto-fill Weather'}
              </span>
            </button>
          </div>

          {weatherMeta && weatherMeta.source !== 'manual' && (
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-forest-900">
              {typeof weatherMeta.tempC === 'number' && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 border border-forest-900/10">
                  <Thermometer className="h-3.5 w-3.5 text-amber-600" />
                  {weatherMeta.tempC.toFixed(1)}°C
                </span>
              )}
              {typeof weatherMeta.humidityPct === 'number' && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 border border-forest-900/10">
                  <Droplets className="h-3.5 w-3.5 text-sky-600" />
                  {weatherMeta.humidityPct}%
                </span>
              )}
              {typeof weatherMeta.rainMm === 'number' && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 border border-forest-900/10">
                  <CloudRain className="h-3.5 w-3.5 text-blue-600" />
                  {weatherMeta.rainMm.toFixed(1)} mm
                </span>
              )}
              {typeof weatherMeta.windKmh === 'number' && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 border border-forest-900/10">
                  <Wind className="h-3.5 w-3.5 text-teal-600" />
                  {weatherMeta.windKmh.toFixed(1)} km/h
                </span>
              )}
            </div>
          )}

          <input
            maxLength={240}
            value={weatherNote}
            onChange={(e) => {
              manualWeatherEditRef.current = true;
              setWeatherNote(e.target.value);
            }}
            placeholder={
              isTa
                ? 'எ.கா: 29°C, Partly Cloudy, Humidity 65%, Rain 0.0mm (தேவைப்பட்டால் மாற்றலாம்)'
                : isHi
                ? 'उदा: 29°C, आंशिक बादल, नमी 65% (संपादन योग्य)'
                : 'e.g., 29°C, Partly Cloudy, Humidity 65%, Rain 0.0mm (editable)'
            }
            className="min-h-[42px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm text-forest-950 outline-none focus:border-forest-700"
          />

          {weatherStatusMsg && (
            <p className="text-[11px] font-medium text-forest-900/75">{weatherStatusMsg}</p>
          )}
        </div>

        {/* Row 4: Daily Activities */}
        <label className="block space-y-1">
          <span className="text-xs font-bold text-forest-950">
            Daily Activities (தினசரி செயல்பாடுகள்) *
          </span>
          <textarea
            required
            maxLength={2000}
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              isTa
                ? 'இன்று வயலில் செய்த பணிகள், நீர்ப்பாசனம், உரம் அல்லது பயிர் நிலை குறித்து தமிழ் அல்லது ஆங்கிலத்தில் எழுதவும்...'
                : isHi
                ? 'आज किए गए कृषि कार्य, सिंचाई, खाद या फसल की स्थिति लिखें...'
                : 'Record today’s farm work, irrigation, inputs, or crop observations in Tamil or English...'
            }
            className="w-full rounded-xl border border-forest-900/15 bg-white p-3 text-sm text-forest-950 outline-none focus:border-forest-700"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-6 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {editingId
                ? isTa
                  ? 'புதுப்பிக்க'
                  : isHi
                  ? 'अपडेट करें'
                  : 'Update Entry'
                : isTa
                ? 'சேமி'
                : isHi
                ? 'सहेजें'
                : 'Save Entry'}
            </span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[44px] rounded-xl bg-mint-50 px-5 text-sm font-semibold text-forest-900 cursor-pointer"
            >
              {isTa ? 'ரத்து செய்' : isHi ? 'रद्द करें' : 'Cancel'}
            </button>
          )}
        </div>
      </form>

      {/* Search & Filters */}
      <div className="soft-card-sm rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-leaf-700" />
          <h2 className="text-sm font-bold text-forest-950">
            {isTa
              ? 'சேமிக்கப்பட்ட நாட்குறிப்பு பதிவுகள்'
              : isHi
              ? 'सहेजे गए डायरी रिकॉर्ड'
              : 'Saved Diary Records'}
            <span className="ml-2 text-xs font-semibold text-forest-900/60">
              ({filtered.length})
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/45" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isTa
                  ? 'தலைப்பு, இடம், குறிப்பு தேடுக...'
                  : isHi
                  ? 'शीर्षक, स्थान, नोट खोजें...'
                  : 'Search entries...'
              }
              className="min-h-[42px] w-full rounded-xl border border-forest-900/15 bg-white pl-9 pr-3 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="min-h-[42px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-forest-700"
          >
            <option value="all">
              {isTa ? 'அனைத்து செயல்பாடுகள்' : isHi ? 'सभी गतिविधियाँ' : 'All Activity Types'}
            </option>
            {DIARY_ACTIVITY_TYPES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="min-h-[42px] flex-1 rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-forest-700"
            />
            {(filterDate || filterCategory !== 'all' || search) && (
              <button
                type="button"
                onClick={() => {
                  setFilterDate('');
                  setFilterCategory('all');
                  setSearch('');
                }}
                className="min-h-[42px] rounded-xl bg-mint-50 px-3 text-xs font-semibold text-forest-900 cursor-pointer"
                title="Clear filters"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Records List */}
      {loadingEntries && entries.length === 0 ? (
        <div className="soft-card rounded-3xl p-8 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-leaf-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="soft-card rounded-3xl p-8 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-forest-900/35" />
          <p className="mt-2 text-sm font-semibold text-forest-950">
            {isTa
              ? 'நாட்குறிப்பு பதிவுகள் எதுவும் இல்லை.'
              : isHi
              ? 'कोई डायरी रिकॉर्ड नहीं मिला।'
              : 'No diary entries found yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article key={item.id} className="soft-card-sm rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-leaf-700">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.date}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{getActivityLabel(item.category)}</span>
                  </div>
                  <h3 className="text-base font-bold text-forest-950 break-words">{item.title}</h3>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewingEntry(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 hover:bg-mint-100 cursor-pointer"
                    aria-label={isTa ? 'விவரங்களைப் பார்க்க' : isHi ? 'विवरण देखें' : 'View details'}
                    title={isTa ? 'விவரங்களைப் பார்க்க' : isHi ? 'विवरण देखें' : 'View details'}
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 hover:bg-mint-100 cursor-pointer"
                    aria-label={isTa ? 'திருத்து' : isHi ? 'संपादित करें' : 'Edit'}
                    title={isTa ? 'திருத்து' : isHi ? 'संपादित करें' : 'Edit'}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingEntry(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                    aria-label={isTa ? 'நீக்கு' : isHi ? 'हटाएं' : 'Delete'}
                    title={isTa ? 'நீக்கு' : isHi ? 'हटाएं' : 'Delete'}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {(item.location || item.weatherNote) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-forest-900/75">
                  {item.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-leaf-700 shrink-0" />
                      {item.location}
                    </span>
                  )}
                  {item.weatherNote && (
                    <span className="inline-flex items-center gap-1">
                      <Cloud className="h-3.5 w-3.5 text-sky-700 shrink-0" />
                      <span>{item.weatherNote}</span>
                      <span className="text-[10px] font-semibold text-forest-900/55">
                        ({weatherBadgeLabel(item.weatherSource)})
                      </span>
                    </span>
                  )}
                </div>
              )}

              <p className="text-sm text-forest-900/85 leading-relaxed whitespace-pre-wrap break-words">
                {item.content}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* View Details Modal */}
      {viewingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/55 p-4 backdrop-blur-xs"
          onClick={() => setViewingEntry(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-leaf-700">
                  {viewingEntry.date} · {getActivityLabel(viewingEntry.category)}
                </p>
                <h2 className="mt-1 text-lg font-bold text-forest-950">{viewingEntry.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingEntry(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {viewingEntry.location && (
              <div className="rounded-xl bg-mint-50/70 p-3 text-xs text-forest-950">
                <p className="font-bold text-forest-900/70">
                  {isTa ? 'இருப்பிடம்' : isHi ? 'स्थान' : 'Location'}
                </p>
                <p className="mt-0.5 font-semibold">{viewingEntry.location}</p>
              </div>
            )}

            {viewingEntry.weatherNote && (
              <div className="rounded-xl bg-mint-50/70 p-3 text-xs text-forest-950">
                <p className="font-bold text-forest-900/70">
                  {isTa ? 'வானிலை' : isHi ? 'मौसम' : 'Weather'} · {weatherBadgeLabel(viewingEntry.weatherSource)}
                </p>
                <p className="mt-0.5 font-semibold">{viewingEntry.weatherNote}</p>
              </div>
            )}

            <div className="space-y-1">
              <p className="text-xs font-bold text-forest-900/70">
                Daily Activities (தினசரி செயல்பாடுகள்)
              </p>
              <p className="text-sm leading-relaxed text-forest-950 whitespace-pre-wrap break-words">
                {viewingEntry.content}
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const e = viewingEntry;
                  setViewingEntry(null);
                  handleStartEdit(e);
                }}
                className="min-h-[40px] rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                {isTa ? 'திருத்து' : isHi ? 'संपादित करें' : 'Edit Entry'}
              </button>
              <button
                type="button"
                onClick={() => setViewingEntry(null)}
                className="min-h-[40px] rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-900 cursor-pointer"
              >
                {isTa ? 'மூடு' : isHi ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (no window.confirm) */}
      {deletingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/55 p-4 backdrop-blur-xs"
          onClick={() => setDeletingEntry(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-bold text-forest-950">
              {isTa
                ? 'இந்தப் பதிவை நீக்கவா?'
                : isHi
                ? 'क्या यह प्रविष्टि हटाएं?'
                : 'Delete Diary Entry?'}
            </h2>
            <p className="text-sm text-forest-900/80">
              <strong>{deletingEntry.title}</strong> ({deletingEntry.date})
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeletingEntry(null)}
                disabled={deletingBusy}
                className="min-h-[40px] rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-900 cursor-pointer"
              >
                {isTa ? 'ரத்து செய்' : isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deletingBusy}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-700 px-4 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
              >
                {deletingBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isTa ? 'நீக்கு' : isHi ? 'हटाएं' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
