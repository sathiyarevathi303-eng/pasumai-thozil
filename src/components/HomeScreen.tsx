import {
  MapPin,
  RefreshCw,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudFog,
  Droplets,
  Wind,
  Compass,
  Umbrella,
  ScanLine,
  Sprout,
  ChevronRight,
  AlertCircle,
  AlertTriangle,
  BookOpen,
  ShieldCheck,
  Newspaper,
  LayoutGrid,
} from 'lucide-react';
import { CropRecord, Language, MoreSection, NavTab, WeatherResponse } from '../types';
import { TRANSLATIONS } from '../lib/i18n';
import { APP_ASSETS, TN_PRESET_LOCATIONS } from '../lib/assets';
import {
  buildTodayWeatherSummary,
  describeWeatherCode,
  windDegreesToDirection,
} from '../lib/weatherUtils';
import { computeCropSchedule } from '../lib/cropSchedules';

interface HomeScreenProps {
  lang: Language;
  weather: WeatherResponse | null;
  weatherLoading: boolean;
  weatherError: string | null;
  gpsStatus: 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';
  onRequestGps: () => void;
  onSelectPresetCity: (lat: number, lon: number, label: string) => void;
  onRefreshWeather: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenMoreSection: (section: MoreSection) => void;
  crops: CropRecord[];
  registeredUserName?: string;
}

function WeatherGlyph({ code, className = 'h-6 w-6' }: { code: number; className?: string }) {
  const { kind } = describeWeatherCode(code, 'en');
  if (kind === 'sun') return <Sun className={`${className} text-amber-500`} />;
  if (kind === 'rain') return <CloudRain className={`${className} text-sky-600`} />;
  if (kind === 'storm') return <CloudLightning className={`${className} text-indigo-600`} />;
  if (kind === 'fog') return <CloudFog className={`${className} text-slate-500`} />;
  return <Cloud className={`${className} text-slate-500`} />;
}

