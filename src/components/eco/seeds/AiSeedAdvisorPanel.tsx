import { useState } from 'react';
import { AlertCircle, AlertTriangle, Loader2, Sparkles, Sprout } from 'lucide-react';
import { Language, SeedListingRecord, SeedRecommendationResponse } from '../../../types';
import { fetchAiSeedRecommendations, getSeedUnitLabel, SEED_CATEGORY_MAP } from '../../../lib/seedService';

interface Props {
  lang: Language;
  defaultLocation?: string;
  listings: SeedListingRecord[];
  onSelectListing: (listing: SeedListingRecord) => void;
}

export function AiSeedAdvisorPanel({ lang, defaultLocation, listings, onSelectListing }: Props) {
  const isTa = lang === 'ta';
  const [location, setLocation] = useState(defaultLocation || '');
  const [soilType, setSoilType] = useState('Red Loam / செம்மண்');
  const [soilTestSummary, setSoilTestSummary] = useState('');
  const [season, setSeason] = useState('Kharif / குறுவை (Jun–Sep)');
  const [waterAvailability, setWaterAvailability] = useState('Moderate / நடுத்தர நீர்');
  const [cropPreference, setCropPreference] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SeedRecommendationResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      setError(isTa ? 'பண்ணை அமைவிடத்தை உள்ளிடவும்.' : 'Please enter your farm location / district.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await fetchAiSeedRecommendations({
        language: lang,
        location: location.trim(),
        soilType,
        soilTestSummary: soilTestSummary.trim() || undefined,
        season,
        waterAvailability,
        cropPreference: cropPreference.trim() || undefined,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch AI recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="soft-card rounded-3xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-forest-950 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-leaf-700" />
              <span>{isTa ? 'AI விதை பரிந்துரை ஆலோசகர்' : 'AI Seed Variety Recommendation'}</span>
            </h2>
            <p className="mt-0.5 text-xs text-forest-900/65">
              {isTa
                ? 'உங்கள் மண் வகை, பருவம் மற்றும் நீர் வசதிக்கு ஏற்ற விதை ரகங்களை அறிந்து சந்தையில் பொருந்தும் விதைகளைப் பாருங்கள்.'
                : 'Enter your farm conditions to receive educational variety suggestions matched against live marketplace listings.'}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
          <span>
            {isTa
              ? 'குறிப்பு: AI பரிந்துரைகள் பொதுவான கல்வித் தகவல்கள் மட்டுமே — அதிகாரப்பூர்வ வேளாண் ஆலோசனை அல்ல. முளைப்புத் திறன், மகசூல் அல்லது வெற்றிக்கு உத்தரவாதம் இல்லை.'
              : 'Important: AI suggestions are distinct from verified official agricultural advice. Germination, yield, and crop success are never guaranteed — always verify with TNAU/KVK officers.'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <label className="space-y-1 text-xs font-semibold text-forest-950">
            <span>{isTa ? 'பண்ணை அமைவிடம் / மாவட்டம் *' : 'Farm Location / District *'}</span>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={isTa ? 'எ.கா: நாமக்கல், தஞ்சாவூர்' : 'e.g., Namakkal, Thanjavur'}
              className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-forest-950">
            <span>{isTa ? 'மண் வகை' : 'Soil Type'}</span>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
            >
              <option value="Red Loam / செம்மண்">Red Loam / செம்மண்</option>
              <option value="Black Cotton Soil / கரிசல் மண்">Black Cotton Soil / கரிசல் மண்</option>
              <option value="Alluvial / வண்டல் மண்">Alluvial / வண்டல் மண்</option>
              <option value="Sandy Loam / மணல் கலந்த மண்">Sandy Loam / மணல் கலந்த மண்</option>
              <option value="Clay / களிமண்">Clay / களிமண்</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-forest-950">
            <span>{isTa ? 'பருவம் (Season)' : 'Growing Season'}</span>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
            >
              <option value="Kuruvai / Kharif (Jun–Sep)">Kuruvai / Kharif (Jun–Sep)</option>
              <option value="Samba / Rabi (Aug–Jan)">Samba / Rabi (Aug–Jan)</option>
              <option value="Navarai / Summer (Dec–Apr)">Navarai / Summer (Dec–Apr)</option>
              <option value="Thaladi (Sep–Feb)">Thaladi (Sep–Feb)</option>
              <option value="Year-round / Irrigated">Year-round / Irrigated</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-forest-950">
            <span>{isTa ? 'நீர் வசதி' : 'Water Availability'}</span>
            <select
              value={waterAvailability}
              onChange={(e) => setWaterAvailability(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
            >
              <option value="High (Canal / Borewell)">High (Canal / Borewell)</option>
              <option value="Moderate / Drip or Well">Moderate (Drip / Well)</option>
              <option value="Low / Rainfed Dryland">Low (Rainfed / Dryland)</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-forest-950">
            <span>{isTa ? 'விருப்பமான பயிர் (விருப்பம்)' : 'Crop Preference (Optional)'}</span>
            <input
              value={cropPreference}
              onChange={(e) => setCropPreference(e.target.value)}
              placeholder={isTa ? 'எ.கா: நெல், சிறுதானியம், காய்கறி' : 'e.g., Paddy, Millet, Pulses'}
              className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-forest-950">
            <span>{isTa ? 'மண் பரிசோதனை முடிவுகள் (விருப்பம்)' : 'Soil Test Notes (Optional)'}</span>
            <input
              value={soilTestSummary}
              onChange={(e) => setSoilTestSummary(e.target.value)}
              placeholder="e.g., pH 6.8, low nitrogen"
              className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal"
            />
          </label>
          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-900 px-6 text-xs font-bold text-white disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>{isTa ? 'விதை பரிந்துரை பெறுக' : 'Get AI Seed Suggestions'}</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.recommendations.map((rec, idx) => {
              const matches = listings.filter(
                (l) =>
                  l.category === rec.matchCategory ||
                  l.cropName.toLowerCase().includes(rec.cropName.toLowerCase().split(' ')[0]) ||
                  l.variety.toLowerCase().includes(rec.variety.toLowerCase().split(' ')[0])
              );
              return (
                <div key={idx} className="soft-card rounded-3xl p-5 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-lg bg-mint-50 px-2 py-0.5 text-[10px] font-bold text-forest-900">
                          {SEED_CATEGORY_MAP[rec.matchCategory]?.[lang] || rec.matchCategory} · AI Suggestion
                        </span>
                        <h3 className="mt-1 text-base font-bold text-forest-950">{rec.cropName}</h3>
                        <p className="text-xs font-semibold text-leaf-700">{rec.variety}</p>
                      </div>
                      <Sprout className="h-6 w-6 text-leaf-600 shrink-0" />
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 text-xs text-forest-900/80 pt-1">
                      <p><strong>{isTa ? 'பருவம்:' : 'Season:'}</strong> {rec.suitableSeason}</p>
                      <p><strong>{isTa ? 'மண் பொருத்தம்:' : 'Soil:'}</strong> {rec.soilCompatibility}</p>
                      <p><strong>{isTa ? 'நீர் தேவை:' : 'Water:'}</strong> {rec.waterRequirement}</p>
                      <p><strong>{isTa ? 'காலநிலை:' : 'Climate:'}</strong> {rec.climateConsiderations}</p>
                      <p><strong>{isTa ? 'காலம்:' : 'Duration:'}</strong> {rec.durationNote}</p>
                    </div>
                    <p className="rounded-xl bg-amber-50 border border-amber-200 p-2 text-[11px] text-amber-950">
                      {rec.cautionNote}
                    </p>
                  </div>

                  {/* Matching live marketplace products */}
                  <div className="border-t border-forest-900/10 pt-3 space-y-1.5">
                    <p className="text-[11px] font-bold text-forest-900">
                      {isTa ? 'சந்தையில் உள்ள பொருந்தும் விதைகள்' : 'Matching Marketplace Listings'} ({matches.length})
                    </p>
                    {matches.length === 0 ? (
                      <p className="text-[11px] text-forest-900/55">
                        {isTa ? 'இந்த வகையில் தற்போது விதைப் பட்டியல் இல்லை.' : 'No live seller listings in this category yet.'}
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {matches.slice(0, 3).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onSelectListing(m)}
                            className="w-full rounded-xl bg-mint-50/80 hover:bg-mint-100 border border-forest-900/10 px-3 py-2 text-left flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-forest-950">{m.name}</p>
                              <p className="text-[10px] text-forest-900/65">{m.variety} · {m.district}</p>
                            </div>
                            <span className="shrink-0 text-xs font-bold text-forest-900 tabular-nums">
                              ₹{m.pricePerUnitINR}/{getSeedUnitLabel(m.unit, lang)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {result.generalAdvice && (
            <div className="soft-card-sm rounded-2xl p-4 text-xs leading-relaxed text-forest-900/85 space-y-1">
              <p className="font-bold text-forest-950">{isTa ? 'பொதுவான வழிகாட்டுதல்' : 'General AI Agronomy Notes'}</p>
              <p>{result.generalAdvice}</p>
              {result.disclaimer && <p className="text-[11px] text-forest-900/60 pt-1">{result.disclaimer}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
