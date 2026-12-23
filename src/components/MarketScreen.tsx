import { useCallback, useEffect, useMemo, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  Loader2,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Language, MarketPriceRecord } from '../types';
import { ECO_I18N } from '../lib/ecoI18n';

interface ForecastResult {
  outlook: string;
  confidenceLevel: string;
  weeklyEstimates: Array<{ label: string; estimatedPrice: number }>;
  factors: string[];
  sellingAdvice: string;
  disclaimer: string;
}

const INDIAN_STATES = [
  'Tamil Nadu',
  'Andhra Pradesh',
  'Karnataka',
  'Kerala',
  'Maharashtra',
  'Telangana',
  'All',
];

export function MarketScreen({ lang }: { lang: Language }) {
  const et = ECO_I18N[lang];
  const [queryText, setQueryText] = useState('');
  const [stateFilter, setStateFilter] = useState('Tamil Nadu');
  const [marketFilter, setMarketFilter] = useState('all');
  const [records, setRecords] = useState<MarketPriceRecord[]>([]);
  const [sourceMode, setSourceMode] = useState<'idle' | 'live' | 'unconfigured' | 'error'>('idle');
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const [selected, setSelected] = useState<MarketPriceRecord | null>(null);
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastError, setForecastError] = useState<string | null>(null);

  const loadPrices = useCallback(
    async (q = queryText, st = stateFilter, forceRefresh = false) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set('q', q.trim());
        if (st) params.set('state', st);
        if (forceRefresh) params.set('refresh', '1');

        const resp = await fetch(`/api/market-prices?${params.toString()}`);
        const data = await resp.json();
        setSourceLabel(data.sourceLabel || 'Official data.gov.in AGMARKNET API');
        setFetchedAt(data.fetchedAt || '');

        if (data.sourceMode === 'unconfigured') {
          setSourceMode('unconfigured');
          setRecords([]);
          setErrorMsg(data.error || 'AGMARKNET API key is not configured on the backend server.');
          return;
        }
        if (!resp.ok || data.sourceMode === 'error') {
          setSourceMode('error');
          setRecords([]);
          setErrorMsg(data.error || 'Unable to load verified AGMARKNET market prices right now.');
          return;
        }

        setSourceMode('live');
        setRecords(Array.isArray(data.records) ? data.records : []);
        setMarketFilter('all');
      } catch {
        setSourceMode('error');
        setRecords([]);
        setErrorMsg(
          lang === 'ta'
            ? 'நேரடி AGMARKNET சந்தை சேவையைத் தொடர்பு கொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
            : 'Unable to reach the live AGMARKNET market service. Please retry.'
        );
      } finally {
        setLoading(false);
      }
    },
    [queryText, stateFilter, lang]
  );

  useEffect(() => {
    void loadPrices('', 'Tamil Nadu', false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const marketOptions = useMemo(() => {
    return Array.from(new Set(records.map((r) => r.market).filter(Boolean))).sort();
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (marketFilter === 'all') return records;
    return records.filter((r) => r.market === marketFilter);
  }, [records, marketFilter]);

  const compareData = useMemo(
    () =>
      filteredRecords.slice(0, 8).map((r) => ({
        name: `${r.commodity.split(' ')[0].slice(0, 8)} (${r.market.split(',')[0].slice(0, 6)})`,
        min: r.minPrice,
        modal: r.modalPrice,
        max: r.maxPrice,
      })),
    [filteredRecords]
  );

  const handleForecast = async (rec: MarketPriceRecord) => {
    setSelected(rec);
    setForecast(null);
    setForecastError(null);
    setForecastLoading(true);
    try {
      const resp = await fetch('/api/price-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commodity: rec.commodity,
          currentModalPrice: rec.modalPrice,
          market: rec.market,
          history: (rec.history || []).map((h) => ({ date: h.date, modalPrice: h.modalPrice })),
          language: lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Unable to generate forecast');
      setForecast(data as ForecastResult);
    } catch (err) {
      setForecastError(err instanceof Error ? err.message : 'Unable to estimate trend.');
    } finally {
      setForecastLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 pt-5 pb-28 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-forest-950">{et.market.title}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-forest-900/70">
            {sourceMode === 'live' && <ShieldCheck className="h-3.5 w-3.5 text-leaf-700 shrink-0" />}
            <span>
              {sourceLabel || 'Official data.gov.in AGMARKNET API'}
              {fetchedAt && sourceMode === 'live'
                ? ` · ${new Date(fetchedAt).toLocaleTimeString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadPrices(queryText, stateFilter, true)}
          disabled={loading}
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-xl bg-mint-50 px-3.5 text-xs font-semibold text-forest-900 hover:bg-mint-100 disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{et.common.refresh}</span>
        </button>
      </div>

      {/* Honest API status banner (NO demo data fallback) */}
      {(sourceMode === 'unconfigured' || sourceMode === 'error') && errorMsg && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <div className="space-y-1 text-xs text-amber-950">
            <p className="font-bold">
              {sourceMode === 'unconfigured'
                ? lang === 'ta'
                  ? 'நேரடி AGMARKNET API இணைப்பு அமைக்கப்படவில்லை'
                  : 'Live AGMARKNET API Key Not Configured on Server'
                : lang === 'ta'
                ? 'சந்தை விலைத் தரவைப் பெற முடியவில்லை'
                : 'Live Market Data Unavailable'}
            </p>
            <p className="leading-relaxed">{errorMsg}</p>
            {sourceMode === 'unconfigured' && (
              <p className="text-[11px] text-amber-900/85">
                {lang === 'ta'
                  ? 'மாதிரித் தரவுகள் நீக்கப்பட்டுள்ளன. சரிபார்க்கப்பட்ட விலைகளைப் பெற backend .env கோப்பில் DATA_GOV_IN_API_KEY சேர்க்கவும்.'
                  : 'Demo data has been removed so only verified official mandi prices are shown. Set DATA_GOV_IN_API_KEY in backend .env to enable live prices.'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void loadPrices(queryText, stateFilter, false);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-forest-900/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={et.market.searchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white pl-10 pr-4 text-sm focus:border-forest-900 focus:outline-none"
          />
        </div>
        <select
          value={stateFilter}
          onChange={(e) => {
            const nextState = e.target.value;
            setStateFilter(nextState);
            void loadPrices(queryText, nextState, false);
          }}
          className="min-h-[44px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-semibold text-forest-950"
        >
          {INDIAN_STATES.map((st) => (
            <option key={st} value={st}>
              {st === 'All' ? (lang === 'ta' ? 'அனைத்து மாநிலங்கள்' : 'All States') : st}
            </option>
          ))}
        </select>
        <select
          value={marketFilter}
          onChange={(e) => setMarketFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-semibold text-forest-950"
        >
          <option value="all">{et.common.allMarkets}</option>
          {marketOptions.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
        >
          {et.common.search}
        </button>
      </form>

      {/* Selected Commodity History & Forecast */}
      {selected && (
        <section className="soft-card rounded-3xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-forest-950">
                {selected.commodity} — {et.market.forecastTitle}
              </h2>
              <p className="text-xs text-forest-900/65">
                {selected.market}
                {selected.variety ? ` · ${selected.variety}` : ''}
                {selected.arrivalDate ? ` · ${selected.arrivalDate}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setForecast(null);
              }}
              className="text-xs font-semibold text-forest-900/60 hover:text-forest-950 cursor-pointer"
            >
              {et.common.close}
            </button>
          </div>

          {/* Verified Price History Chart (only from real collected AGMARKNET snapshots) */}
          <div className="rounded-2xl bg-mint-50/60 p-4 space-y-2">
            <h3 className="text-xs font-bold text-forest-950">
              {lang === 'ta' ? 'சரிபார்க்கப்பட்ட விலை வரலாறு' : 'Verified Price History (AGMARKNET Snapshots)'}
            </h3>
            {selected.history && selected.history.length >= 2 ? (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selected.history}>
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="modalPrice" name="Modal" stroke="#14532d" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="minPrice" name="Min" stroke="#64748b" strokeWidth={1.5} strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="maxPrice" name="Max" stroke="#16a34a" strokeWidth={1.5} strokeDasharray="3 3" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-xs text-forest-900/70">
                {lang === 'ta'
                  ? `தற்போது ஒரே ஒரு சரிபார்க்கப்பட்ட நாள் பதிவு மட்டுமே உள்ளது (${selected.arrivalDate || 'இன்று'}: ₹${selected.modalPrice}/குவிண்டால்). தினமும் புதுப்பிக்கும்போது வரலாறு தானாகச் சேரும்.`
                  : `Currently 1 verified daily snapshot is available (${selected.arrivalDate || 'Today'}: ₹${selected.modalPrice}/Quintal). Multi-day history builds automatically as daily feeds are fetched.`}
              </p>
            )}
          </div>

          {forecastLoading && (
            <div className="py-6 text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-leaf-600" />
            </div>
          )}
          {forecastError && <p className="text-xs text-red-700">{forecastError}</p>}
          {forecast && (
            <div className="space-y-4">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecast.weeklyEstimates}>
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="estimatedPrice" stroke="#15803d" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-mint-50 p-3.5 text-xs space-y-1">
                  <p className="font-bold text-forest-950">
                    {et.market.outlook}: {forecast.outlook}
                  </p>
                  <p className="text-forest-900/75">
                    {et.market.confidence}: {forecast.confidenceLevel}
                  </p>
                  <p className="text-forest-900/85 pt-1">{forecast.sellingAdvice}</p>
                </div>
                <div className="rounded-2xl bg-mint-50 p-3.5 text-xs space-y-1">
                  <p className="font-bold text-forest-950">{et.market.keyFactors}</p>
                  {forecast.factors.map((f, i) => (
                    <p key={i} className="text-forest-900/80">
                      • {f}
                    </p>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-amber-800">{forecast.disclaimer}</p>
            </div>
          )}
        </section>
      )}

      {/* Records Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {loading ? (
          <div className="col-span-full py-10 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-leaf-600" />
          </div>
        ) : filteredRecords.length === 0 && sourceMode === 'live' ? (
          <div className="col-span-full soft-card-sm rounded-2xl p-8 text-center text-xs text-forest-900/70">
            {lang === 'ta'
              ? 'இந்தத் தேடலுக்குப் பொருத்தமான நேரடி AGMARKNET பதிவுகள் கிடைக்கவில்லை.'
              : 'No verified AGMARKNET records matched your filter.'}
          </div>
        ) : (
          filteredRecords.map((r, idx) => (
            <div key={`${r.commodity}_${r.market}_${idx}`} className="soft-card-sm rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-forest-950">
                    {r.commodity}
                    {r.variety ? <span className="font-normal text-forest-900/65"> · {r.variety}</span> : null}
                  </h3>
                  <p className="text-xs text-forest-900/65">{r.market}</p>
                </div>
                <span className="flex items-center gap-1 text-xs font-semibold text-forest-900">
                  {r.trend === 'up' ? (
                    <TrendingUp className="h-4 w-4 text-leaf-600" />
                  ) : r.trend === 'down' ? (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  ) : (
                    <Minus className="h-4 w-4 text-slate-500" />
                  )}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-mint-50/75 p-2.5 text-center tabular-nums">
                <div>
                  <p className="text-[10px] text-forest-900/60">{et.market.min}</p>
                  <p className="text-xs font-bold text-forest-950">₹{r.minPrice.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-[10px] text-forest-900/60">{et.market.modal}</p>
                  <p className="text-sm font-bold text-leaf-700">₹{r.modalPrice.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-[10px] text-forest-900/60">{et.market.max}</p>
                  <p className="text-xs font-bold text-forest-950">₹{r.maxPrice.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-forest-900/60">
                  {r.unit} · {r.arrivalDate}
                  {r.grade ? ` · ${r.grade}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => void handleForecast(r)}
                  className="min-h-[34px] rounded-xl bg-forest-900 px-3 text-[11px] font-semibold text-white hover:bg-forest-800 cursor-pointer"
                >
                  {et.market.forecastBtn}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Market Price Comparison Chart */}
      {compareData.length > 1 && (
        <section className="soft-card rounded-3xl p-5">
          <h3 className="text-sm font-bold text-forest-950 mb-3">{et.market.compareChart}</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compareData}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="min" name={et.market.min} fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="modal" name={et.market.modal} fill="#15803d" radius={[4, 4, 0, 0]} />
                <Bar dataKey="max" name={et.market.max} fill="#d97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
}
