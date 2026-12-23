import { useCallback, useEffect, useState } from 'react';
import { CropRecord, Language, MoreSection, NavTab, NotificationRecord, WeatherResponse } from './types';
import { APP_ASSETS } from './lib/assets';
import { TopHeader } from './components/TopHeader';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { DoctorHubScreen } from './components/DoctorHubScreen';
import { FarmsHubScreen } from './components/FarmsHubScreen';
import { MarketScreen } from './components/MarketScreen';
import { AssistantScreen } from './components/AssistantScreen';
import { MoreScreen } from './components/MoreScreen';
import { VoiceAssistant } from './components/VoiceAssistant';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { createOwned, deleteOwned, listOwned, updateOwned } from './lib/ecoService';
import { OpeningIntroAnimation } from './components/OpeningIntroAnimation';
import { FeatureOnboardingSlides } from './components/FeatureOnboardingSlides';
import { RegisteredFarmerInfo, RegistrationScreen } from './components/RegistrationScreen';

const CROPS_STORAGE_KEY = 'pasumai_thozhil_crops_v1';
const LANG_STORAGE_KEY = 'pasumai_thozhil_lang_v1';
const SAVED_LOCATION_STORAGE_KEY = 'pasumai_thozhil_saved_location_v1';
const REGISTERED_USER_STORAGE_KEY = 'pasumai_thozhil_registered_user_v1';

