import { useState, useEffect, useCallback, useRef } from 'react';
import { FlaskConical, Upload, Loader2, ShieldAlert, Trash2 } from 'lucide-react';
import { Language, SoilReportRecord } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { createOwned, deleteOwned, listOwned } from '../../lib/ecoService';

interface SoilResult {
  healthRating: string;
  healthScore: number;
  summary: string;
  deficiencies: string[];
  recommendations: string[];
  organicImprovements: string[];
  suitableCrops: string[];
  labNote: string;
  disclaimer: string;
}

export function SoilHealthModule({ lang }: { lang: Language }) {
  const { user } = useAuth();
  const [fieldName, setFieldName] = useState('Main Field');
  const [soilType, setSoilType] = useState('Red Loam');
  const [ph, setPh] = useState('6.8');
  const [nVal, setNVal] = useState('');
  const [pVal, setPVal] = useState('');
  const [kVal, setKVal] = useState('');
  const [ec, setEc] = useState('');
  const [oc, setOc] = useState('');
  const [reportImg, setReportImg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SoilResult | null>(null);
  const [history, setHistory] = useState<SoilReportRecord[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    try {
      setHistory(await listOwned<SoilReportRecord>('soilReports', user.uid, 20));
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setReportImg(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const payload = {
        language: lang,
        fieldName,
        soilType,
        ...(ph ? { ph: Number(ph) } : {}),
        ...(nVal ? { nitrogen: Number(nVal) } : {}),
        ...(pVal ? { phosphorus: Number(pVal) } : {}),
        ...(kVal ? { potassium: Number(kVal) } : {}),
        ...(ec ? { ec: Number(ec) } : {}),
        ...(oc ? { organicCarbon: Number(oc) } : {}),
        ...(reportImg ? { imageBase64: reportImg, mimeType: 'image/jpeg' } : {}),
      };
      const resp = await fetch('/api/analyze-soil', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Soil analysis failed');
      const typed = data as SoilResult;
      setResult(typed);
      if (user && user.emailVerified) {
        const savedPayload: Record<string, unknown> = {
          fieldName: fieldName.slice(0, 120) || 'Main Field',
          soilType: soilType.slice(0, 80),
          healthRating: (typed.healthRating || '').slice(0, 60),
          summary: (typed.summary || '').slice(0, 1800),
          recommendations: (typed.recommendations || []).slice(0, 10),
          sourceType: reportImg ? 'uploaded_report' : 'manual_lab',
        };
        if (ph) savedPayload.ph = Number(ph);
        if (nVal) savedPayload.nitrogen = Number(nVal);
        if (pVal) savedPayload.phosphorus = Number(pVal);
        if (kVal) savedPayload.potassium = Number(kVal);
        if (ec) savedPayload.ec = Number(ec);
        if (oc) savedPayload.organicCarbon = Number(oc);
        await createOwned('soilReports', 'soil', user.uid, savedPayload).catch(() => {});
        void loadHistory();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze soil inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
        <p className="text-xs text-amber-950">
          Enter lab values from your Soil Health Card or upload a printed lab report document. A photograph of bare soil alone cannot determine exact NPK or pH.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="soft-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-forest-900" />
          <h2 className="text-lg font-bold text-forest-950">
            {lang === 'ta' ? 'AI மண் வளப் பகுப்பாய்வு' : 'AI Soil Health Analyzer'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input value={fieldName} onChange={(e) => setFieldName(e.target.value)} placeholder="Field name" className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
          <select value={soilType} onChange={(e) => setSoilType(e.target.value)} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm bg-white">
            <option>Red Loam</option>
            <option>Black Cotton Soil</option>
            <option>Alluvial / Delta Clay</option>
            <option>Sandy Loam</option>
            <option>Clay Loam</option>
          </select>
          <input type="number" step="0.1" value={ph} onChange={(e) => setPh(e.target.value)} placeholder="pH (0-14)" className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
          <input type="number" value={nVal} onChange={(e) => setNVal(e.target.value)} placeholder="Nitrogen (kg/ha)" className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
          <input type="number" value={pVal} onChange={(e) => setPVal(e.target.value)} placeholder="Phosphorus (kg/ha)" className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
          <input type="number" value={kVal} onChange={(e) => setKVal(e.target.value)} placeholder="Potassium (kg/ha)" className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
          <input type="number" step="0.01" value={ec} onChange={(e) => setEc(e.target.value)} placeholder="EC (dS/m)" className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
          <input type="number" step="0.01" value={oc} onChange={(e) => setOc(e.target.value)} placeholder="Organic Carbon (%)" className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
        </div>

        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-mint-50 border border-forest-900/15 px-4 text-xs font-semibold text-forest-900 cursor-pointer">
            <Upload className="h-4 w-4" />
            <span>{reportImg ? 'Lab Report Attached' : 'Upload Lab Report Image'}</span>
          </button>
          <button type="submit" disabled={loading} className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Analyze Soil Health</span>
          </button>
        </div>
        {error && <p className="text-xs text-red-700">{error}</p>}
      </form>

      {result && (
        <div className="soft-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-forest-950">{result.healthRating}</h3>
              <p className="text-xs text-forest-900/65">Estimated score: {result.healthScore}/100</p>
            </div>
          </div>
          <p className="text-sm text-forest-900/85 leading-relaxed">{result.summary}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-mint-50 p-4 text-xs space-y-1">
              <p className="font-bold text-forest-950">Recommendations</p>
              {result.recommendations.map((r, i) => <p key={i}>• {r}</p>)}
            </div>
            <div className="rounded-2xl bg-mint-50 p-4 text-xs space-y-1">
              <p className="font-bold text-forest-950">Organic Improvements</p>
              {result.organicImprovements.map((r, i) => <p key={i}>• {r}</p>)}
            </div>
          </div>
          <p className="text-xs text-forest-900/75">Suitable crops: {result.suitableCrops.join(', ')}</p>
          <p className="text-[11px] text-amber-800">{result.disclaimer}</p>
        </div>
      )}

      {history.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-forest-950">Saved Soil History</h3>
          {history.map((h) => (
            <div key={h.id} className="soft-card-sm rounded-2xl p-4 flex justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-forest-950">{h.fieldName} — {h.healthRating || h.soilType}</p>
                <p className="text-xs text-forest-900/70 line-clamp-2">{h.summary}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteOwned('soilReports', h.id);
                  setHistory((prev) => prev.filter((x) => x.id !== h.id));
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-700 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
