import { useRef, useState } from 'react';
import {
  Sprout,
  Plus,
  Calendar,
  MapPin,
  Ruler,
  Droplets,
  Bug,
  FlaskConical,
  ShieldCheck,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  Upload,
  Pencil,
  CloudCheck,
} from 'lucide-react';
import { CropKey, CropRecord, Language } from '../types';
import { TRANSLATIONS } from '../lib/i18n';
import { ECO_I18N } from '../lib/ecoI18n';
import { APP_ASSETS } from '../lib/assets';
import { CROP_PROFILES, computeCropSchedule } from '../lib/cropSchedules';

interface CropsScreenProps {
  lang: Language;
  crops: CropRecord[];
  onAddCrop: (crop: CropRecord) => void;
  onUpdateCrop: (crop: CropRecord) => void;
  onDeleteCrop: (id: string) => void;
  onLoadDemoCrops: () => void;
  currentLocationName?: string;
  isCloudSignedIn?: boolean;
}

const CROP_KEYS: CropKey[] = [
  'paddy',
  'tomato',
  'chilli',
  'brinjal',
  'groundnut',
  'cotton',
  'onion',
  'turmeric',
  'banana',
  'sugarcane',
  'custom',
];

function getDefaultCropImage(cropKey: CropKey): string | undefined {
  if (cropKey === 'paddy') return APP_ASSETS.cropPaddy;
  if (cropKey === 'tomato') return APP_ASSETS.cropTomato;
  return undefined;
}

