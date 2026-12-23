import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  PlusCircle,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  Language,
  WasteAnalysisResponse,
  WasteCategory,
  WasteUnit,
} from '../../../types';
import {
  analyzeWasteWithAI,
  compressImageToDataUrl,
  addWasteActivity,
} from '../../../lib/wasteService';
import { getWasteCategoryLabel, WASTE_MATERIAL_OPTIONS, WASTE_UNIT_LABELS } from '../../../lib/wasteData';

interface WasteAnalyzerPanelProps {
  lang: Language;
  userId?: string | null;
  isVerifiedUser: boolean;
  onRequireSignIn: () => void;
  onActivityLogged: () => void;
  onUseForListing?: (prefill: { wasteType: string; category: WasteCategory; notes: string }) => void;
}

export function WasteAnalyzerPanel({
  lang,
  userId,
  isVerifiedUser,
  onRequireSignIn,
  onActivityLogged,
  onUseForListing,
}: WasteAnalyzerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState<string>('image/jpeg');
  const [wasteTypeHint, setWasteTypeHint] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WasteAnalysisResponse | null>(null);

  const [logQty, setLogQty] = useState('100');
  const [logUnit, setLogUnit] = useState<WasteUnit>('kg');
  const [logging, setLogging] = useState(false);
  const [logDone, setLogDone] = useState(false);

  const t = {
    title: lang === 'ta' ? 'AI விவசாயக் கழிவுப் பகுப்பாய்வாளர்' : lang === 'hi' ? 'AI कृषि अपशिष्ट विश्लेषक' : 'AI Waste Analyzer',
    subtitle:
      lang === 'ta'
        ? 'கழிவுப் புகைப்படம் அல்லது விளக்கத்தைப் பகிர்ந்து 3–5 பயனுள்ள மறுபயன்பாட்டு வழிகளைப் பெறுங்கள்.'
        : lang === 'hi'
        ? 'अपशिष्ट की फोटो या विवरण साझा करें और 3–5 उपयोगी विचार प्राप्त करें।'
        : 'Upload a photo or describe your agricultural waste to explore 3–5 practical reuse ideas.',
    honesty:
      lang === 'ta'
        ? 'குறிப்பு: புகைப்படம் மூலம் துல்லியமான NPK / ஆய்வக ஊட்டச்சத்துப் பகுப்பாய்வு செய்ய முடியாது. இது வழிகாட்டுதலுக்கான முதற்கட்ட மதிப்பீடு மட்டுமே.'
        : lang === 'hi'
        ? 'नोट: फोटो से लैब-स्तरीय NPK/पोषक तत्व परीक्षण संभव नहीं है। यह केवल प्रारंभिक मार्गदर्शन है।'
        : 'Note: Photographs cannot provide lab-grade NPK or chemical composition testing. Suggestions are preliminary guidance only.',
    upload: lang === 'ta' ? 'புகைப்படம் பதிவேற்று' : lang === 'hi' ? 'फोटो अपलोड करें' : 'Upload Photo',
    camera: lang === 'ta' ? 'கேமரா' : lang === 'hi' ? 'कैमरा' : 'Take Photo',
    hintLabel: lang === 'ta' ? 'கழிவு வகை (விருப்பம்)' : lang === 'hi' ? 'अपशिष्ट प्रकार (वैकल्पिक)' : 'Waste type hint (optional)',
    hintPlaceholder: lang === 'ta' ? 'எ.கா: நெல் வைக்கோல், தேங்காய் மட்டை...' : 'e.g., Paddy straw, coconut husks...',
    notesLabel: lang === 'ta' ? 'கூடுதல் விவரம்' : lang === 'hi' ? 'अतिरिक्त विवरण' : 'Description / condition',
    notesPlaceholder:
      lang === 'ta'
        ? 'அளவு, ஈரப்பதம், சேமிப்பு நிலை அல்லது எதைத் தெரிந்துகொள்ள விரும்புகிறீர்கள் என்பதை எழுதவும்...'
        : 'Mention approximate quantity, moisture, storage condition, or contamination concerns...',
    analyzeBtn: lang === 'ta' ? 'AI பகுப்பாய்வு செய்' : lang === 'hi' ? 'AI विश्लेषण करें' : 'Analyze Waste',
    analyzing: lang === 'ta' ? 'பகுப்பாய்வு செய்கிறது...' : lang === 'hi' ? 'विश्लेषण जारी है...' : 'Analyzing...',
    logTitle: lang === 'ta' ? 'எனது செயல்பாடுகளில் பதிவு செய்' : lang === 'hi' ? 'मेरी गतिविधियों में दर्ज करें' : 'Log to My Waste Activities',
    logBtn: lang === 'ta' ? 'பதிவு செய்' : lang === 'hi' ? 'दर्ज करें' : 'Save Activity',
    sellBtn: lang === 'ta' ? 'சந்தையில் பட்டியலிடு' : lang === 'hi' ? 'बाज़ार में सूचीबद्ध करें' : 'List on Marketplace',
  };

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageToDataUrl(file, 960, 0.78);
      const mimeMatch = compressed.match(/^data:([^;]+);base64,/);
      setPhotoMime(mimeMatch?.[1] || 'image/jpeg');
      setPhotoPreview(compressed);
    } catch {
      setError(
        lang === 'ta'
          ? 'படத்தைச் செயலாக்க முடியவில்லை. வேறு படத்தை முயற்சிக்கவும்.'
          : 'Could not read image file. Please try another photo.'
      );
    }
  };

  const handleAnalyze = async () => {
    if (!photoPreview && !wasteTypeHint.trim() && !notes.trim()) {
      setError(
        lang === 'ta'
          ? 'புகைப்படம் அல்லது கழிவுப் பற்றிய விளக்கத்தை உள்ளிடவும்.'
          : 'Please upload a photo or describe the waste material first.'
      );
      return;
    }
    setLoading(true);
    setError(null);
    setLogDone(false);
    try {
      const rawBase64 = photoPreview ? photoPreview.split(',')[1] : undefined;
      const resp = await analyzeWasteWithAI({
        imageBase64: rawBase64,
        mimeType: photoPreview ? photoMime : undefined,
        wasteTypeHint: wasteTypeHint.trim() || undefined,
        notes: notes.trim() || undefined,
        language: lang,
      });
      setResult(resp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogActivity = async () => {
    if (!result) return;
    if (!userId || !isVerifiedUser) {
      onRequireSignIn();
      return;
    }
    const qty = Number(logQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      setError(lang === 'ta' ? 'சரியான அளவை உள்ளிடவும்.' : 'Enter a valid quantity.');
      return;
    }
    setLogging(true);
    setError(null);
    try {
      await addWasteActivity({
        ownerId: userId,
        wasteType: result.possibleWasteType,
        category: result.suggestedCategory,
        activityKind: 'recorded',
        quantity: qty,
        unit: logUnit,
        date: new Date().toISOString().slice(0, 10),
        notes: `AI analyzed (${result.confidencePercent}% confidence): ${result.materialDescription.slice(0, 200)}`,
      });
      setLogDone(true);
      onActivityLogged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save activity.');
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-forest-950 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-leaf-600" />
              <span>{t.title}</span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-forest-900/70">{t.subtitle}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200/80 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
          <p className="leading-relaxed">{t.honesty}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Upload Area */}
          <div className="lg:col-span-5 space-y-3">
            {photoPreview ? (
              <div className="relative overflow-hidden rounded-2xl border border-forest-900/10 bg-mint-50">
                <img
                  src={photoPreview}
                  alt="Waste preview"
                  className="h-56 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPhotoPreview(null)}
                  className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-forest-950/75 text-white hover:bg-forest-950 cursor-pointer"
                  aria-label="Remove photo"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-forest-900/25 bg-mint-50/50 p-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-forest-900 shadow-xs">
                  <Upload className="h-6 w-6" />
                </div>
                <p className="text-xs text-forest-900/70 max-w-[220px]">
                  {lang === 'ta'
                    ? 'கழிவுப் புகைப்படம் (விருப்பம்) அல்லது கீழே விளக்கம் மட்டும் உள்ளிடலாம்.'
                    : 'Optional photo of crop residue, manure, husks, or farm material.'}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-semibold text-forest-950 border border-forest-900/12 hover:bg-mint-50 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{t.upload}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-forest-900 px-3 text-xs font-semibold text-white hover:bg-forest-800 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>{t.camera}</span>
                  </button>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>

          {/* Description Inputs */}
          <div className="lg:col-span-7 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1.5">
                {t.hintLabel}
              </label>
              <input
                type="text"
                value={wasteTypeHint}
                onChange={(e) => setWasteTypeHint(e.target.value)}
                placeholder={t.hintPlaceholder}
                list="waste-material-hints"
                className="w-full min-h-[42px] rounded-xl border border-forest-900/15 bg-white px-3.5 text-sm text-forest-950 outline-none focus:border-leaf-600"
              />
              <datalist id="waste-material-hints">
                {WASTE_MATERIAL_OPTIONS.map((m) => (
                  <option key={m.key} value={m.label[lang]} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1.5">
                {t.notesLabel}
              </label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.notesPlaceholder}
                className="w-full rounded-xl border border-forest-900/15 bg-white px-3.5 py-2.5 text-sm text-forest-950 outline-none focus:border-leaf-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-5 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>{loading ? t.analyzing : t.analyzeBtn}</span>
              </button>
              <div className="flex flex-wrap gap-1.5">
                {WASTE_MATERIAL_OPTIONS.slice(0, 4).map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setWasteTypeHint(m.label[lang])}
                    className="rounded-lg bg-mint-50 px-2.5 py-1 text-[11px] font-medium text-forest-900 hover:bg-mint-100 cursor-pointer"
                  >
                    {m.label[lang]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-900">
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="soft-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-forest-900/10 pb-4">
            <div>
              <p className="text-xs font-medium text-forest-900/65">
                {getWasteCategoryLabel(result.suggestedCategory, lang)} ·{' '}
                <span className="tabular-nums">{result.confidencePercent}%</span>{' '}
                {lang === 'ta' ? 'மதிப்பீட்டு நம்பிக்கை' : 'visual/text estimate'}
              </p>
              <h3 className="mt-1 text-xl font-bold text-forest-950">{result.possibleWasteType}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-forest-900/80">
                {result.materialDescription}
              </p>
            </div>
            {onUseForListing && (
              <button
                type="button"
                onClick={() =>
                  onUseForListing({
                    wasteType: result.possibleWasteType,
                    category: result.suggestedCategory,
                    notes: result.materialDescription,
                  })
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-leaf-600 px-4 text-xs font-semibold text-white hover:bg-leaf-700 cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{t.sellBtn}</span>
              </button>
            )}
          </div>

          {result.isUncertain && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
              <p className="leading-relaxed">
                <strong>{lang === 'ta' ? 'உறுதியற்ற தன்மை:' : 'Uncertainty warning:'}</strong>{' '}
                {result.uncertaintyNote ||
                  (lang === 'ta'
                    ? 'புகைப்படத்தின் தரம் அல்லது ஒளி காரணமாக சரியான வகையை உறுதி செய்ய முடியவில்லை. அருகிலுள்ள வேளாண் நிபுணரிடம் சரிபார்க்கவும்.'
                    : 'Material could not be confidently identified from the provided input. Verify manually before processing or selling.')}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-mint-50/75 p-4">
              <p className="text-xs font-bold text-forest-950">
                {lang === 'ta' ? 'சேமிப்பு & கையாளுதல்' : 'Storage Considerations'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-forest-900/80">
                {result.storageConsiderations}
              </p>
            </div>
            <div className="rounded-2xl bg-mint-50/75 p-4">
              <p className="text-xs font-bold text-forest-950">
                {lang === 'ta' ? 'சந்தைப் பயன்பாட்டுக் குறிப்பு' : 'Potential Value Note'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-forest-900/80">
                {result.marketValueNote}
              </p>
            </div>
          </div>

          {/* 3-5 Utilization Ideas */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-forest-950">
              {lang === 'ta' ? 'பரிந்துரைக்கப்படும் மறுபயன்பாட்டு வழிகள்' : 'Suggested Reuse & Conversion Ideas'}
            </h4>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {result.utilizationIdeas.map((idea, idx) => (
                <div key={`${idea.title}_${idx}`} className="soft-card-sm rounded-2xl p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="text-sm font-bold text-forest-950">{idea.title}</h5>
                    <span className="text-[11px] font-medium text-leaf-700 shrink-0">
                      {idea.productType}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-forest-900/80">
                    <strong>{lang === 'ta' ? 'செயல்முறை:' : 'Method:'}</strong> {idea.processingMethod}
                  </p>
                  <p className="text-xs leading-relaxed text-forest-900/75">
                    <strong>{lang === 'ta' ? 'தேவையான கருவிகள்:' : 'Equipment:'}</strong> {idea.equipmentNeeded}
                  </p>
                  <p className="text-xs leading-relaxed text-forest-900/75">
                    <strong>{lang === 'ta' ? 'சந்தை / பயன்:' : 'Market use:'}</strong> {idea.potentialMarketUse}
                  </p>
                  <p className="text-[11px] leading-relaxed text-amber-900 bg-amber-50/80 rounded-lg px-2.5 py-1.5">
                    <strong>{lang === 'ta' ? 'பாதுகாப்பு:' : 'Safety:'}</strong> {idea.safetyNote}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Log Recorded Activity */}
          <div className="rounded-2xl border border-forest-900/12 bg-cream-50/80 p-4 space-y-3">
            <p className="text-xs font-bold text-forest-950">{t.logTitle}</p>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="block text-[11px] text-forest-900/65 mb-1">
                  {lang === 'ta' ? 'அளவு' : 'Quantity'}
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={logQty}
                  onChange={(e) => setLogQty(e.target.value)}
                  className="w-28 min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums outline-none focus:border-leaf-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-forest-900/65 mb-1">
                  {lang === 'ta' ? 'அலகு' : 'Unit'}
                </label>
                <select
                  value={logUnit}
                  onChange={(e) => setLogUnit(e.target.value as WasteUnit)}
                  className="min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
                >
                  {(['kg', 'tonne', 'bag'] as WasteUnit[]).map((u) => (
                    <option key={u} value={u}>
                      {WASTE_UNIT_LABELS[u][lang]}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleLogActivity}
                disabled={logging || logDone}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
              >
                {logging ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : logDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <PlusCircle className="h-3.5 w-3.5" />
                )}
                <span>
                  {logDone
                    ? lang === 'ta'
                      ? 'பதிவு செய்யப்பட்டது'
                      : 'Saved'
                    : t.logBtn}
                </span>
              </button>
            </div>
          </div>

          {result.disclaimer && (
            <p className="text-[11px] leading-relaxed text-forest-900/60">{result.disclaimer}</p>
          )}
        </div>
      )}
    </div>
  );
}
