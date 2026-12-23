import { useCallback, useEffect, useState } from 'react';
import { Printer, FileText } from 'lucide-react';
import {
  CropRecord,
  DiaryEntryRecord,
  FarmActivityRecord,
  FarmRecord,
  FieldPlotRecord,
  FinanceEntryRecord,
  Language,
  SavedDiagnosisRecord,
  SoilReportRecord,
} from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { ECO_I18N } from '../../lib/ecoI18n';
import { listOwned } from '../../lib/ecoService';

export function ReportsModule({ lang, crops }: { lang: Language; crops: CropRecord[] }) {
  const { user, profile } = useAuth();
  const et = ECO_I18N[lang];
  const [farms, setFarms] = useState<FarmRecord[]>([]);
  const [fields, setFields] = useState<FieldPlotRecord[]>([]);
  const [activities, setActivities] = useState<FarmActivityRecord[]>([]);
  const [diary, setDiary] = useState<DiaryEntryRecord[]>([]);
  const [diagnoses, setDiagnoses] = useState<SavedDiagnosisRecord[]>([]);
  const [soil, setSoil] = useState<SoilReportRecord[]>([]);
  const [finances, setFinances] = useState<FinanceEntryRecord[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const [fm, fl, act, dr, d, s, f] = await Promise.all([
        listOwned<FarmRecord>('farms', user.uid, 20),
        listOwned<FieldPlotRecord>('fields', user.uid, 40),
        listOwned<FarmActivityRecord>('farmActivities', user.uid, 20),
        listOwned<DiaryEntryRecord>('diaryEntries', user.uid, 15),
        listOwned<SavedDiagnosisRecord>('diagnoses', user.uid, 20),
        listOwned<SoilReportRecord>('soilReports', user.uid, 10),
        listOwned<FinanceEntryRecord>('expenses', user.uid, 50),
      ]);
      setFarms(fm);
      setFields(fl);
      setActivities(act);
      setDiary(dr);
      setDiagnoses(d);
      setSoil(s);
      setFinances(f);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalExp = finances.filter((x) => x.entryType === 'expense').reduce((s, x) => s + x.amountINR, 0);
  const totalInc = finances.filter((x) => x.entryType === 'income').reduce((s, x) => s + x.amountINR, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-forest-900" />
          <h2 className="text-lg font-bold text-forest-950">{et.reports.title}</h2>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white cursor-pointer"
        >
          <Printer className="h-4 w-4" /> {et.reports.printBtn}
        </button>
      </div>

      <article className="soft-card rounded-3xl p-6 space-y-6 bg-white">
        <header className="border-b border-forest-900/15 pb-4">
          <h1 className="text-2xl font-bold text-forest-950">{et.reports.reportHeading}</h1>
          <p className="text-xs text-forest-900/70 mt-1">
            {et.reports.farmer}: {profile?.displayName || user?.displayName || 'Guest'}
            {profile?.district ? ` · ${profile.district}` : ''}
            {' · '}
            {et.reports.generated}: {new Date().toLocaleDateString()}
          </p>
        </header>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-forest-900">{et.reports.cropsSection} ({crops.length})</h3>
          {crops.length === 0 ? (
            <p className="text-xs text-forest-900/70">{et.common.none}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {crops.map((c) => (
                <div key={c.id} className="rounded-xl bg-mint-50 p-3 text-xs">
                  <strong>{c.name}</strong> ({c.variety || 'Standard'}) · {c.sowingDate} · {c.fieldSize} {c.fieldUnit}
                  {c.status ? ` · ${c.status}` : ''}
                  {c.harvestYieldKg ? ` · ${c.harvestYieldKg} kg` : ''}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-forest-900">
            {et.reports.farmsSection} ({farms.length} / {fields.length})
          </h3>
          {farms.length === 0 ? (
            <p className="text-xs text-forest-900/70">{et.common.none}</p>
          ) : (
            <div className="space-y-1.5 text-xs text-forest-900/85">
              {farms.map((f) => (
                <p key={f.id}>
                  • <strong>{f.name}</strong> ({f.areaAcres} ac · {f.soilType || '—'} · {[f.village, f.district].filter(Boolean).join(', ') || '—'})
                </p>
              ))}
              {fields.map((fl) => (
                <p key={fl.id} className="pl-3 text-forest-900/75">
                  – {fl.name}: {fl.areaAcres} ac{fl.currentCrop ? ` (${fl.currentCrop})` : ''}
                </p>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-forest-900">{et.reports.financeSection}</h3>
          <p className="text-xs text-forest-900/85 tabular-nums">
            {et.finance.totalExpense}: ₹{totalExp.toLocaleString('en-IN')} · {et.finance.totalIncome}: ₹{totalInc.toLocaleString('en-IN')} · {et.finance.netProfit}: ₹{(totalInc - totalExp).toLocaleString('en-IN')}
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-forest-900">{et.reports.diagnosesSection} ({diagnoses.length})</h3>
          {diagnoses.slice(0, 8).map((d) => (
            <p key={d.id} className="text-xs text-forest-900/85">
              • [{d.kind.toUpperCase()}] {d.plantName} — {d.conditionName} ({d.severity}, {d.confidencePercent}%)
            </p>
          ))}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-forest-900">{et.reports.soilSection} ({soil.length})</h3>
          {soil.slice(0, 5).map((s) => (
            <p key={s.id} className="text-xs text-forest-900/85">
              • {s.fieldName} ({s.soilType}) — {s.healthRating || 'Evaluated'}
            </p>
          ))}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-forest-900">{et.reports.activitiesSection} ({activities.length})</h3>
          {activities.slice(0, 8).map((a) => (
            <p key={a.id} className="text-xs text-forest-900/85">
              • [{a.date}] {a.activityType.toUpperCase()}: {a.title}{a.amount ? ` (${a.amount})` : ''}
            </p>
          ))}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-forest-900">{et.reports.diarySection} ({diary.length})</h3>
          {diary.slice(0, 6).map((dr) => (
            <p key={dr.id} className="text-xs text-forest-900/85">
              • [{dr.date}] <strong>{dr.title}</strong>: {dr.content.slice(0, 140)}
            </p>
          ))}
        </section>

        <footer className="border-t border-forest-900/10 pt-3 text-[11px] text-forest-900/60">
          {et.reports.footerNote}
        </footer>
      </article>
    </div>
  );
}
