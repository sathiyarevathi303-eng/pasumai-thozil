import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  ScanLine,
  AlertTriangle,
  CheckCircle2,
  Leaf,
  RefreshCw,
  X,
  Info,
  Sprout,
} from 'lucide-react';
import { Language, PlantDiagnosis } from '../types';
import { TRANSLATIONS } from '../lib/i18n';
import { APP_ASSETS } from '../lib/assets';
import { MedicineFlipCard } from './MedicineFlipCard';
import { useAuth } from '../contexts/AuthContext';
import { createOwned } from '../lib/ecoService';

interface ScanScreenProps {
  lang: Language;
}

export function ScanScreen({ lang }: ScanScreenProps) {
  const { user } = useAuth();
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraFallbackRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [isSamplePhoto, setIsSamplePhoto] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanStepIdx, setScanStepIdx] = useState(0);

  const [diagnosis, setDiagnosis] = useState<PlantDiagnosis | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const openCamera = async () => {
    setCameraError(null);
    setAnalysisError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraFallbackRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      setCameraError(t.scan.cameraPermissionErr);
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    const maxDim = 1024;
    const ratio = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * ratio);
    canvas.height = Math.round(video.videoHeight * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setImagePreview(dataUrl);
    setImageMime('image/jpeg');
    setIsSamplePhoto(false);
    setDiagnosis(null);
    setAnalysisError(null);
    stopCamera();
  };

  const compressImageDataUrl = (sourceUrl: string): Promise<{ dataUrl: string; mime: string }> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1024;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: sourceUrl, mime: 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.8), mime: 'image/jpeg' });
      };
      img.onerror = () => resolve({ dataUrl: sourceUrl, mime: 'image/jpeg' });
      img.src = sourceUrl;
    });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const { dataUrl, mime } = await compressImageDataUrl(reader.result);
        setImagePreview(dataUrl);
        setImageMime(mime);
        setIsSamplePhoto(false);
        setDiagnosis(null);
        setAnalysisError(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleTrySample = async () => {
    setCameraError(null);
    setAnalysisError(null);
    setDiagnosis(null);
    try {
      const resp = await fetch(APP_ASSETS.sampleTomatoBlight);
      const blob = await resp.blob();
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === 'string') {
          const { dataUrl, mime } = await compressImageDataUrl(reader.result);
          setImagePreview(dataUrl);
          setImageMime(mime);
          setIsSamplePhoto(true);
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      setAnalysisError('Unable to load demo sample leaf image.');
    }
  };

  const runAnalysis = async () => {
    if (!imagePreview) return;
    setAnalyzing(true);
    setAnalysisError(null);
    setDiagnosis(null);
    setProgress(15);
    setScanStepIdx(0);

    const progressTimer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return prev;
        const next = Math.min(92, prev + Math.floor(Math.random() * 16) + 8);
        const step = Math.min(3, Math.floor((next / 100) * 4));
        setScanStepIdx(step);
        return next;
      });
    }, 360);

    try {
      const resp = await fetch('/api/analyze-plant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imagePreview,
          mimeType: imageMime,
          language: lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }
      setProgress(100);
      setScanStepIdx(3);
      const typedDiag = data as PlantDiagnosis;
      setDiagnosis(typedDiag);
      setAnalyzing(false);
      if (user && user.emailVerified) {
        void createOwned('diagnoses', 'diag', user.uid, {
          kind: 'disease',
          plantName: (typedDiag.plantName || 'Plant').slice(0, 120),
          conditionName: (typedDiag.diseaseName || 'Condition').slice(0, 160),
          isHealthy: Boolean(typedDiag.isHealthy),
          isUncertain: Boolean(typedDiag.isUncertain),
          confidencePercent: Math.max(0, Math.min(100, Number(typedDiag.confidencePercent) || 0)),
          severity: ['none', 'low', 'moderate', 'high', 'unknown'].includes(typedDiag.severity)
            ? typedDiag.severity
            : 'unknown',
          description: (typedDiag.description || '').slice(0, 1500),
          expertAdvice: (typedDiag.expertAdvice || '').slice(0, 1500),
          symptoms: (typedDiag.symptoms || []).slice(0, 10),
          alternatives: (typedDiag.alternativeTreatments || []).slice(0, 10),
          analyzedAt: typedDiag.analyzedAt || new Date().toISOString(),
        }).catch(() => {});
      }
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Unable to analyze image right now.');
      setAnalyzing(false);
    } finally {
      window.clearInterval(progressTimer);
    }
  };

  const resetAll = () => {
    stopCamera();
    setImagePreview(null);
    setDiagnosis(null);
    setAnalysisError(null);
    setProgress(0);
    setIsSamplePhoto(false);
  };

  const severityStyle = (sev: string) => {
    switch (sev) {
      case 'none':
        return 'text-emerald-800';
      case 'low':
        return 'text-emerald-700';
      case 'moderate':
        return 'text-amber-700';
      case 'high':
        return 'text-red-700';
      default:
        return 'text-slate-700';
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pt-5 pb-28 sm:px-6">
      {/* Header */}
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-forest-950 sm:text-3xl">
          {t.scan.title}
        </h1>
        <p className="text-sm text-forest-900/70 max-w-2xl">{t.scan.subtitle}</p>
      </header>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraFallbackRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Live Camera Viewfinder */}
      {cameraOpen && (
        <section className="soft-card overflow-hidden rounded-3xl bg-black">
          <div className="relative aspect-[4/3] w-full max-h-[420px] overflow-hidden bg-black">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="h-full w-full object-cover"
            />
            {/* Corner aiming reticle */}
            <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-white/60" />
            <button
              type="button"
              onClick={stopCamera}
              className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white cursor-pointer"
              aria-label={t.scan.cancelCamera}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center justify-center gap-4 bg-forest-950 p-4">
            <button
              type="button"
              onClick={stopCamera}
              className="min-h-[44px] rounded-xl bg-white/15 px-5 text-sm font-medium text-white cursor-pointer"
            >
              {t.scan.cancelCamera}
            </button>
            <button
              type="button"
              onClick={captureFrame}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-leaf-500 px-7 text-sm font-bold text-white shadow-lg transition hover:bg-leaf-600 cursor-pointer"
            >
              <Camera className="h-5 w-5" />
              <span>{t.scan.capture}</span>
            </button>
          </div>
        </section>
      )}

      {/* Initial Selection Options (Take Photo / Upload Photo) */}
      {!cameraOpen && !imagePreview && (
        <section className="space-y-4">
          {cameraError && (
            <div className="soft-card-sm flex items-start gap-3 rounded-2xl p-4 text-sm text-amber-900 bg-amber-50">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <p>{cameraError}</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={openCamera}
              className="soft-card group flex flex-col items-start rounded-3xl p-6 text-left transition hover:shadow-[0_12px_30px_-8px_rgba(20,83,45,0.16)] active:scale-[0.99] cursor-pointer"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900 text-white transition group-hover:scale-105">
                <Camera className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-lg font-bold text-forest-950">{t.scan.takePhoto}</h2>
              <p className="mt-1.5 text-sm text-forest-900/70 leading-relaxed">
                {t.scan.takePhotoDesc}
              </p>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="soft-card group flex flex-col items-start rounded-3xl p-6 text-left transition hover:shadow-[0_12px_30px_-8px_rgba(20,83,45,0.16)] active:scale-[0.99] cursor-pointer"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-leaf-600 text-white transition group-hover:scale-105">
                <Upload className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-lg font-bold text-forest-950">{t.scan.uploadPhoto}</h2>
              <p className="mt-1.5 text-sm text-forest-900/70 leading-relaxed">
                {t.scan.uploadPhotoDesc}
              </p>
            </button>
          </div>

          {/* Demo Sample Leaf Trigger */}
          <div className="soft-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <img
              src={APP_ASSETS.sampleTomatoBlight}
              alt={t.scan.trySample}
              referrerPolicy="no-referrer"
              className="h-20 w-28 shrink-0 rounded-2xl object-cover bg-mint-50"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-forest-950">{t.scan.trySample}</p>
              <p className="mt-0.5 text-xs text-forest-900/65">{t.scan.sampleNote}</p>
            </div>
            <button
              type="button"
              onClick={handleTrySample}
              className="min-h-[42px] shrink-0 rounded-xl bg-mint-100 px-4 text-xs font-bold text-forest-900 transition hover:bg-forest-900 hover:text-white cursor-pointer"
            >
              {t.scan.trySample}
            </button>
          </div>
        </section>
      )}

      {/* Selected Image Preview + Scanning Animation */}
      {imagePreview && !diagnosis && (
        <section className="soft-card overflow-hidden rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-forest-950">{t.scan.selectedImage}</h2>
              {isSamplePhoto && (
                <p className="text-xs text-leaf-700">{t.scan.sampleNote}</p>
              )}
            </div>
            {!analyzing && (
              <button
                type="button"
                onClick={resetAll}
                className="min-h-[40px] rounded-xl bg-mint-50 px-3.5 text-xs font-semibold text-forest-900 transition hover:bg-mint-100 cursor-pointer"
              >
                {t.scan.changePhoto}
              </button>
            )}
          </div>

          <div className="relative mx-auto aspect-[4/3] max-h-[380px] w-full max-w-2xl overflow-hidden rounded-2xl bg-forest-950/5">
            <img
              src={imagePreview}
              alt={t.scan.selectedImage}
              className="h-full w-full object-cover"
            />
            {analyzing && (
              <>
                <div className="absolute inset-0 bg-forest-950/25" />
                <div className="anim-scan-beam absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-transparent via-emerald-300 to-transparent shadow-[0_0_24px_8px_rgba(74,222,128,0.55)]" />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-forest-950/82 p-4 text-white backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="flex items-center gap-2">
                      <ScanLine className="h-4 w-4 text-emerald-300" />
                      <span>{t.scan.scanSteps[scanStepIdx] || t.scan.scanningLabel}</span>
                    </span>
                    <span className="tabular-nums">{progress}%</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {analysisError && (
            <div className="flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold">{t.scan.errorTitle}</p>
                <p className="mt-0.5 text-xs">{analysisError}</p>
              </div>
            </div>
          )}

          {!analyzing && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={runAnalysis}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-forest-900 px-8 text-sm font-bold text-white shadow-[0_8px_22px_-6px_rgba(20,83,45,0.45)] transition hover:bg-forest-800 active:scale-[0.98] cursor-pointer"
              >
                <ScanLine className="h-5 w-5" />
                <span>{t.scan.analyzeBtn}</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* AI Diagnosis Results */}
      {diagnosis && imagePreview && (
        <section className="space-y-6">
          {/* Uncertain Warning Banner */}
          {(diagnosis.isUncertain || diagnosis.confidencePercent < 65 || !diagnosis.isPlantImage) && (
            <div className="soft-card-sm flex flex-col gap-3 rounded-2xl bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <p className="text-sm font-medium text-amber-950 leading-relaxed">
                  {t.scan.uncertainWarning}
                </p>
              </div>
              <button
                type="button"
                onClick={resetAll}
                className="min-h-[40px] shrink-0 rounded-xl bg-amber-600 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                {t.scan.retakePhoto}
              </button>
            </div>
          )}

          {/* Primary Diagnosis Card */}
          <div className="soft-card overflow-hidden rounded-3xl">
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="relative md:col-span-5 aspect-[4/3] md:aspect-auto min-h-[220px] bg-mint-50">
                <img
                  src={imagePreview}
                  alt={diagnosis.plantName}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="md:col-span-7 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-forest-900/60">
                      {t.scan.plantName}: {diagnosis.plantName}
                      {' · '}
                      {t.scan.resultTitle}
                    </p>
                    <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold text-forest-950">
                      {diagnosis.isHealthy ? (
                        <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                      ) : (
                        <Leaf className="h-6 w-6 shrink-0 text-forest-800" />
                      )}
                      <span>{diagnosis.diseaseName}</span>
                    </h2>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="text-xs text-forest-900/60">{t.scan.confidence}</p>
                    <p className="text-2xl font-bold text-forest-900">
                      {diagnosis.confidencePercent}%
                    </p>
                  </div>
                </div>

                {/* Severity + Confidence Bar */}
                <div className="space-y-1.5 border-y border-forest-900/8 py-3">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-forest-900/70">{t.scan.severityLabel}</span>
                    <span className={severityStyle(diagnosis.severity)}>
                      {t.scan.severity[diagnosis.severity] || diagnosis.severity}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-mint-50">
                    <div
                      className="h-full rounded-full bg-forest-900 transition-all duration-500"
                      style={{ width: `${Math.max(6, Math.min(100, diagnosis.confidencePercent))}%` }}
                    />
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-forest-900/85">
                  {diagnosis.description}
                </p>

                {diagnosis.symptoms.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-forest-950">{t.scan.symptoms}</h3>
                    <ul className="space-y-1.5 text-sm text-forest-900/80">
                      {diagnosis.symptoms.map((sym, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-600" />
                          <span>{sym}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {diagnosis.expertAdvice && (
                  <div className="rounded-2xl bg-mint-50 p-3.5 text-xs leading-relaxed text-forest-900 flex items-start gap-2.5">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
                    <div>
                      <span className="font-bold">{t.scan.expertAdviceTitle}: </span>
                      {diagnosis.expertAdvice}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Medicine Flip Cards */}
          {diagnosis.medicines && diagnosis.medicines.length > 0 && (
            <section className="space-y-3">
              <div>
                <h3 className="text-lg font-bold text-forest-950">{t.scan.medicinesTitle}</h3>
                <p className="text-xs text-forest-900/65">{t.scan.medicinesSubtitle}</p>
              </div>

              <div className="rounded-2xl bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-950 flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>{t.scan.sampleMedicineNotice}</span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {diagnosis.medicines.map((med, idx) => (
                  <MedicineFlipCard key={idx} medicine={med} lang={lang} index={idx} />
                ))}
              </div>
            </section>
          )}

          {/* Alternative Organic & Cultural Treatments */}
          {diagnosis.alternativeTreatments && diagnosis.alternativeTreatments.length > 0 && (
            <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Sprout className="h-5 w-5 text-leaf-600" />
                <h3 className="text-base font-bold text-forest-950">
                  {t.scan.alternativesTitle}
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-forest-900/85">
                {diagnosis.alternativeTreatments.map((alt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" />
                    <span>{alt}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Scan Another CTA */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-forest-900 px-8 text-sm font-bold text-white transition hover:bg-forest-800 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{t.scan.scanAnother}</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