function loadRegisteredUser(): RegisteredFarmerInfo | null {
  try {
    const raw = localStorage.getItem(REGISTERED_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RegisteredFarmerInfo>;
    if (typeof parsed.name === 'string' && parsed.name.trim().length > 0) {
      return {
        name: parsed.name.trim(),
        mobile: typeof parsed.mobile === 'string' ? parsed.mobile : '',
        otpVerified: Boolean(parsed.otpVerified),
        place: typeof parsed.place === 'string' ? parsed.place : '',
        district: typeof parsed.district === 'string' ? parsed.district : '',
        registeredAt: typeof parsed.registeredAt === 'string' ? parsed.registeredAt : '',
      };
    }
  } catch {
    // ignore invalid JSON
  }
  return null;
}

interface SavedAppLocation {
  lat: number;
  lon: number;
  isManual: boolean;
  label?: string;
  updatedAt?: string;
}

function loadSavedLocation(): SavedAppLocation | null {
  try {
    const raw = localStorage.getItem(SAVED_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedAppLocation>;
    if (typeof parsed.lat === 'number' && typeof parsed.lon === 'number' && Number.isFinite(parsed.lat) && Number.isFinite(parsed.lon)) {
      return {
        lat: parsed.lat,
        lon: parsed.lon,
        isManual: Boolean(parsed.isManual),
        label: typeof parsed.label === 'string' ? parsed.label : undefined,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
      };
    }
  } catch {
    // ignore invalid JSON
  }
  return null;
}

function saveLocation(loc: SavedAppLocation) {
  try {
    localStorage.setItem(
      SAVED_LOCATION_STORAGE_KEY,
      JSON.stringify({ ...loc, updatedAt: new Date().toISOString() })
    );
  } catch {
    // ignore quota errors
  }
}

function AppInner({ lang, setLang }: { lang: Language; setLang: (l: Language) => void }) {
  const { user, saveProfile } = useAuth();
  const [registeredUser, setRegisteredUser] = useState<RegisteredFarmerInfo | null>(() => loadRegisteredUser());
  const [onboardingStage, setOnboardingStage] = useState<'intro' | 'slides' | 'register' | 'done'>('intro');
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [moreSection, setMoreSection] = useState<MoreSection>('menu');
  const [navHistory, setNavHistory] = useState<Array<{ tab: NavTab; section: MoreSection }>>([]);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  // Weather & GPS state
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable'>(() => {
    const saved = loadSavedLocation();
    return saved && !saved.isManual ? 'granted' : 'idle';
  });
  const [coords, setCoords] = useState<SavedAppLocation | null>(() => loadSavedLocation());

  // Preserved localStorage crops state (auto-synced with Firestore when signed in & verified)
  const [crops, setCrops] = useState<CropRecord[]>(() => {
    try {
      const raw = localStorage.getItem(CROPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as CropRecord[];
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CROPS_STORAGE_KEY, JSON.stringify(crops));
    } catch {
      // ignore
    }
  }, [crops]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    listOwned<NotificationRecord>('notifications', user.uid, 30)
      .then(setNotifications)
      .catch(() => {});

    // Merge cloud crops with local crops if signed in
    listOwned<CropRecord & { ownerId?: string }>('crops', user.uid, 60)
      .then((cloudCrops) => {
        if (cloudCrops.length > 0) {
          setCrops((prev) => {
            const cloudIds = new Set(cloudCrops.map((c) => c.id));
            const localOnly = prev.filter((c) => !cloudIds.has(c.id));
            return [...cloudCrops, ...localOnly];
          });
        }
      })
      .catch(() => {});
  }, [user]);

  const fetchWeatherForCoords = useCallback(
    async (lat: number, lon: number, isManual: boolean, manualLabel?: string) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const resp = await fetch(
          `/api/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&lang=${encodeURIComponent(lang)}`
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Weather service unavailable.');
        const resolvedPlaceName = manualLabel || data.location.placeName;
        setWeather({
          ...(data as WeatherResponse),
          isManualSelection: isManual,
          location: {
            ...data.location,
            placeName: resolvedPlaceName,
          },
        });
        saveLocation({ lat, lon, isManual, label: resolvedPlaceName });
      } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'Unable to fetch live weather.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [lang]
  );

  const requestGpsLocation = useCallback(
    (silentIfSaved = false) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        if (!silentIfSaved) setGpsStatus('unavailable');
        return;
      }
      if (!silentIfSaved) {
        setGpsStatus('requesting');
        setWeatherError(null);
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const next: SavedAppLocation = {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            isManual: false,
          };
          setGpsStatus('granted');
          setCoords(next);
          saveLocation(next);
          void fetchWeatherForCoords(next.lat, next.lon, false);
        },
        (err) => {
          if (!silentIfSaved) {
            setGpsStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable');
          }
        },
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 }
      );
    },
    [fetchWeatherForCoords]
  );

  const handleSetAppLocation = useCallback(
    (lat: number, lon: number, label: string | undefined, isManual: boolean) => {
      const next: SavedAppLocation = { lat, lon, isManual, label };
      setCoords(next);
      if (!isManual) setGpsStatus('granted');
      saveLocation(next);
      void fetchWeatherForCoords(lat, lon, isManual, label);
    },
    [fetchWeatherForCoords]
  );

  const handleSelectPresetCity = (lat: number, lon: number, label: string) => {
    handleSetAppLocation(lat, lon, label, true);
  };

  const handleRefreshWeather = () => {
    if (coords) {
      void fetchWeatherForCoords(coords.lat, coords.lon, coords.isManual, coords.label);
    } else {
      requestGpsLocation(false);
    }
  };

  useEffect(() => {
    const saved = loadSavedLocation();
    if (saved) {
      void fetchWeatherForCoords(saved.lat, saved.lon, saved.isManual, saved.label);
    }
    // Check if geolocation permission is already granted or prompt once on first open
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((perm) => {
          if (perm.state === 'granted') {
            requestGpsLocation(Boolean(saved));
          } else if (perm.state === 'prompt' && !saved) {
            requestGpsLocation(false);
          } else if (perm.state === 'denied') {
            setGpsStatus('denied');
          }
        })
        .catch(() => {
          if (!saved) requestGpsLocation(false);
        });
    } else if (!saved) {
      requestGpsLocation(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigateTo = useCallback(
    (nextTab: NavTab, nextSection?: MoreSection) => {
      const targetSection: MoreSection = nextSection ?? (nextTab === 'more' ? 'menu' : moreSection);
      if (nextTab === activeTab && (nextTab !== 'more' || targetSection === moreSection)) return;
      setNavHistory((prev) => [...prev.slice(-24), { tab: activeTab, section: moreSection }]);
      setActiveTab(nextTab);
      if (nextTab === 'more') {
        setMoreSection(targetSection);
      } else if (nextSection !== undefined) {
        setMoreSection(nextSection);
      }
    },
    [activeTab, moreSection]
  );

  const handleChangeMoreSection = useCallback(
    (nextSection: MoreSection) => {
      if (nextSection === moreSection && activeTab === 'more') return;
      setNavHistory((prev) => [...prev.slice(-24), { tab: activeTab, section: moreSection }]);
      setActiveTab('more');
      setMoreSection(nextSection);
    },
    [activeTab, moreSection]
  );

  const openMoreSection = (s: MoreSection) => {
    navigateTo('more', s);
  };

  const handleGoBack = useCallback(() => {
    if (navHistory.length > 0) {
      const prevEntry = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      setActiveTab(prevEntry.tab);
      setMoreSection(prevEntry.section);
      return;
    }
    if (activeTab === 'more' && moreSection !== 'menu') {
      setMoreSection('menu');
      return;
    }
    if (activeTab !== 'home') {
      setActiveTab('home');
      setMoreSection('menu');
    }
  }, [navHistory, activeTab, moreSection]);

  const canGoBack = navHistory.length > 0 || activeTab !== 'home' || moreSection !== 'menu';

  const handleLoadDemoCrops = () => {
    const daysAgo = (n: number) =>
      new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const demoSamples: CropRecord[] = [
      {
        id: `demo_tomato_${Date.now()}`,
        cropKey: 'tomato',
        name: lang === 'ta' ? 'தக்காளி' : lang === 'hi' ? 'टमाटर' : 'Tomato',
        variety: 'PKM-1',
        sowingDate: daysAgo(42),
        fieldLocation: lang === 'ta' ? 'தஞ்சாவூர் வடக்கு' : lang === 'hi' ? 'तंजावुर उत्तर' : 'Thanjavur North',
        fieldSize: '1.5',
        fieldUnit: 'acre',
        notes: 'Demo sample record.',
        imageUrl: APP_ASSETS.cropTomato,
        isDemoSample: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: `demo_paddy_${Date.now() + 1}`,
        cropKey: 'paddy',
        name: lang === 'ta' ? 'நெல்' : lang === 'hi' ? 'धान' : 'Paddy',
        variety: 'ADT-43 / Ponni',
        sowingDate: daysAgo(68),
        fieldLocation: lang === 'ta' ? 'காவிரி படுகை' : lang === 'hi' ? 'कावेरी डेल्टा' : 'Cauvery Delta',
        fieldSize: '2.0',
        fieldUnit: 'acre',
        notes: 'Demo sample record.',
        imageUrl: APP_ASSETS.cropPaddy,
        isDemoSample: true,
        createdAt: new Date().toISOString(),
      },
    ];
    setCrops((prev) => [...demoSamples, ...prev]);
  };

  const buildCropCloudPayload = (c: CropRecord) => {
    const payload: Record<string, unknown> = {
      cropKey: c.cropKey.slice(0, 40),
      name: c.name.trim().slice(0, 100) || 'Crop',
      sowingDate: c.sowingDate,
      fieldSize: String(c.fieldSize || '1').slice(0, 24),
      fieldUnit: c.fieldUnit,
      status: c.status || 'active',
    };
    if (c.farmId) payload.farmId = c.farmId.slice(0, 128);
    if (c.variety) payload.variety = c.variety.slice(0, 100);
    if (c.fieldLocation) payload.fieldLocation = c.fieldLocation.slice(0, 160);
    if (c.notes) payload.notes = c.notes.slice(0, 600);
    if (typeof c.harvestYieldKg === 'number' && c.harvestYieldKg >= 0) {
      payload.harvestYieldKg = c.harvestYieldKg;
    }
    if (typeof c.isDemoSample === 'boolean') payload.isDemoSample = c.isDemoSample;
    return payload;
  };

  const handleAddCrop = async (c: CropRecord) => {
    setCrops((prev) => [c, ...prev]);
    if (user && user.emailVerified) {
      try {
        const cloudId = await createOwned('crops', 'crop', user.uid, buildCropCloudPayload(c), true);
        setCrops((prev) => prev.map((x) => (x.id === c.id ? { ...x, id: cloudId } : x)));
      } catch {
        // stays safely saved in localStorage
      }
    }
  };

  const handleUpdateCrop = async (updated: CropRecord) => {
    setCrops((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    if (user && user.emailVerified && updated.id.startsWith('crop_')) {
      try {
        await updateOwned('crops', updated.id, buildCropCloudPayload(updated), true);
      } catch {
        // stays safely updated in localStorage
      }
    }
  };

  const handleDeleteCrop = async (id: string) => {
    setCrops((prev) => prev.filter((c) => c.id !== id));
    if (user && user.emailVerified && id.startsWith('crop_')) {
      try {
        await deleteOwned('crops', id);
      } catch {
        // ignore if local-only
      }
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleRegistrationComplete = (info: RegisteredFarmerInfo) => {
    setRegisteredUser(info);
    try {
      localStorage.setItem(REGISTERED_USER_STORAGE_KEY, JSON.stringify(info));
    } catch {
      // ignore quota errors
    }
    if (user && user.emailVerified) {
      saveProfile({
        displayName: info.name,
        phone: info.mobile,
        village: info.place,
        district: info.district,
      }).catch(() => {});
    }
    setActiveTab('home');
    setMoreSection('menu');
    setOnboardingStage('done');
  };

  if (onboardingStage === 'intro') {
    return (
      <OpeningIntroAnimation
        lang={lang}
        onComplete={() => {
          setOnboardingStage('slides');
        }}
      />
    );
  }

  if (onboardingStage === 'slides') {
    return (
      <FeatureOnboardingSlides
        lang={lang}
        onComplete={() => {
          setOnboardingStage('register');
        }}
      />
    );
  }

  if (onboardingStage === 'register') {
    return (
      <RegistrationScreen
        lang={lang}
        defaultPlace={weather?.location.placeName}
        initialData={registeredUser}
        onComplete={handleRegistrationComplete}
      />
    );
  }

  return (
    <div className="nature-canvas min-h-dvh flex flex-col">
      <TopHeader
        lang={lang}
        onChangeLang={setLang}
        onOpenVoice={() => setVoiceOpen(true)}
        onOpenProfile={() => openMoreSection('profile')}
        onOpenNotifications={() => openMoreSection('notifications')}
        onBack={handleGoBack}
        canGoBack={canGoBack}
        unreadCount={unreadCount}
      />

      <main className="flex-1 w-full">
        {activeTab === 'home' && (
          <HomeScreen
            lang={lang}
            weather={weather}
            weatherLoading={weatherLoading}
            weatherError={weatherError}
            gpsStatus={gpsStatus}
            onRequestGps={() => requestGpsLocation(false)}
            onSelectPresetCity={handleSelectPresetCity}
            onRefreshWeather={handleRefreshWeather}
            onNavigate={(tab) => navigateTo(tab)}
            onOpenMoreSection={openMoreSection}
            crops={crops}
            registeredUserName={registeredUser?.name}
          />
        )}

        {activeTab === 'doctor' && <DoctorHubScreen lang={lang} />}

        {activeTab === 'farms' && (
          <FarmsHubScreen
            lang={lang}
            crops={crops}
            onAddCrop={(c) => void handleAddCrop(c)}
            onUpdateCrop={(c) => void handleUpdateCrop(c)}
            onDeleteCrop={(id) => void handleDeleteCrop(id)}
            onLoadDemoCrops={handleLoadDemoCrops}
            currentLocationName={weather?.location.placeName}
          />
        )}

        {activeTab === 'market' && <MarketScreen lang={lang} />}

        {activeTab === 'assistant' && <AssistantScreen lang={lang} weather={weather} crops={crops} />}

        {activeTab === 'more' && (
          <MoreScreen
            lang={lang}
            section={moreSection}
            onChangeSection={handleChangeMoreSection}
            weather={weather}
            savedCoords={coords}
            onLocationChange={handleSetAppLocation}
            crops={crops}
            notifications={notifications}
            onChangeNotifications={setNotifications}
          />
        )}
      </main>

      {activeTab !== 'assistant' && (
        <VoiceAssistant
          lang={lang}
          isOpen={voiceOpen}
          onOpen={() => setVoiceOpen(true)}
          onClose={() => setVoiceOpen(false)}
          weather={weather}
          crops={crops}
        />
      )}

      <OfflineIndicator lang={lang} />
      <BottomNav
        activeTab={activeTab}
        onSelect={(tab) => {
          navigateTo(tab, tab === 'more' ? 'menu' : undefined);
        }}
        lang={lang}
      />
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ta' || saved === 'en' || saved === 'hi') return saved;
    } catch {
      // ignore
    }
    return 'ta';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <ErrorBoundary>
      <AuthProvider defaultLang={lang}>
        <AppInner lang={lang} setLang={setLang} />
      </AuthProvider>
    </ErrorBoundary>
  );
}
