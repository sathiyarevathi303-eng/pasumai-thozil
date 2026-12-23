import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Lightbulb,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Language,
  SavedWasteIdeaRecord,
  WasteBusinessResponse,
  WasteUnit,
} from '../../../types';
import {
  BUSINESS_IDEA_LIBRARY,
  WASTE_MATERIAL_OPTIONS,
  WASTE_TO_PRODUCT_MAP,
  WASTE_UNIT_LABELS,
} from '../../../lib/wasteData';
import {
  findWasteBusinessOpportunities,
  toggleSavedWasteIdea,
} from '../../../lib/wasteService';

interface WasteIdeaGeneratorPanelProps {
  lang: Language;
  userId?: string | null;
  isVerifiedUser: boolean;
  savedIdeas: SavedWasteIdeaRecord[];
  onRequireSignIn: () => void;
  onSavedIdeasChange: () => void;
}

export function WasteIdeaGeneratorPanel({
  lang,
  userId,
  isVerifiedUser,
  savedIdeas,
  onRequireSignIn,
  onSavedIdeasChange,
}: WasteIdeaGeneratorPanelProps) {
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');
  const [searchText, setSearchText] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [savingKey, setSavingKey] = useState<string | null>(null);

  // AI Opportunity Finder state
  const [finderWaste, setFinderWaste] = useState(WASTE_MATERIAL_OPTIONS[0].label[lang]);
  const [finderQty, setFinderQty] = useState('500');
  const [finderUnit, setFinderUnit] = useState<WasteUnit>('kg');
  const [finderLocation, setFinderLocation] = useState('');
  const [finderEquip, setFinderEquip] = useState('');
  const [finderSpace, setFinderSpace] = useState('');
  const [finderBudget, setFinderBudget] = useState('');
  const [finderCategory, setFinderCategory] = useState('');
  const [finderLoading, setFinderLoading] = useState(false);
  const [finderError, setFinderError] = useState<string | null>(null);
  const [finderResult, setFinderResult] = useState<WasteBusinessResponse | null>(null);

  const savedSet = useMemo(() => new Set(savedIdeas.map((s) => s.ideaKey)), [savedIdeas]);

  const filteredMappings = useMemo(() => {
    return WASTE_TO_PRODUCT_MAP.filter((m) => {
      if (selectedMaterial !== 'all' && m.rawMaterialKey !== selectedMaterial) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        const hay = `${m.rawMaterial.en} ${m.rawMaterial.ta} ${m.products.en} ${m.products.ta} ${m.customers.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedMaterial, searchText]);

  const filteredBusinesses = useMemo(() => {
    return BUSINESS_IDEA_LIBRARY.filter((b) => {
      if (difficultyFilter !== 'all' && b.difficulty !== difficultyFilter) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        const hay = `${b.title.en} ${b.title.ta} ${b.description.en} ${b.materials.en} ${b.customers.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [difficultyFilter, searchText]);

  const handleToggleSave = async (ideaKey: string, ideaTitle: string) => {
    if (!userId || !isVerifiedUser) {
      onRequireSignIn();
      return;
    }
    const safeKey = ideaKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
    setSavingKey(safeKey);
    try {
      await toggleSavedWasteIdea(userId, ideaKey, ideaTitle, savedSet.has(safeKey));
      onSavedIdeasChange();
    } finally {
      setSavingKey(null);
    }
  };

  const handleFindOpportunities = async () => {
    const qty = Number(finderQty);
    if (!finderWaste.trim() || !Number.isFinite(qty) || qty <= 0) {
      setFinderError(lang === 'ta' ? 'கழிவு வகை மற்றும் அளவை உள்ளிடவும்.' : 'Enter waste type and a valid quantity.');
      return;
    }
    setFinderLoading(true);
    setFinderError(null);
    try {
      const resp = await findWasteBusinessOpportunities({
        wasteType: finderWaste.trim(),
        quantity: qty,
        unit: finderUnit,
        location: finderLocation.trim() || undefined,
        availableEquipment: finderEquip.trim() || undefined,
        workingSpace: finderSpace.trim() || undefined,
        budgetRange: finderBudget.trim() || undefined,
        preferredCategory: finderCategory.trim() || undefined,
        language: lang,
      });
      setFinderResult(resp);
    } catch (err) {
      setFinderError(err instanceof Error ? err.message : 'Unable to find opportunities.');
    } finally {
      setFinderLoading(false);
    }
  };

  const diffLabel = (d: 'low' | 'medium' | 'high') =>
    d === 'low'
      ? lang === 'ta' ? 'குறைந்த சிரமம்' : 'Low difficulty'
      : d === 'medium'
      ? lang === 'ta' ? 'மிதமான சிரமம்' : 'Medium difficulty'
      : lang === 'ta' ? 'அதிக சிரமம்' : 'High difficulty';

  return (
    <div className="space-y-6">
      {/* AI Business Opportunity Finder */}
      <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-forest-950 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-leaf-600" />
            <span>
              {lang === 'ta' ? 'AI வணிக வாய்ப்புக் கண்டறிவான்' : 'AI Business Opportunity Finder'}
            </span>
          </h2>
          <p className="mt-1 text-xs text-forest-900/70">
            {lang === 'ta'
              ? 'உங்களிடம் உள்ள கழிவு அளவு, இடம், கருவிகள் மற்றும் பட்ஜெட்டைப் பொறுத்து குறைந்த முதலீட்டு வாய்ப்புகளைத் தேடுங்கள்.'
              : 'Share your available waste, location, equipment, space, and budget to explore practical local options.'}
          </p>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200/80 px-4 py-2.5 text-xs text-amber-950 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
          <p>
            {lang === 'ta'
              ? 'வருமானம் மற்றும் செலவுகள் வெளிப்படையான மதிப்பீடுகள் மட்டுமே; எந்த லாபத்திற்கும் உத்தரவாதம் இல்லை.'
              : 'All costs and prices shown are illustrative estimates — never guaranteed profits. Validate local buyers first.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-forest-950 mb-1">
              {lang === 'ta' ? 'கழிவு வகை' : 'Waste Type'}
            </label>
            <input
              type="text"
              value={finderWaste}
              onChange={(e) => setFinderWaste(e.target.value)}
              list="finder-waste-list"
              className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
            />
            <datalist id="finder-waste-list">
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
              min="1"
              step="any"
              value={finderQty}
              onChange={(e) => setFinderQty(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums outline-none focus:border-leaf-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest-950 mb-1">
              {lang === 'ta' ? 'அலகு' : 'Unit'}
            </label>
            <select
              value={finderUnit}
              onChange={(e) => setFinderUnit(e.target.value as WasteUnit)}
              className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
            >
              {(['kg', 'tonne', 'bag'] as WasteUnit[]).map((u) => (
                <option key={u} value={u}>{WASTE_UNIT_LABELS[u][lang]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-950 mb-1">
              {lang === 'ta' ? 'இடம் / மாவட்டம்' : 'Location / District'}
            </label>
            <input
              type="text"
              value={finderLocation}
              onChange={(e) => setFinderLocation(e.target.value)}
              placeholder={lang === 'ta' ? 'எ.கா: தஞ்சாவூர்' : 'e.g., Thanjavur'}
              className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest-950 mb-1">
              {lang === 'ta' ? 'உள்ள கருவிகள்' : 'Available Equipment'}
            </label>
            <input
              type="text"
              value={finderEquip}
              onChange={(e) => setFinderEquip(e.target.value)}
              placeholder={lang === 'ta' ? 'எ.கா: ஏதுமில்லை / டிராக்டர்' : 'e.g., None / trailer'}
              className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest-950 mb-1">
              {lang === 'ta' ? 'இடவசதி' : 'Working Space'}
            </label>
            <input
              type="text"
              value={finderSpace}
              onChange={(e) => setFinderSpace(e.target.value)}
              placeholder={lang === 'ta' ? 'எ.கா: 500 ச.அடி நிழல் இடம்' : 'e.g., 500 sq ft shed'}
              className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest-950 mb-1">
              {lang === 'ta' ? 'பட்ஜெட் வரம்பு' : 'Budget Range'}
            </label>
            <input
              type="text"
              value={finderBudget}
              onChange={(e) => setFinderBudget(e.target.value)}
              placeholder={lang === 'ta' ? 'எ.கா: ₹10,000 வரை' : 'e.g., Under ₹15,000'}
              className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={finderCategory}
            onChange={(e) => setFinderCategory(e.target.value)}
            placeholder={lang === 'ta' ? 'விருப்பமான பிரிவு (எ.கா: உரம், காளான், பயோமாஸ்)' : 'Preferred category (optional, e.g., compost, mulch)'}
            className="flex-1 min-w-[220px] min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
          />
          <button
            type="button"
            onClick={handleFindOpportunities}
            disabled={finderLoading}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-900 px-5 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
          >
            {finderLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{lang === 'ta' ? 'வாய்ப்புகளைத் தேடு' : 'Find Opportunities'}</span>
          </button>
        </div>

        {finderError && (
          <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900">{finderError}</p>
        )}

        {finderResult && (
          <div className="space-y-4 pt-2 border-t border-forest-900/10">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {finderResult.opportunities.map((opp, idx) => {
                const key = `ai_${opp.productIdea}_${idx}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
                const isSaved = savedSet.has(key);
                return (
                  <div key={key} className="soft-card-sm rounded-2xl p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-forest-950">{opp.productIdea}</h3>
                        <p className="text-[11px] font-medium text-leaf-700">
                          {diffLabel(opp.difficultyLevel)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={savingKey === key}
                        onClick={() => handleToggleSave(key, opp.productIdea)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-50 text-forest-900 hover:bg-mint-100 cursor-pointer"
                        title={isSaved ? 'Remove bookmark' : 'Save idea'}
                      >
                        {isSaved ? <BookmarkCheck className="h-4 w-4 text-leaf-700" /> : <Bookmark className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-forest-900/80"><strong>{lang === 'ta' ? 'மூலப்பொருள்:' : 'Inputs:'}</strong> {opp.rawMaterials}</p>
                    <p className="text-xs text-forest-900/80"><strong>{lang === 'ta' ? 'கருவிகள்:' : 'Equipment:'}</strong> {opp.equipmentNeeded}</p>
                    <p className="text-xs text-forest-900/80"><strong>{lang === 'ta' ? 'வாடிக்கையாளர்கள்:' : 'Buyers:'}</strong> {opp.customerCategories}</p>
                    <p className="text-xs text-forest-900/80"><strong>{lang === 'ta' ? 'செலவுக் குறிப்பு:' : 'Cost assumptions:'}</strong> {opp.costBreakdownNote}</p>
                    <p className="text-xs text-forest-900/80"><strong>{lang === 'ta' ? 'விலைக் குறிப்பு:' : 'Price note:'}</strong> {opp.priceNote}</p>
                    <p className="text-xs text-amber-900"><strong>{lang === 'ta' ? 'சவால்கள்:' : 'Challenges:'}</strong> {opp.operatingChallenges}</p>
                    {opp.nextSteps?.length > 0 && (
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-forest-900/80">
                        {opp.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    )}
                    <p className="text-[11px] text-forest-900/65 bg-mint-50/70 rounded-lg px-2.5 py-1.5">
                      <strong>{lang === 'ta' ? 'பாதுகாப்பு:' : 'Safety:'}</strong> {opp.safetyNote}
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-forest-900/80">{finderResult.generalAdvice}</p>
            {finderResult.disclaimer && (
              <p className="text-[11px] text-forest-900/60">{finderResult.disclaimer}</p>
            )}
          </div>
        )}
      </section>

      {/* Search Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-forest-900/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={lang === 'ta' ? 'கழிவு அல்லது தயாரிப்பு யோசனைகளைத் தேடு...' : 'Search waste materials or business ideas...'}
            className="w-full min-h-[42px] rounded-xl border border-forest-900/15 bg-white pl-10 pr-3.5 text-sm outline-none focus:border-leaf-600"
          />
        </div>
        <select
          value={selectedMaterial}
          onChange={(e) => setSelectedMaterial(e.target.value)}
          className="min-h-[42px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-medium text-forest-950 outline-none"
        >
          <option value="all">{lang === 'ta' ? 'அனைத்து மூலப்பொருட்கள்' : 'All raw materials'}</option>
          {WASTE_TO_PRODUCT_MAP.map((m) => (
            <option key={m.key} value={m.rawMaterialKey}>{m.rawMaterial[lang]}</option>
          ))}
        </select>
        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as 'all' | 'low' | 'medium' | 'high')}
          className="min-h-[42px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-medium text-forest-950 outline-none"
        >
          <option value="all">{lang === 'ta' ? 'அனைத்து நிலைகளும்' : 'All difficulty levels'}</option>
          <option value="low">{diffLabel('low')}</option>
          <option value="medium">{diffLabel('medium')}</option>
          <option value="high">{diffLabel('high')}</option>
        </select>
      </div>

      {/* Waste-to-Product Mapping */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-forest-950 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-gold-500" />
          <span>{lang === 'ta' ? 'கழிவு → தயாரிப்பு மாற்ற வழிகாட்டி' : 'Waste-to-Product Idea Generator'}</span>
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredMappings.map((m) => {
            const isSaved = savedSet.has(m.key);
            return (
              <div key={m.key} className="soft-card-sm rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-forest-950">{m.rawMaterial[lang]}</h4>
                    <p className="text-[11px] font-medium text-leaf-700">
                      {m.processingCategory[lang]} · {diffLabel(m.difficulty)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={savingKey === m.key}
                    onClick={() => handleToggleSave(m.key, `${m.rawMaterial.en} → ${m.products.en}`)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-50 text-forest-900 hover:bg-mint-100 cursor-pointer"
                  >
                    {isSaved ? <BookmarkCheck className="h-4 w-4 text-leaf-700" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs text-forest-900/90 font-medium">→ {m.products[lang]}</p>
                <p className="text-xs text-forest-900/75"><strong>{lang === 'ta' ? 'கருவிகள்:' : 'Equipment:'}</strong> {m.equipment[lang]}</p>
                <p className="text-xs text-forest-900/75"><strong>{lang === 'ta' ? 'வாங்குபவர்கள்:' : 'Customers:'}</strong> {m.customers[lang]}</p>
                <p className="text-xs text-forest-900/70">{m.costAssumptionNote[lang]}</p>
                <p className="text-[11px] text-amber-900 bg-amber-50/75 rounded-lg px-2.5 py-1.5">{m.safety[lang]}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete 15-Item Business Ideas Library */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-forest-950">
          {lang === 'ta' ? '15 விவசாயக் கழிவுத் தொழில் யோசனைகள்' : 'Waste-to-Product Business Ideas Library (15)'}
        </h3>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredBusinesses.map((b) => {
            const isSaved = savedSet.has(b.key);
            return (
              <div key={b.key} className="soft-card rounded-2xl p-4 sm:p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-forest-950">{b.title[lang]}</h4>
                    <p className="text-[11px] font-medium text-leaf-700">{diffLabel(b.difficulty)}</p>
                  </div>
                  <button
                    type="button"
                    disabled={savingKey === b.key}
                    onClick={() => handleToggleSave(b.key, b.title.en)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mint-50 text-forest-900 hover:bg-mint-100 cursor-pointer"
                  >
                    {isSaved ? <BookmarkCheck className="h-4 w-4 text-leaf-700" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-forest-900/80">{b.description[lang]}</p>
                <div className="space-y-1 text-xs text-forest-900/75 border-t border-forest-900/8 pt-2">
                  <p><strong>{lang === 'ta' ? 'மூலப்பொருள்:' : 'Materials:'}</strong> {b.materials[lang]}</p>
                  <p><strong>{lang === 'ta' ? 'கருவிகள்:' : 'Equipment:'}</strong> {b.equipment[lang]}</p>
                  <p><strong>{lang === 'ta' ? 'செயல்முறை:' : 'Process:'}</strong> {b.process[lang]}</p>
                  <p><strong>{lang === 'ta' ? 'முதலீட்டுக் குறிப்பு:' : 'Investment note:'}</strong> {b.investmentRange[lang]}</p>
                  <p><strong>{lang === 'ta' ? 'வாடிக்கையாளர்கள்:' : 'Customers:'}</strong> {b.customers[lang]}</p>
                  <p><strong>{lang === 'ta' ? 'சவால்கள்:' : 'Risks:'}</strong> {b.risks[lang]}</p>
                  <p><strong>{lang === 'ta' ? 'சுற்றுச்சூழல் நன்மை:' : 'Environmental benefit:'}</strong> {b.envBenefit[lang]}</p>
                </div>
                <p className="text-[11px] text-amber-900 bg-amber-50/75 rounded-lg px-2.5 py-1.5">
                  <strong>{lang === 'ta' ? 'பாதுகாப்பு & விதிகள்:' : 'Safety & rules:'}</strong> {b.safetyRegulation[lang]}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
