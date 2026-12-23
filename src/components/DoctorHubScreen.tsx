import { useState, useRef, useEffect, useCallback } from 'react';
import { Bug, ScanLine, History, Upload, Camera, Loader2, ShieldAlert, Trash2 } from 'lucide-react';
import { Language, PestDiagnosis, SavedDiagnosisRecord } from '../types';
import { ScanScreen } from './ScanScreen';
import { useAuth } from '../contexts/AuthContext';
import { ECO_I18N } from '../lib/ecoI18n';
import { createOwned, deleteOwned, listOwned } from '../lib/ecoService';

export function DoctorHubScreen({ lang }: { lang: Language }) {
  const { user } = useAuth();
  const et = ECO_I18N[lang];
  const [subTab, setSubTab] = useState<'disease' | 'pest' | 'history'>('disease');

  // Pest ID state
  const [pestImage, setPestImage] = useState<string | null>(null);
  const [pestLoading, setPestLoading] = useState(false);
  const [pestError, setPestError] = useState<string | null>(null);
  const [pestResult, setPestResult] = useState<PestDiagnosis | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);

  // History state
  const [history, setHistory] = useState<SavedDiagnosisRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    setHistoryLoading(true);
    try {
      const items = await listOwned<SavedDiagnosisRecord>('diagnoses', user.uid, 40);
      setHistory(items);
    } catch {
      // handled gracefully
    } finally {
      setHistoryLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (subTab === 'history' && user) void loadHistory();
  }, [subTab, user, loadHistory]);

  const handlePestFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPestImage(canvas.toDataURL('image/jpeg', 0.8));
        setPestResult(null);
        setPestError(null);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAnalyzePest = async () => {
    if (!pestImage) return;
    setPestLoading(true);
    setPestError(null);
    try {
      const resp = await fetch('/api/identify-pest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: pestImage, mimeType: 'image/jpeg', language: lang }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Pest analysis failed');
      const typed = data as PestDiagnosis;
      setPestResult(typed);
      if (user && user.emailVerified) {
        await createOwned('diagnoses', 'diag', user.uid, {
          kind: 'pest',
          plantName: (typed.affectedCrop || 'Crop').slice(0, 120),
          conditionName: (typed.pestName || 'Pest').slice(0, 160),
          isHealthy: typed.severity === 'none',
          isUncertain: Boolean(typed.isUncertain),
          confidencePercent: Math.max(0, Math.min(100, Number(typed.confidencePercent) || 0)),
          severity: ['none', 'low', 'moderate', 'high', 'unknown'].includes(typed.severity)
            ? typed.severity
            : 'unknown',
          description: (typed.description || '').slice(0, 1500),
          expertAdvice: (typed.safetyGuidance || '').slice(0, 1500),
          symptoms: (typed.damageSymptoms || []).slice(0, 10),
          alternatives: (typed.ipmStrategies || []).slice(0, 10),
          analyzedAt: typed.analyzedAt || new Date().toISOString(),
        }).catch(() => {});
      }
    } catch (err) {
      setPestError(err instanceof Error ? err.message : 'Unable to identify pest.');
    } finally {
      setPestLoading(false);
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 2 ? [...prev, id] : [prev[1], id]
    );
  };

  const compared = history.filter((h) => compareIds.includes(h.id));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 pt-4 pb-24">
      <div className="px-4 sm:px-6">
        <div className="inline-flex rounded-2xl bg-white p-1 soft-card-sm">
          <button
            type="button"
            onClick={() => setSubTab('disease')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold cursor-pointer ${
              subTab === 'disease' ? 'bg-forest-900 text-white' : 'text-forest-900/70'
            }`}
          >
            <ScanLine className="h-3.5 w-3.5" />
            <span>{et.doctor.diseaseTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('pest')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold cursor-pointer ${
              subTab === 'pest' ? 'bg-forest-900 text-white' : 'text-forest-900/70'
            }`}
          >
            <Bug className="h-3.5 w-3.5" />
            <span>{et.doctor.pestTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('history')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold cursor-pointer ${
              subTab === 'history' ? 'bg-forest-900 text-white' : 'text-forest-900/70'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>{et.doctor.historyTab}</span>
          </button>
        </div>
      </div>

      {subTab === 'disease' && <ScanScreen lang={lang} />}

      {subTab === 'pest' && (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-5">
          <div className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <h1 className="text-xl font-bold text-forest-950">{et.doctor.pestTitle}</h1>
              <p className="mt-1 text-xs text-forest-900/70">{et.doctor.pestSubtitle}</p>
            </div>

            <input ref={fileRef} type="file" accept="image/*" onChange={handlePestFile} className="hidden" />
            <input ref={camRef} type="file" accept="image/*" capture="environment" onChange={handlePestFile} className="hidden" />
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => camRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-mint-100 border border-forest-900/15 px-4 text-xs font-semibold text-forest-950 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>{et.doctor.takePhoto}</span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-mint-50 border border-forest-900/15 px-4 text-xs font-semibold text-forest-950 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>{et.doctor.uploadPhoto}</span>
              </button>
              {pestImage && (
                <button
                  type="button"
                  onClick={handleAnalyzePest}
                  disabled={pestLoading}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
                >
                  {pestLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{et.doctor.identifyPest}</span>
                </button>
              )}
            </div>

            {pestImage && (
              <img src={pestImage} alt="Pest preview" className="max-h-64 rounded-2xl object-cover border border-forest-900/10" />
            )}

            {pestError && <p className="text-xs font-medium text-red-700">{pestError}</p>}
          </div>

          {pestResult && (
            <div className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-forest-950">{pestResult.pestName}</h2>
                  <p className="text-xs text-forest-900/65 tabular-nums">
                    {pestResult.affectedCrop} · {pestResult.confidencePercent}% · {pestResult.severity}
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-forest-900/85">{pestResult.description}</p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-mint-50 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold text-forest-950">{et.doctor.ipmTitle}</h3>
                  {pestResult.ipmStrategies.map((s, i) => (
                    <p key={i} className="text-xs text-forest-900/80">• {s}</p>
                  ))}
                </div>
                <div className="rounded-2xl bg-mint-50 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold text-forest-950">{et.doctor.bioTitle}</h3>
                  {pestResult.biologicalControls.map((s, i) => (
                    <p key={i} className="text-xs text-forest-900/80">• {s}</p>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                <p className="text-xs text-amber-950 leading-relaxed">{pestResult.safetyGuidance}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'history' && (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-4">
          {!user ? (
            <div className="soft-card rounded-3xl p-6 text-center space-y-2">
              <p className="text-sm font-semibold text-forest-950">{et.doctor.signInHistory}</p>
            </div>
          ) : historyLoading ? (
            <div className="soft-card rounded-3xl p-8 text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-leaf-600" />
            </div>
          ) : (
            <>
              {compared.length === 2 && (
                <div className="soft-card rounded-3xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-forest-950">{et.doctor.compareTitle}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {compared.map((c) => (
                      <div key={c.id} className="rounded-2xl bg-mint-50 p-4 space-y-1">
                        <p className="text-xs font-bold text-forest-950">{c.conditionName}</p>
                        <p className="text-[11px] text-forest-900/70 tabular-nums">
                          {c.plantName} · {c.kind.toUpperCase()} · {c.severity} · {c.confidencePercent}%
                        </p>
                        <p className="text-xs text-forest-900/80 pt-1">{c.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {history.length === 0 ? (
                <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/70">
                  {et.doctor.noHistory}
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <div key={item.id} className="soft-card-sm rounded-2xl p-4 flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 max-w-2xl">
                        <p className="text-xs font-semibold text-leaf-700 uppercase tabular-nums">
                          {item.kind} · {item.severity} · {item.confidencePercent}%
                        </p>
                        <h3 className="text-sm font-bold text-forest-950">
                          {item.plantName} — {item.conditionName}
                        </h3>
                        <p className="text-xs text-forest-900/75 line-clamp-2">{item.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCompare(item.id)}
                          className={`min-h-[36px] rounded-xl px-3 text-xs font-semibold cursor-pointer ${
                            compareIds.includes(item.id)
                              ? 'bg-forest-900 text-white'
                              : 'bg-mint-50 text-forest-900'
                          }`}
                        >
                          {compareIds.includes(item.id) ? et.doctor.selected : et.doctor.compare}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteOwned('diagnoses', item.id);
                            setHistory((prev) => prev.filter((x) => x.id !== item.id));
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-700 cursor-pointer"
                          aria-label={et.common.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