export function HomeScreen({
  lang,
  weather,
  weatherLoading,
  weatherError,
  gpsStatus,
  onRequestGps,
  onSelectPresetCity,
  onRefreshWeather,
  onNavigate,
  onOpenMoreSection,
  crops,
  registeredUserName,
}: HomeScreenProps) {
  const t = TRANSLATIONS[lang];
  const firstCrop = crops[0];
  const firstCropSchedule = firstCrop
    ? computeCropSchedule(firstCrop.cropKey, firstCrop.sowingDate, lang)
    : null;

  const quickTools = [
    {
      label: 'Farm Diary',
      tamilLabel: 'பண்ணை நாட்குறிப்பு',
      Icon: BookOpen,
      action: () => onOpenMoreSection('diary'),
    },
    {
      label: 'Agriculture News',
      tamilLabel: 'விவசாயச் செய்திகள்',
      Icon: Newspaper,
      action: () => onOpenMoreSection('news'),
    },
    {
      label: 'Crop Advisor',
      tamilLabel: 'பயிர் ஆலோசகர்',
      Icon: Sprout,
      action: () => onOpenMoreSection('recommend'),
    },
    {
      label: 'More Features',
      tamilLabel: 'மேலும் அம்சங்கள்',
      Icon: LayoutGrid,
      action: () => onOpenMoreSection('menu'),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pt-5 pb-28 sm:px-6">
      {/* Hero Banner with Tamil Nadu Farm Photograph */}
      <section className="relative overflow-hidden rounded-3xl soft-card">
        <div className="relative h-48 w-full sm:h-56 bg-forest-900">
          <img
            src={APP_ASSETS.heroFarm}
            alt={t.appName}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/45 to-forest-950/15" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <p className="text-xs font-medium text-mint-100/95 tracking-wide">{t.tagline}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl text-balance">
              {registeredUserName
                ? lang === 'ta'
                  ? `வணக்கம் ${registeredUserName}`
                  : lang === 'hi'
                  ? `स्वागत है ${registeredUserName}`
                  : `Welcome ${registeredUserName}`
                : t.home.greeting}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-white/90 leading-relaxed">
              {t.home.subtitle}
            </p>
          </div>
        </div>

        {/* Location Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-leaf-600" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-forest-900/60">
                <span>{t.home.locationLabel}</span>
                {weather && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {weather.isManualSelection ? t.home.manualLocationTag : t.home.liveGpsTag}
                    </span>
                  </>
                )}
              </div>
              <p className="truncate text-sm font-semibold text-forest-950">
                {weather ? weather.location.placeName : '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRequestGps}
              disabled={gpsStatus === 'requesting' || weatherLoading}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-3.5 text-xs font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{t.home.useGps}</span>
            </button>
            {weather && (
              <button
                type="button"
                onClick={onRefreshWeather}
                disabled={weatherLoading}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint-50 text-forest-900 transition hover:bg-mint-100 disabled:opacity-60 cursor-pointer"
                aria-label={t.home.refreshWeather}
                title={t.home.refreshWeather}
              >
                <RefreshCw className={`h-4 w-4 ${weatherLoading ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Primary Quick Access — Only 4 Cards */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quickTools.map(({ label, tamilLabel, Icon, action }) => (
          <button
            key={label}
            type="button"
            onClick={action}
            className="soft-card-sm flex flex-col items-center justify-center gap-2 rounded-2xl p-4 text-center transition hover:bg-mint-50 cursor-pointer"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-50 text-forest-900">
              <Icon className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <span className="block text-xs font-bold leading-tight text-forest-950">
                {label}
              </span>
              <span className="block text-[11px] font-medium leading-tight text-forest-900/70">
                ({tamilLabel})
              </span>
            </div>
          </button>
        ))}
      </section>

      {/* Weather Risk Alerts */}
      {weather?.alerts && weather.alerts.length > 0 && (
        <section className="space-y-2">
          {weather.alerts.map((alert) => (
            <div
              key={alert.code}
              className={`soft-card-sm rounded-2xl p-4 flex items-start gap-3 ${
                alert.level === 'high'
                  ? 'bg-red-50 border border-red-200'
                  : alert.level === 'moderate'
                  ? 'bg-amber-50 border border-amber-200'
                  : 'bg-mint-50 border border-forest-900/10'
              }`}
            >
              {alert.level === 'info' ? (
                <ShieldCheck className="h-5 w-5 shrink-0 text-forest-800 mt-0.5" />
              ) : (
                <AlertTriangle
                  className={`h-5 w-5 shrink-0 mt-0.5 ${
                    alert.level === 'high' ? 'text-red-700' : 'text-amber-700'
                  }`}
                />
              )}
              <div>
                <p className="text-xs font-bold text-forest-950">{alert.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-forest-900/80">{alert.advice}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Live Weather Section */}
      <section className="space-y-4">
        {weatherLoading && !weather && (
          <div className="soft-card rounded-3xl p-8 text-center">
            <RefreshCw className="mx-auto h-7 w-7 animate-spin text-leaf-600" />
            <p className="mt-3 text-sm font-medium text-forest-900">{t.home.loadingWeather}</p>
          </div>
        )}

        {(weatherError || gpsStatus === 'denied' || gpsStatus === 'unavailable') && !weather && (
          <div className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-forest-950">
                  {gpsStatus === 'denied'
                    ? t.home.gpsDenied
                    : gpsStatus === 'unavailable'
                    ? t.home.gpsUnavailable
                    : t.home.weatherError}
                </p>
                {weatherError && gpsStatus !== 'denied' && gpsStatus !== 'unavailable' && (
                  <p className="text-xs text-forest-900/70">{weatherError}</p>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-forest-900/70">{t.home.chooseLocationPrompt}</p>
              <div className="flex flex-wrap gap-2">
                {TN_PRESET_LOCATIONS.map((city) => (
                  <button
                    key={city.key}
                    type="button"
                    onClick={() => onSelectPresetCity(city.lat, city.lon, city.name[lang])}
                    className="min-h-[40px] rounded-xl bg-mint-50 px-3.5 text-xs font-medium text-forest-900 border border-forest-900/10 transition hover:bg-forest-900 hover:text-white cursor-pointer"
                  >
                    {city.name[lang]}
                  </button>
                ))}
              </div>
            </div>

            {weatherError && (
              <button
                type="button"
                onClick={onRequestGps}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t.home.retry}</span>
              </button>
            )}
          </div>
        )}

        {!weather && !weatherLoading && !weatherError && gpsStatus === 'idle' && (
          <div className="soft-card rounded-3xl p-6 space-y-4">
            <p className="text-sm font-medium text-forest-900">{t.home.chooseLocationPrompt}</p>
            <div className="flex flex-wrap gap-2">
              {TN_PRESET_LOCATIONS.map((city) => (
                <button
                  key={city.key}
                  type="button"
                  onClick={() => onSelectPresetCity(city.lat, city.lon, city.name[lang])}
                  className="min-h-[40px] rounded-xl bg-mint-50 px-3.5 text-xs font-medium text-forest-900 border border-forest-900/10 transition hover:bg-forest-900 hover:text-white cursor-pointer"
                >
                  {city.name[lang]}
                </button>
              ))}
            </div>
          </div>
        )}

        {weather && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
              <div className="soft-card rounded-3xl p-6 lg:col-span-5 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-forest-900/60">{t.home.sourceLabel}</p>
                    <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-5xl font-bold tracking-tight text-forest-950">
                        {Math.round(weather.current.temperature)}°
                      </span>
                      <span className="text-xl font-semibold text-forest-800">C</span>
                    </div>
                    <p className="mt-1.5 text-base font-semibold text-forest-800">
                      {describeWeatherCode(weather.current.weatherCode, lang).label}
                    </p>
                    <p className="mt-1 text-xs text-forest-900/65 tabular-nums">
                      {t.home.feelsLike} {Math.round(weather.current.apparentTemperature)}°C ·{' '}
                      {t.home.todayHighLow} {Math.round(weather.today.tempMax)}° /{' '}
                      {Math.round(weather.today.tempMin)}°
                    </p>
                  </div>
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-mint-50">
                    <WeatherGlyph code={weather.current.weatherCode} className="h-9 w-9" />
                  </div>
                </div>

                <div className="mt-5 border-t border-forest-900/8 pt-4">
                  <p className="text-xs font-semibold text-forest-900">{t.home.todaySummary}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-forest-900/80">
                    {buildTodayWeatherSummary(
                      weather.today.tempMax,
                      weather.today.tempMin,
                      weather.today.rainProbMax,
                      weather.today.rainSum,
                      weather.today.windSpeedMax,
                      lang
                    )}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
                <div className="soft-card-sm rounded-2xl p-4 flex flex-col justify-between">
                  <Umbrella className="h-5 w-5 text-sky-600" />
                  <div className="mt-3">
                    <p className="text-xs text-forest-900/60">{t.home.rainProb}</p>
                    <p className="mt-0.5 text-2xl font-bold text-forest-950 tabular-nums">
                      {weather.today.rainProbMax}%
                    </p>
                  </div>
                </div>

                <div className="soft-card-sm rounded-2xl p-4 flex flex-col justify-between">
                  <CloudRain className="h-5 w-5 text-blue-600" />
                  <div className="mt-3">
                    <p className="text-xs text-forest-900/60">{t.home.rainfall}</p>
                    <p className="mt-0.5 text-2xl font-bold text-forest-950 tabular-nums">
                      {weather.today.rainSum.toFixed(1)}{' '}
                      <span className="text-sm font-medium text-forest-900/65">mm</span>
                    </p>
                  </div>
                </div>

                <div className="soft-card-sm rounded-2xl p-4 flex flex-col justify-between">
                  <Droplets className="h-5 w-5 text-teal-600" />
                  <div className="mt-3">
                    <p className="text-xs text-forest-900/60">{t.home.humidity}</p>
                    <p className="mt-0.5 text-2xl font-bold text-forest-950 tabular-nums">
                      {weather.current.humidity}%
                    </p>
                  </div>
                </div>

                <div className="soft-card-sm rounded-2xl p-4 flex flex-col justify-between">
                  <Wind className="h-5 w-5 text-leaf-600" />
                  <div className="mt-3">
                    <p className="text-xs text-forest-900/60">{t.home.windSpeed}</p>
                    <p className="mt-0.5 text-2xl font-bold text-forest-950 tabular-nums">
                      {Math.round(weather.current.windSpeed)}{' '}
                      <span className="text-sm font-medium text-forest-900/65">km/h</span>
                    </p>
                  </div>
                </div>

                <div className="soft-card-sm rounded-2xl p-4 flex flex-col justify-between">
                  <Compass className="h-5 w-5 text-forest-800" />
                  <div className="mt-3">
                    <p className="text-xs text-forest-900/60">{t.home.windDir}</p>
                    <p className="mt-0.5 text-lg font-bold text-forest-950 leading-tight">
                      {windDegreesToDirection(weather.current.windDirection, lang)}
                    </p>
                    <p className="text-[11px] text-forest-900/55 tabular-nums">
                      {Math.round(weather.current.windDirection)}°
                    </p>
                  </div>
                </div>

                <div className="soft-card-sm rounded-2xl p-4 flex flex-col justify-between">
                  <Sun className="h-5 w-5 text-amber-500" />
                  <div className="mt-3">
                    <p className="text-xs text-forest-900/60">{t.home.todayHighLow}</p>
                    <p className="mt-0.5 text-2xl font-bold text-forest-950 tabular-nums">
                      {Math.round(weather.today.tempMax)}°
                    </p>
                    <p className="text-[11px] text-forest-900/60 tabular-nums">
                      {Math.round(weather.today.tempMin)}°C min
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Hourly Strip */}
            <div className="soft-card rounded-3xl p-5">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <h2 className="text-sm font-bold text-forest-950">{t.home.nextHours}</h2>
                <span className="text-xs text-forest-900/55 tabular-nums">
                  {new Date(weather.fetchedAt).toLocaleTimeString(
                    lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN',
                    { hour: '2-digit', minute: '2-digit' }
                  )}
                </span>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                {weather.hourly.map((hr, idx) => (
                  <div
                    key={hr.time}
                    className={`flex min-w-[74px] shrink-0 flex-col items-center gap-2 rounded-2xl px-2.5 py-3 text-center ${
                      idx === 0 ? 'bg-forest-900 text-white' : 'bg-mint-50/80 text-forest-950'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-medium tabular-nums ${
                        idx === 0 ? 'text-mint-100' : 'text-forest-900/65'
                      }`}
                    >
                      {hr.time.slice(11, 16)}
                    </span>
                    <WeatherGlyph code={hr.weatherCode} className="h-5 w-5" />
                    <span className="text-sm font-bold tabular-nums">{Math.round(hr.temp)}°</span>
                    <span
                      className={`text-[10px] font-medium tabular-nums ${
                        idx === 0 ? 'text-sky-200' : 'text-sky-700'
                      }`}
                    >
                      {hr.rainProb}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* City Presets */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {TN_PRESET_LOCATIONS.map((city) => (
                <button
                  key={city.key}
                  type="button"
                  onClick={() => onSelectPresetCity(city.lat, city.lon, city.name[lang])}
                  className="min-h-[36px] shrink-0 rounded-xl bg-white/90 px-3 text-xs font-medium text-forest-900/80 shadow-xs transition hover:bg-forest-900 hover:text-white cursor-pointer"
                >
                  {city.name[lang]}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Primary Action Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('doctor')}
          className="soft-card group flex flex-col justify-between rounded-3xl p-5 text-left transition hover:shadow-[0_10px_28px_-8px_rgba(20,83,45,0.16)] cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-900 text-white">
              <ScanLine className="h-6 w-6" />
            </div>
            <ChevronRight className="h-5 w-5 text-forest-900/40 group-hover:translate-x-0.5 group-hover:text-forest-900" />
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-bold text-forest-950">{t.home.quickScanTitle}</h2>
            <p className="mt-1 text-sm text-forest-900/70 leading-relaxed">{t.home.quickScanDesc}</p>
            <p className="mt-3 text-xs font-semibold text-leaf-700">{t.home.openScan} →</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('farms')}
          className="soft-card group flex flex-col justify-between rounded-3xl p-5 text-left transition hover:shadow-[0_10px_28px_-8px_rgba(20,83,45,0.16)] cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-leaf-600 text-white">
              <Sprout className="h-6 w-6" />
            </div>
            <ChevronRight className="h-5 w-5 text-forest-900/40 group-hover:translate-x-0.5 group-hover:text-forest-900" />
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-bold text-forest-950">{t.home.quickCropsTitle}</h2>
            <p className="mt-1 text-sm text-forest-900/70 leading-relaxed">
              {firstCrop && firstCropSchedule
                ? `${firstCrop.name} · ${t.crops.dayRange} ${firstCropSchedule.daysAfterSowing} · ${firstCropSchedule.currentStage.title[lang]}`
                : t.home.quickCropsEmpty}
            </p>
            <p className="mt-3 text-xs font-semibold text-leaf-700">
              {t.home.openCrops} {crops.length > 0 ? `(${crops.length})` : ''} →
            </p>
          </div>
        </button>
      </section>
    </div>
  );
}
