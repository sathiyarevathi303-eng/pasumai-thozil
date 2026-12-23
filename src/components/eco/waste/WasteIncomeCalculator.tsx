import { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, RotateCcw } from 'lucide-react';
import { Language, WasteUnit } from '../../../types';
import { WASTE_MATERIAL_OPTIONS, WASTE_UNIT_LABELS } from '../../../lib/wasteData';

interface WasteIncomeCalculatorProps {
  lang: Language;
}

export function WasteIncomeCalculator({ lang }: WasteIncomeCalculatorProps) {
  const [material, setMaterial] = useState(WASTE_MATERIAL_OPTIONS[0].label[lang]);
  const [quantity, setQuantity] = useState('1000');
  const [unit, setUnit] = useState<WasteUnit>('kg');
  const [collectionCost, setCollectionCost] = useState('500');
  const [processingCost, setProcessingCost] = useState('400');
  const [labourCost, setLabourCost] = useState('600');
  const [transportCost, setTransportCost] = useState('500');
  const [packagingCost, setPackagingCost] = useState('200');
  const [sellingPrice, setSellingPrice] = useState('4');

  const calc = useMemo(() => {
    const qty = Math.max(0, Number(quantity) || 0);
    const totalCost =
      Math.max(0, Number(collectionCost) || 0) +
      Math.max(0, Number(processingCost) || 0) +
      Math.max(0, Number(labourCost) || 0) +
      Math.max(0, Number(transportCost) || 0) +
      Math.max(0, Number(packagingCost) || 0);
    const price = Math.max(0, Number(sellingPrice) || 0);
    const grossRevenue = qty * price;
    const netResult = grossRevenue - totalCost;
    const costPerUnit = qty > 0 ? totalCost / qty : 0;
    const breakEvenPrice = qty > 0 ? totalCost / qty : 0;
    return { qty, totalCost, grossRevenue, netResult, costPerUnit, breakEvenPrice };
  }, [quantity, collectionCost, processingCost, labourCost, transportCost, packagingCost, sellingPrice]);

  const resetDefaults = () => {
    setQuantity('1000');
    setUnit('kg');
    setCollectionCost('0');
    setProcessingCost('0');
    setLabourCost('0');
    setTransportCost('0');
    setPackagingCost('0');
    setSellingPrice('0');
  };

  const fmtINR = (val: number) =>
    `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  const fields = [
    { label: lang === 'ta' ? 'சேகரிப்பு / கொள்முதல் செலவு (₹)' : 'Collection / purchase cost (₹)', val: collectionCost, set: setCollectionCost },
    { label: lang === 'ta' ? 'செயலாக்கச் செலவு (₹)' : 'Processing cost (₹)', val: processingCost, set: setProcessingCost },
    { label: lang === 'ta' ? 'தொழிலாளர் கூலி (₹)' : 'Labour cost (₹)', val: labourCost, set: setLabourCost },
    { label: lang === 'ta' ? 'போக்குவரத்துச் செலவு (₹)' : 'Transport cost (₹)', val: transportCost, set: setTransportCost },
    { label: lang === 'ta' ? 'பொதியிடல் / சாக்கு செலவு (₹)' : 'Packaging cost (₹)', val: packagingCost, set: setPackagingCost },
  ];

  return (
    <div className="space-y-5">
      <div className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-forest-950 flex items-center gap-2">
              <Calculator className="h-5 w-5 text-leaf-600" />
              <span>
                {lang === 'ta' ? 'பண்ணைக் கழிவு வருமானக் கணிப்பான்' : 'Farm Waste Income Calculator'}
              </span>
            </h2>
            <p className="mt-1 text-xs text-forest-900/70">
              {lang === 'ta'
                ? 'உங்கள் சொந்தச் செலவு மற்றும் விலை மதிப்பீடுகளை உள்ளிட்டு நிகர வருமானத்தையும் சமநிலை விலையையும் (Break-even) கணக்கிடுங்கள்.'
                : 'Adjust every cost and selling price assumption manually to estimate net return and break-even price.'}
            </p>
          </div>
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-mint-50 px-3 text-xs font-semibold text-forest-900 hover:bg-mint-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === 'ta' ? 'பூஜ்ஜியமாக்கு' : 'Clear Numbers'}</span>
          </button>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200/80 px-4 py-2.5 text-xs text-amber-950 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
          <p>
            {lang === 'ta'
              ? 'இந்தக் கணிப்பான் நீங்கள் உள்ளிடும் ஊகங்களின் அடிப்படையில் மதிப்பீடுகளை மட்டுமே வழங்குகிறது. இவை உத்தரவாத லாபம் அல்ல.'
              : 'All outputs below are editable estimates calculated strictly from your assumptions — not guaranteed profits or market quotes.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Editable Inputs */}
          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  {lang === 'ta' ? 'கழிவு / தயாரிப்பு வகை' : 'Waste material / product'}
                </label>
                <input
                  type="text"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  list="calc-waste-list"
                  className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
                />
                <datalist id="calc-waste-list">
                  {WASTE_MATERIAL_OPTIONS.map((m) => (
                    <option key={m.key} value={m.label[lang]} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  {lang === 'ta' ? 'அளவு' : 'Quantity'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums outline-none focus:border-leaf-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  {lang === 'ta' ? 'அலகு' : 'Unit'}
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as WasteUnit)}
                  className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
                >
                  {(['kg', 'tonne', 'bag'] as WasteUnit[]).map((u) => (
                    <option key={u} value={u}>{WASTE_UNIT_LABELS[u][lang]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  {lang === 'ta' ? `விற்பனை விலை / ${WASTE_UNIT_LABELS[unit][lang]} (₹)` : `Expected price / ${WASTE_UNIT_LABELS[unit][lang]} (₹)`}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums outline-none focus:border-leaf-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2 border-t border-forest-900/8">
              {fields.map((f) => (
                <div key={f.label}>
                  <label className="block text-xs font-medium text-forest-900/80 mb-1">{f.label}</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums outline-none focus:border-leaf-600"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Live Results Summary */}
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-3xl bg-forest-950 p-5 text-white space-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-mint-100/75">
                  {lang === 'ta' ? 'மதிப்பிடப்பட்ட நிகர முடிவு (Estimate)' : 'Estimated Net Result'}
                </p>
                <p
                  className={`mt-1 text-3xl font-bold tabular-nums ${
                    calc.netResult >= 0 ? 'text-gold-300' : 'text-red-300'
                  }`}
                >
                  {fmtINR(calc.netResult)}
                </p>
                <p className="mt-1 text-xs text-white/70">
                  {material} · {calc.qty.toLocaleString('en-IN')} {WASTE_UNIT_LABELS[unit][lang]}
                </p>
              </div>

              <div className="space-y-2 border-t border-white/15 pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-white/75">{lang === 'ta' ? 'மொத்த மதிப்பிடப்பட்ட செலவு' : 'Total estimated cost'}</span>
                  <span className="font-semibold tabular-nums">{fmtINR(calc.totalCost)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/75">{lang === 'ta' ? 'மதிப்பிடப்பட்ட மொத்த வருவாய்' : 'Estimated gross revenue'}</span>
                  <span className="font-semibold tabular-nums">{fmtINR(calc.grossRevenue)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/75">{lang === 'ta' ? `ஒரு ${WASTE_UNIT_LABELS[unit][lang]} செலவு` : `Cost per ${WASTE_UNIT_LABELS[unit][lang]}`}</span>
                  <span className="font-semibold tabular-nums">{fmtINR(calc.costPerUnit)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-2">
                  <span className="text-mint-100 font-medium">{lang === 'ta' ? 'சமநிலை விற்பனை விலை (Break-even)' : 'Break-even selling price'}</span>
                  <span className="font-bold text-gold-300 tabular-nums">
                    {fmtINR(calc.breakEvenPrice)} / {WASTE_UNIT_LABELS[unit][lang]}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-forest-900/60 px-1">
              {lang === 'ta'
                ? 'உள்ளூர் வியாபாரிகள், போக்குவரத்து தூரம் மற்றும் ஈரப்பதத்திற்கேற்ப உண்மையான விலை மாறுபடும்.'
                : 'Actual results vary with moisture loss, hauling distance, buyer grading, and local demand.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
