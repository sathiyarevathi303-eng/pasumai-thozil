import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Wallet, Plus, Trash2, Pencil } from 'lucide-react';
import { FinanceEntryRecord, Language } from '../../types';
import { EXPENSE_CATEGORIES } from '../../lib/referenceData';
import { useAuth } from '../../contexts/AuthContext';
import { ECO_I18N } from '../../lib/ecoI18n';
import { createOwned, deleteOwned, listOwned, updateOwned } from '../../lib/ecoService';

export function FinanceModule({ lang }: { lang: Language }) {
  const { user } = useAuth();
  const et = ECO_I18N[lang];
  const [entries, setEntries] = useState<FinanceEntryRecord[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [chartMode, setChartMode] = useState<'category' | 'month'>('category');
  const [entryType, setEntryType] = useState<'expense' | 'income'>('expense');
  const [category, setCategory] = useState<string>('fertilizer');
  const [amountINR, setAmountINR] = useState('');
  const [cropName, setCropName] = useState('');
  const [areaAcres, setAreaAcres] = useState('1');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    try {
      setEntries(await listOwned<FinanceEntryRecord>('expenses', user.uid, 100));
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setEntryType('expense');
    setCategory('fertilizer');
    setAmountINR('');
    setCropName('');
    setAreaAcres('1');
    setDate(new Date().toISOString().slice(0, 10));
    setNotes('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !Number(amountINR)) return;
    const payload = {
      entryType,
      category: entryType === 'income' ? 'harvest_sale' : category,
      amountINR: Math.max(0, Number(amountINR)),
      cropName: cropName.trim().slice(0, 100),
      areaAcres: Math.max(0, Number(areaAcres) || 0),
      date,
      notes: notes.trim().slice(0, 400),
    };
    if (editingId) {
      await updateOwned('expenses', editingId, payload);
      setEntries((prev) => prev.map((x) => (x.id === editingId ? { ...x, ...payload } : x)));
    } else {
      const id = await createOwned('expenses', 'fin', user.uid, payload);
      setEntries((prev) => [{ id, ownerId: user.uid, ...payload }, ...prev]);
    }
    resetForm();
  };

  const totalExpense = entries.filter((e) => e.entryType === 'expense').reduce((s, e) => s + e.amountINR, 0);
  const totalIncome = entries.filter((e) => e.entryType === 'income').reduce((s, e) => s + e.amountINR, 0);
  const netProfit = totalIncome - totalExpense;
  const maxAcres = Math.max(1, ...entries.map((e) => e.areaAcres || 0));
  const costPerAcre = totalExpense / maxAcres;

  const chartData = useMemo(() => {
    if (chartMode === 'category') {
      const map = entries
        .filter((e) => e.entryType === 'expense')
        .reduce<Record<string, number>>((acc, item) => {
          acc[item.category] = (acc[item.category] || 0) + item.amountINR;
          return acc;
        }, {});
      return Object.entries(map).map(([name, value]) => ({ name, value }));
    }
    const monthMap = entries
      .filter((e) => e.entryType === 'expense')
      .reduce<Record<string, number>>((acc, item) => {
        const key = (item.date || '').slice(0, 7) || 'other';
        acc[key] = (acc[key] || 0) + item.amountINR;
        return acc;
      }, {});
    return Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, value]) => ({ name, value }));
  }, [entries, chartMode]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="soft-card-sm rounded-2xl p-4">
          <p className="text-xs text-forest-900/60">{et.finance.totalExpense}</p>
          <p className="text-xl font-bold text-red-700 tabular-nums mt-1">₹{totalExpense.toLocaleString('en-IN')}</p>
        </div>
        <div className="soft-card-sm rounded-2xl p-4">
          <p className="text-xs text-forest-900/60">{et.finance.totalIncome}</p>
          <p className="text-xl font-bold text-leaf-700 tabular-nums mt-1">₹{totalIncome.toLocaleString('en-IN')}</p>
        </div>
        <div className="soft-card-sm rounded-2xl p-4">
          <p className="text-xs text-forest-900/60">{et.finance.netProfit}</p>
          <p className={`text-xl font-bold tabular-nums mt-1 ${netProfit >= 0 ? 'text-forest-900' : 'text-red-700'}`}>
            ₹{netProfit.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="soft-card-sm rounded-2xl p-4">
          <p className="text-xs text-forest-900/60">{et.finance.costPerAcre}</p>
          <p className="text-xl font-bold text-forest-950 tabular-nums mt-1">₹{Math.round(costPerAcre).toLocaleString('en-IN')}</p>
        </div>
      </div>

      {!user ? (
        <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/80">
          {et.finance.signInNote}
        </div>
      ) : (
        <form onSubmit={handleSave} className="soft-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-forest-900" />
            <h2 className="text-base font-bold text-forest-950">
              {editingId ? et.finance.editTitle : et.finance.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select value={entryType} onChange={(e) => setEntryType(e.target.value as 'expense' | 'income')} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm bg-white">
              <option value="expense">{et.finance.expense}</option>
              <option value="income">{et.finance.income}</option>
            </select>
            {entryType === 'expense' ? (
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm bg-white">
                {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            ) : (
              <input disabled value="harvest_sale" className="min-h-[42px] rounded-xl border border-forest-900/10 bg-mint-50 px-3 text-sm" />
            )}
            <input required type="number" min="1" value={amountINR} onChange={(e) => setAmountINR(e.target.value)} placeholder={et.finance.amount} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
            <input value={cropName} onChange={(e) => setCropName(e.target.value)} placeholder={et.finance.cropName} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
            <input type="number" step="0.1" min="0" value={areaAcres} onChange={(e) => setAreaAcres(e.target.value)} placeholder={et.finance.areaAcres} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
          </div>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={et.finance.notes} className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm" />
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white cursor-pointer">
              <Plus className="h-4 w-4" /> {editingId ? et.common.update : et.common.save}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="min-h-[42px] rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-900 cursor-pointer">
                {et.common.cancel}
              </button>
            )}
          </div>
        </form>
      )}

      {chartData.length > 0 && (
        <div className="soft-card rounded-3xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-forest-950">{et.finance.totalExpense} (₹)</h3>
            <div className="inline-flex rounded-xl bg-mint-50 p-1">
              <button
                type="button"
                onClick={() => setChartMode('category')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${chartMode === 'category' ? 'bg-forest-900 text-white' : 'text-forest-900/70'}`}
              >
                {et.finance.chartByCategory}
              </button>
              <button
                type="button"
                onClick={() => setChartMode('month')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${chartMode === 'month' ? 'bg-forest-900 text-white' : 'text-forest-900/70'}`}
              >
                {et.finance.chartByMonth}
              </button>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#14532d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {entries.map((item) => (
          <div key={item.id} className="soft-card-sm rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase text-forest-900/60">
                {item.entryType} · {item.category} · {item.date}
              </p>
              <p className="text-sm font-bold text-forest-950 tabular-nums">
                ₹{item.amountINR.toLocaleString('en-IN')} {item.cropName ? `— ${item.cropName}` : ''}
              </p>
              {item.notes && <p className="text-xs text-forest-900/70">{item.notes}</p>}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setEntryType(item.entryType);
                  setCategory(item.category);
                  setAmountINR(String(item.amountINR));
                  setCropName(item.cropName || '');
                  setAreaAcres(item.areaAcres ? String(item.areaAcres) : '1');
                  setDate(item.date);
                  setNotes(item.notes || '');
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
                aria-label={et.common.edit}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteOwned('expenses', item.id);
                  setEntries((prev) => prev.filter((x) => x.id !== item.id));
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
    </div>
  );
}