export function CropsScreen({
  lang,
  crops,
  onAddCrop,
  onUpdateCrop,
  onDeleteCrop,
  onLoadDemoCrops,
  currentLocationName,
  isCloudSignedIn,
}: CropsScreenProps) {
  const t = TRANSLATIONS[lang];
  const et = ECO_I18N[lang];
  const fileRef = useRef<HTMLInputElement>(null);

  const [view, setView] = useState<'list' | 'add'>(crops.length > 0 ? 'list' : 'add');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(crops[0]?.id ?? null);
  const [justSaved, setJustSaved] = useState(false);

  // Add/Edit Crop form state
  const [cropKey, setCropKey] = useState<CropKey>('tomato');
  const [name, setName] = useState(CROP_PROFILES.tomato.label[lang]);
  const [variety, setVariety] = useState(CROP_PROFILES.tomato.sampleVariety);
  const [sowingDate, setSowingDate] = useState(() => {
    const d = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [fieldLocation, setFieldLocation] = useState(currentLocationName || '');
  const [fieldSize, setFieldSize] = useState('1.5');
  const [fieldUnit, setFieldUnit] = useState<'acre' | 'cent' | 'hectare'>('acre');
  const [status, setStatus] = useState<'active' | 'harvested' | 'archived'>('active');
  const [harvestYieldKg, setHarvestYieldKg] = useState('');
  const [notes, setNotes] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(APP_ASSETS.cropTomato);

  const resetForm = () => {
    setEditingId(null);
    setCropKey('tomato');
    setName(CROP_PROFILES.tomato.label[lang]);
    setVariety(CROP_PROFILES.tomato.sampleVariety);
    setSowingDate(new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    setFieldLocation(currentLocationName || '');
    setFieldSize('1.5');
    setFieldUnit('acre');
    setStatus('active');
    setHarvestYieldKg('');
    setNotes('');
    setImageUrl(APP_ASSETS.cropTomato);
  };

  const startEditCrop = (crop: CropRecord) => {
    setEditingId(crop.id);
    setCropKey(crop.cropKey);
    setName(crop.name);
    setVariety(crop.variety);
    setSowingDate(crop.sowingDate);
    setFieldLocation(crop.fieldLocation);
    setFieldSize(crop.fieldSize);
    setFieldUnit(crop.fieldUnit);
    setStatus(crop.status || 'active');
    setHarvestYieldKg(crop.harvestYieldKg ? String(crop.harvestYieldKg) : '');
    setNotes(crop.notes);
    setImageUrl(crop.imageUrl || getDefaultCropImage(crop.cropKey));
    setView('add');
  };

  const handleSelectCropKey = (key: CropKey) => {
    setCropKey(key);
    const prof = CROP_PROFILES[key];
    setName(key === 'custom' ? '' : prof.label[lang]);
    setVariety(key === 'custom' ? '' : prof.sampleVariety);
    setImageUrl(getDefaultCropImage(key));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || CROP_PROFILES[cropKey].label[lang];
    const parsedYield = Number(harvestYieldKg);
    const existing = editingId ? crops.find((c) => c.id === editingId) : undefined;
    const payload: CropRecord = {
      id: existing ? existing.id : `crop_${Date.now()}`,
      farmId: existing?.farmId,
      cropKey,
      name: finalName,
      variety: variety.trim() || CROP_PROFILES[cropKey].sampleVariety,
      sowingDate,
      fieldLocation: fieldLocation.trim() || currentLocationName || '—',
      fieldSize: fieldSize.trim() || '1',
      fieldUnit,
      status,
      harvestYieldKg: Number.isFinite(parsedYield) && parsedYield > 0 ? parsedYield : undefined,
      notes: notes.trim(),
      imageUrl: imageUrl || getDefaultCropImage(cropKey),
      isDemoSample: existing?.isDemoSample,
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };
    if (existing) {
      onUpdateCrop(payload);
    } else {
      onAddCrop(payload);
    }
    setExpandedId(payload.id);
    setJustSaved(true);
    setView('list');
    resetForm();
    window.setTimeout(() => setJustSaved(false), 3000);
  };

  const unitLabel = (unit: 'acre' | 'cent' | 'hectare') => {
    if (unit === 'cent') return t.crops.unitCent;
    if (unit === 'hectare') return t.crops.unitHectare;
    return t.crops.unitAcre;
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pt-5 pb-28 sm:px-6">
      {/* Header + Segmented View Switch */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950 sm:text-3xl">
            {t.crops.title}
          </h1>
          <p className="mt-1 text-sm text-forest-900/70">{t.crops.subtitle}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-leaf-700">
            <CloudCheck className="h-3.5 w-3.5" />
            <span>{isCloudSignedIn ? et.crops.cloudSynced : et.crops.localOnly}</span>
          </p>
        </div>

        <div className="inline-flex rounded-2xl bg-white p-1 soft-card-sm self-start">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setView('list');
            }}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              view === 'list' ? 'bg-forest-900 text-white' : 'text-forest-900/70 hover:text-forest-950'
            }`}
          >
            {t.crops.myCropsTab} ({crops.length})
          </button>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setView('add');
            }}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              view === 'add' ? 'bg-forest-900 text-white' : 'text-forest-900/70 hover:text-forest-950'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{editingId ? et.crops.editCrop : t.crops.addCropTab}</span>
          </button>
        </div>
      </div>

      {justSaved && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{t.crops.cropSaved}</span>
        </div>
      )}

      {/* MY CROPS LIST */}
      {view === 'list' && (
        <div className="space-y-4">
          {crops.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-mint-50 text-forest-800">
                <Sprout className="h-8 w-8" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-lg font-bold text-forest-950">{t.crops.emptyTitle}</h2>
                <p className="text-sm text-forest-900/70 leading-relaxed">{t.crops.emptyDesc}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setView('add')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-forest-900 px-6 text-sm font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.crops.addFirstBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLoadDemoCrops();
                  }}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-mint-100 px-6 text-sm font-semibold text-forest-900 transition hover:bg-mint-50 cursor-pointer"
                >
                  <Sprout className="h-4 w-4" />
                  <span>{t.crops.loadDemoBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            crops.map((crop) => {
              const schedule = computeCropSchedule(crop.cropKey, crop.sowingDate, lang);
              const isExpanded = expandedId === crop.id;

              return (
                <article key={crop.id} className="soft-card overflow-hidden rounded-3xl">
                  {/* Card Top Summary */}
                  <div className="p-4 sm:p-5">
                    <div className="flex gap-4 items-start">
                      {/* Crop Image or clean botanical fallback */}
                      <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-mint-100 to-emerald-50 flex items-center justify-center">
                        {crop.imageUrl ? (
                          <img
                            src={crop.imageUrl}
                            alt={crop.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Sprout className="h-9 w-9 text-forest-800" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs text-forest-900/60 truncate">
                              {crop.variety}
                              {' · '}
                              {crop.fieldSize} {unitLabel(crop.fieldUnit)}
                              {crop.status === 'harvested' ? ` · ${et.common.harvested}` : crop.status === 'archived' ? ` · ${et.common.archived}` : ''}
                              {crop.harvestYieldKg ? ` · ${crop.harvestYieldKg} kg` : ''}
                              {crop.isDemoSample ? ` · ${t.crops.demoTag}` : ''}
                            </p>
                            <h2 className="mt-0.5 text-lg font-bold text-forest-950 truncate">
                              {crop.name}
                            </h2>
                          </div>

                          <div className="text-right shrink-0 tabular-nums">
                            <p className="text-2xl font-bold text-forest-900 leading-none">
                              {schedule.isPreSowing ? '—' : schedule.daysAfterSowing}
                            </p>
                            <p className="mt-0.5 text-[11px] text-forest-900/60">
                              {schedule.isPreSowing ? t.crops.preSowing : t.crops.daysAfterSowing}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-forest-900/70">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-leaf-600" />
                            <span>{crop.fieldLocation}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="h-3.5 w-3.5 text-forest-800" />
                            <span>{t.crops.harvestEta}: {schedule.harvestDateFormatted}</span>
                          </span>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-3 space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-forest-900 truncate">
                              {t.crops.currentStage}: {schedule.currentStage.title[lang]}
                            </span>
                            <span className="text-leaf-700 tabular-nums shrink-0 ml-2">
                              {schedule.progressPercent}%
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-mint-50">
                            <div
                              className="h-full rounded-full bg-leaf-600 transition-all duration-500"
                              style={{ width: `${schedule.progressPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Toggle / Delete Actions */}
                    <div className="mt-4 flex items-center justify-between border-t border-forest-900/8 pt-3">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : crop.id)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-bold text-forest-900 cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                        <span>{t.crops.fullTimeline}</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditCrop(crop)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-forest-900 transition hover:bg-mint-50 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{et.crops.editCrop}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCrop(crop.id)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-red-700 transition hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{t.crops.deleteCrop}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Stage-Wise Growth Schedule & Reminders */}
                  {isExpanded && (
                    <div className="border-t border-forest-900/8 bg-mint-50/45 p-4 sm:p-6 space-y-5">
                      {crop.cropKey === 'custom' && (
                        <p className="text-xs text-forest-900/70">{t.crops.customNotice}</p>
                      )}

                      {/* Active Stage Reminders Grid */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold text-forest-950">
                          {t.crops.remindersTitle} — {schedule.currentStage.title[lang]}
                        </h3>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl bg-white p-3.5 shadow-xs">
                            <p className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
                              <FlaskConical className="h-4 w-4 text-emerald-700" />
                              <span>{t.crops.fertilizerLabel}</span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-forest-900/80">
                              {schedule.currentStage.fertilizer[lang]}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-white p-3.5 shadow-xs">
                            <p className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
                              <Droplets className="h-4 w-4 text-sky-600" />
                              <span>{t.crops.waterLabel}</span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-forest-900/80">
                              {schedule.currentStage.irrigation[lang]}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-white p-3.5 shadow-xs">
                            <p className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
                              <Bug className="h-4 w-4 text-amber-600" />
                              <span>{t.crops.diseaseCheckLabel}</span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-forest-900/80">
                              {schedule.currentStage.diseaseCheck[lang]}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-white p-3.5 shadow-xs">
                            <p className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
                              <ShieldCheck className="h-4 w-4 text-leaf-600" />
                              <span>{t.crops.treatmentLabel}</span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-forest-900/80">
                              {schedule.currentStage.treatmentNote[lang]}
                            </p>
                          </div>
                        </div>

                        {schedule.nextStage ? (
                          <div className="rounded-2xl bg-forest-900 px-4 py-3 text-white flex items-start gap-2.5">
                            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                            <div className="text-xs leading-relaxed">
                              <span className="font-bold text-emerald-200">
                                {t.crops.nextActivity} ({t.crops.dayRange} {schedule.nextStage.startDay}+):{' '}
                              </span>
                              <span>{schedule.nextStage.title[lang]} — {schedule.nextStage.activities[lang]}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-2xl bg-emerald-700 px-4 py-3 text-white text-xs font-semibold flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>{t.crops.harvestReadyLabel}</span>
                          </div>
                        )}
                      </div>

                      {/* 6-Stage Growth Timeline */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold text-forest-950">
                          {t.crops.fullTimeline} ({schedule.totalDays} {t.crops.dayRange})
                        </h3>
                        <div className="space-y-2.5">
                          {schedule.profile.stages.map((st, idx) => {
                            const isDone = idx < schedule.currentStageIndex;
                            const isActive = idx === schedule.currentStageIndex;
                            return (
                              <div
                                key={st.key}
                                className={`rounded-2xl p-3.5 transition ${
                                  isActive
                                    ? 'bg-white shadow-sm ring-1 ring-leaf-600/35'
                                    : isDone
                                    ? 'bg-white/65'
                                    : 'bg-white/50'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-start gap-2.5">
                                    <span
                                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                                        isDone
                                          ? 'bg-emerald-600 text-white'
                                          : isActive
                                          ? 'bg-forest-900 text-white'
                                          : 'bg-mint-100 text-forest-800'
                                      }`}
                                    >
                                      {isDone ? '✓' : idx + 1}
                                    </span>
                                    <div>
                                      <p className="text-sm font-bold text-forest-950">
                                        {st.title[lang]}
                                      </p>
                                      <p className="mt-0.5 text-xs text-forest-900/75 leading-relaxed">
                                        {st.activities[lang]}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="shrink-0 text-right tabular-nums">
                                    <p className="text-[11px] font-semibold text-forest-900/65 whitespace-nowrap">
                                      {t.crops.dayRange} {st.startDay}–{st.endDay}
                                    </p>
                                    <p
                                      className={`text-[10px] font-semibold ${
                                        isDone
                                          ? 'text-emerald-700'
                                          : isActive
                                          ? 'text-forest-900'
                                          : 'text-forest-900/45'
                                      }`}
                                    >
                                      {isDone
                                        ? t.crops.completedLabel
                                        : isActive
                                        ? t.crops.activeLabel
                                        : t.crops.upcomingLabel}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {crop.notes && (
                        <p className="text-xs text-forest-900/70 border-t border-forest-900/8 pt-3">
                          <span className="font-semibold">{t.crops.notes}:</span> {crop.notes}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* ADD NEW CROP FORM */}
      {view === 'add' && (
        <form onSubmit={handleSubmit} className="soft-card rounded-3xl p-5 sm:p-7 space-y-5">
          {/* Quick crop type chips */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-forest-950 block">
              {t.crops.cropType}
            </label>
            <div className="flex flex-wrap gap-2">
              {CROP_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectCropKey(key)}
                  className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition cursor-pointer ${
                    cropKey === key
                      ? 'bg-forest-900 text-white'
                      : 'bg-mint-50 text-forest-900 hover:bg-mint-100'
                  }`}
                >
                  {CROP_PROFILES[key].label[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="crop-name" className="text-xs font-bold text-forest-950">
                {t.crops.cropName}
              </label>
              <input
                id="crop-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.crops.cropNamePlaceholder}
                className="min-h-[46px] w-full rounded-xl border border-forest-900/15 bg-mint-50/40 px-3.5 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="crop-variety" className="text-xs font-bold text-forest-950">
                {t.crops.variety}
              </label>
              <input
                id="crop-variety"
                type="text"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder={t.crops.varietyPlaceholder}
                className="min-h-[46px] w-full rounded-xl border border-forest-900/15 bg-mint-50/40 px-3.5 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sowing-date" className="text-xs font-bold text-forest-950">
                {t.crops.sowingDate}
              </label>
              <input
                id="sowing-date"
                type="date"
                required
                value={sowingDate}
                onChange={(e) => setSowingDate(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-forest-900/15 bg-mint-50/40 px-3.5 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-location" className="text-xs font-bold text-forest-950">
                {t.crops.fieldLocation}
              </label>
              <div className="flex gap-2">
                <input
                  id="field-location"
                  type="text"
                  value={fieldLocation}
                  onChange={(e) => setFieldLocation(e.target.value)}
                  placeholder={t.crops.fieldLocationPlaceholder}
                  className="min-h-[46px] flex-1 rounded-xl border border-forest-900/15 bg-mint-50/40 px-3.5 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none"
                />
                {currentLocationName && (
                  <button
                    type="button"
                    onClick={() => setFieldLocation(currentLocationName)}
                    className="min-h-[46px] shrink-0 rounded-xl bg-mint-100 px-3 text-xs font-semibold text-forest-900 cursor-pointer"
                  >
                    {t.crops.useGpsFill}
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-size" className="text-xs font-bold text-forest-950 flex items-center gap-1.5">
                <Ruler className="h-3.5 w-3.5 text-leaf-600" />
                <span>{t.crops.fieldSize}</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="field-size"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={fieldSize}
                  onChange={(e) => setFieldSize(e.target.value)}
                  className="min-h-[46px] w-28 rounded-xl border border-forest-900/15 bg-mint-50/40 px-3.5 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none tabular-nums"
                />
                <select
                  value={fieldUnit}
                  onChange={(e) => setFieldUnit(e.target.value as 'acre' | 'cent' | 'hectare')}
                  className="min-h-[46px] flex-1 rounded-xl border border-forest-900/15 bg-mint-50/40 px-3 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none"
                >
                  <option value="acre">{t.crops.unitAcre}</option>
                  <option value="cent">{t.crops.unitCent}</option>
                  <option value="hectare">{t.crops.unitHectare}</option>
                </select>
              </div>
            </div>

            {/* Crop Image Upload */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-forest-950 block">
                {t.crops.cropImage}
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-mint-50 flex items-center justify-center">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={name || 'crop'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Sprout className="h-6 w-6 text-forest-800" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-forest-900/25 bg-mint-50/40 px-4 text-xs font-semibold text-forest-900 transition hover:bg-mint-100 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  <span>{t.crops.choosePhoto}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="crop-status" className="text-xs font-bold text-forest-950">
                {et.crops.status}
              </label>
              <select
                id="crop-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'harvested' | 'archived')}
                className="min-h-[46px] w-full rounded-xl border border-forest-900/15 bg-mint-50/40 px-3 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none"
              >
                <option value="active">{et.common.active}</option>
                <option value="harvested">{et.common.harvested}</option>
                <option value="archived">{et.common.archived}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="crop-yield" className="text-xs font-bold text-forest-950">
                {et.crops.harvestYieldKg}
              </label>
              <input
                id="crop-yield"
                type="number"
                min="0"
                step="1"
                value={harvestYieldKg}
                onChange={(e) => setHarvestYieldKg(e.target.value)}
                placeholder="e.g. 1800"
                className="min-h-[46px] w-full rounded-xl border border-forest-900/15 bg-mint-50/40 px-3.5 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="crop-notes" className="text-xs font-bold text-forest-950">
              {t.crops.notes}
            </label>
            <textarea
              id="crop-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.crops.notesPlaceholder}
              className="w-full rounded-xl border border-forest-900/15 bg-mint-50/40 p-3.5 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setView('list');
                }}
                className="min-h-[46px] rounded-full bg-mint-100 px-5 text-xs font-semibold text-forest-900 cursor-pointer"
              >
                {et.common.cancel}
              </button>
            ) : (
              crops.length === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onLoadDemoCrops();
                    setView('list');
                  }}
                  className="min-h-[46px] rounded-full bg-mint-100 px-5 text-xs font-semibold text-forest-900 cursor-pointer"
                >
                  {t.crops.loadDemoBtn}
                </button>
              )
            )}
            <button
              type="submit"
              className="inline-flex min-h-[48px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-full bg-forest-900 px-8 text-sm font-bold text-white shadow-[0_8px_22px_-6px_rgba(20,83,45,0.45)] transition hover:bg-forest-800 cursor-pointer ml-auto"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? et.crops.updateCrop : t.crops.saveCrop}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
