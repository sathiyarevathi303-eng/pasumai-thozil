import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info, TrendingUp } from 'lucide-react';
import { Language, SeedListingRecord, SeedPriceLogRecord, SeedUnit } from '../../../types';
import { getSeedUnitLabel, SEED_CATEGORY_MAP } from '../../../lib/seedService';

interface Props {
  lang: Language;
  listings: SeedListingRecord[];
  priceLogs: SeedPriceLogRecord[];
}

export function SeedPriceInsightsPanel({ lang, listings, priceLogs }: Props) {
  const isTa = lang === 'ta';
  const [unitFilter, setUnitFilter] = useState<SeedUnit>('kg');
  const [selectedCrop, setSelectedCrop] = useState<string>('all');

  const unitListings = useMemo(
    () => listings.filter((l) => l.unit === unitFilter && l.pricePerUnitINR > 0),
    [listings, unitFilter]
  );

  const cropOptions = useMemo(() => {
    const set = new Set<string>();
    unitListings.forEach((l) => set.add(l.cropName.trim()));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [unitListings]);

  const scoped = useMemo(() => {
    if (selectedCrop === 'all') return unitListings;
    return unitListings.filter((l) => l.cropName.trim() === selectedCrop);
  }, [unitListings, selectedCrop]);

  const stats = useMemo(() => {
    if (scoped.length === 0) return null;
    const prices = scoped.map((l) => l.pricePerUnitINR);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = prices.reduce((s, v) => s + v, 0) / prices.length;
    return {
      count: scoped.length,
      min,
      max,
      avg: Number(avg.toFixed(2)),
      lowestItem: scoped.find((l) => l.pricePerUnitINR === min),
      highestItem: scoped.find((l) => l.pricePerUnitINR === max),
    };
  }, [scoped]);

  const varietyTable = useMemo(() => {
    const map = new Map<string, { crop: string; variety: string; category: string; prices: number[]; districts: Set<string> }>();
    for (const l of scoped) {
      const key = `${l.cropName.trim().toLowerCase()}|${l.variety.trim().toLowerCase()}`;
      const existing = map.get(key) || {
        crop: l.cropName.trim(),
        variety: l.variety.trim(),
        category: SEED_CATEGORY_MAP[l.category]?.[lang] || l.category,
        prices: [],
        districts: new Set<string>(),
      };
      existing.prices.push(l.pricePerUnitINR);
      if (l.district) existing.districts.add(l.district);
      map.set(key, existing);
    }
    return Array.from(map.values())
      .map((row) => ({
        ...row,
        count: row.prices.length,
        avg: Number((row.prices.reduce((a, b) => a + b, 0) / row.prices.length).toFixed(2)),
        min: Math.min(...row.prices),
        max: Math.max(...row.prices),
        districtList: Array.from(row.districts).join(', '),
      }))
      .sort((a, b) => b.count - a.count || a.avg - b.avg);
  }, [scoped, lang]);

  const districtChartData = useMemo(() => {
    const map = new Map<string, number[]>();
    for (const l of scoped) {
      const d = l.district.trim() || 'Unknown';
      const arr = map.get(d) || [];
      arr.push(l.pricePerUnitINR);
      map.set(d, arr);
    }
    return Array.from(map.entries())
      .map(([district, prices]) => ({
        district,
        avgPrice: Number((prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)),
        listings: prices.length,
      }))
      .slice(0, 10);
  }, [scoped]);

  const historyData = useMemo(() => {
    const relevant = priceLogs.filter(
      (p) => p.unit === unitFilter && (selectedCrop === 'all' || p.cropName.trim() === selectedCrop)
    );
    const byDate = new Map<string, number[]>();
    for (const r of relevant) {
      const arr = byDate.get(r.recordedDate) || [];
      arr.push(r.pricePerUnitINR);
      byDate.set(r.recordedDate, arr);
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, prices]) => ({
        date,
        avgPrice: Number((prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)),
      }));
  }, [priceLogs, unitFilter, selectedCrop]);

  return (
    <div className="space-y-4">
      <div className="soft-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-forest-950 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-leaf-700" />
              <span>{isTa ? 'விதை விலை நுண்ணறிவு (சந்தைப் பட்டியல் தரவு)' : 'Seed Price Intelligence'}</span>
            </h2>
            <p className="mt-0.5 text-xs text-forest-900/65">
              {isTa
                ? 'உண்மையான விவசாயி பட்டியல்களிலிருந்து கணக்கிடப்பட்ட சராசரி, குறைந்தபட்ச & அதிகபட்ச விலைகள்'
                : 'Derived strictly from real active marketplace listings — never fabricated prices or trends.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={unitFilter}
              onChange={(e) => {
                setUnitFilter(e.target.value as SeedUnit);
                setSelectedCrop('all');
              }}
              className="min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-semibold"
            >
              <option value="kg">{isTa ? 'அலகு: கிலோ (kg)' : 'Unit: kg'}</option>
              <option value="g">{isTa ? 'அலகு: கிராம் (g)' : 'Unit: g'}</option>
              <option value="packet">{isTa ? 'அலகு: பாக்கெட்' : 'Unit: packet'}</option>
            </select>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-semibold"
            >
              <option value="all">{isTa ? 'அனைத்து பயிர்கள்' : 'All Crops'}</option>
              {cropOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-2xl bg-mint-50 border border-forest-900/10 p-3 flex items-start gap-2 text-xs text-forest-900/80">
          <Info className="h-4 w-4 shrink-0 text-forest-800 mt-0.5" />
          <span>
            {isTa
              ? 'தரவு ஆதாரம்: இவை செயலியில் உள்ள விவசாயிகள்/விற்பனையாளர்களின் நேரடி பட்டியல் விலைகள் மட்டுமே. அரசு/TNAU/Agmarknet அதிகாரப்பூர்வ விதை விலைகள் அல்ல.'
              : 'Source Distinction: All values below reflect peer-listed Marketplace Prices only — NOT official government MSP or TNAU/Agmarknet reference seed prices.'}
          </span>
        </div>

        {!stats ? (
          <div className="rounded-2xl bg-cream-50 border border-forest-900/10 p-8 text-center text-xs text-forest-900/70">
            {isTa
              ? `தற்போது "${getSeedUnitLabel(unitFilter, lang)}" அலகில் செயலில் உள்ள விதைப் பட்டியல்கள் இல்லை. விலை ஒப்பீட்டைப் பார்க்க விதைகளைச் சேர்க்கவும்.`
              : `No active listings priced per ${getSeedUnitLabel(unitFilter, lang)} yet. Add real seed listings to unlock live price comparison.`}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-mint-50/70 p-4 border border-forest-900/10">
                <p className="text-[11px] font-medium text-forest-900/60">
                  {isTa ? 'சராசரி பட்டியல் விலை' : 'Avg Marketplace Price'}
                </p>
                <p className="mt-1 text-2xl font-bold text-forest-950 tabular-nums">
                  ₹{stats.avg} <span className="text-xs font-medium text-forest-900/65">/ {getSeedUnitLabel(unitFilter, lang)}</span>
                </p>
                <p className="text-[11px] text-forest-900/60 mt-0.5">{stats.count} active listings</p>
              </div>
              <div className="rounded-2xl bg-emerald-50/80 p-4 border border-emerald-200">
                <p className="text-[11px] font-medium text-emerald-900/70">
                  {isTa ? 'குறைந்த விலை பட்டியல்' : 'Lowest Listed Price'}
                </p>
                <p className="mt-1 text-2xl font-bold text-emerald-900 tabular-nums">
                  ₹{stats.min} <span className="text-xs font-medium">/ {getSeedUnitLabel(unitFilter, lang)}</span>
                </p>
                <p className="text-[11px] text-emerald-900/75 truncate mt-0.5">
                  {stats.lowestItem?.name} · {stats.lowestItem?.district}
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50/80 p-4 border border-amber-200">
                <p className="text-[11px] font-medium text-amber-900/70">
                  {isTa ? 'அதிக விலை பட்டியல்' : 'Highest Listed Price'}
                </p>
                <p className="mt-1 text-2xl font-bold text-amber-950 tabular-nums">
                  ₹{stats.max} <span className="text-xs font-medium">/ {getSeedUnitLabel(unitFilter, lang)}</span>
                </p>
                <p className="text-[11px] text-amber-900/75 truncate mt-0.5">
                  {stats.highestItem?.name} · {stats.highestItem?.district}
                </p>
              </div>
            </div>

            {/* Variety Comparison Table */}
            <div className="overflow-x-auto rounded-2xl border border-forest-900/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-mint-50 text-forest-900">
                  <tr>
                    <th className="px-3.5 py-2.5 font-bold">{isTa ? 'பயிர் & ரகம்' : 'Crop / Variety'}</th>
                    <th className="px-3.5 py-2.5 font-bold">{isTa ? 'பட்டியல்கள்' : 'Listings'}</th>
                    <th className="px-3.5 py-2.5 font-bold">{isTa ? 'குறைந்தது' : 'Lowest'}</th>
                    <th className="px-3.5 py-2.5 font-bold">{isTa ? 'சராசரி' : 'Average'}</th>
                    <th className="px-3.5 py-2.5 font-bold">{isTa ? 'அதிகம்' : 'Highest'}</th>
                    <th className="px-3.5 py-2.5 font-bold">{isTa ? 'மாவட்டங்கள்' : 'Districts'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-900/8 bg-white">
                  {varietyTable.map((row) => (
                    <tr key={`${row.crop}-${row.variety}`}>
                      <td className="px-3.5 py-2.5">
                        <p className="font-semibold text-forest-950">{row.crop} — {row.variety}</p>
                        <p className="text-[10px] text-forest-900/60">{row.category}</p>
                      </td>
                      <td className="px-3.5 py-2.5 tabular-nums">{row.count}</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-800 tabular-nums">₹{row.min}</td>
                      <td className="px-3.5 py-2.5 font-bold text-forest-950 tabular-nums">₹{row.avg}</td>
                      <td className="px-3.5 py-2.5 text-amber-900 tabular-nums">₹{row.max}</td>
                      <td className="px-3.5 py-2.5 text-forest-900/75">{row.districtList || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* District Price Comparison Bar Chart */}
            {districtChartData.length > 0 && (
              <div className="rounded-2xl bg-white p-4 border border-forest-900/10 space-y-2">
                <h3 className="text-xs font-bold text-forest-950">
                  {isTa ? 'மாவட்ட வாரியான சராசரி விலை ஒப்பீடு' : 'Location Price Comparison (Average Listed ₹)'}
                </h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={districtChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe7" />
                      <XAxis dataKey="district" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="avgPrice" name="Avg ₹" fill="#14532d" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Price History (strictly when >= 2 real dates exist) */}
            <div className="rounded-2xl bg-white p-4 border border-forest-900/10 space-y-2">
              <h3 className="text-xs font-bold text-forest-950">
                {isTa ? 'உண்மையான விலை வரலாற்றுப் போக்கு' : 'Recorded Marketplace Price History'}
              </h3>
              {historyData.length >= 2 ? (
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={historyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe7" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="avgPrice" name="Avg ₹" stroke="#15803d" strokeWidth={2.5} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-xs text-forest-900/65 py-4">
                  {isTa
                    ? 'விலை வரலாற்று வரைபடத்திற்கு குறைந்தது 2 வெவ்வேறு தேதிகளின் உண்மையான சந்தை விலை பதிவுகள் தேவை.'
                    : `Insufficient historical data (${historyData.length} date recorded). History charts appear automatically once real listings span 2 or more dates.`}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
