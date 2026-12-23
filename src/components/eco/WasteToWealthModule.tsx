import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  Edit3,
  Eye,
  EyeOff,
  LayoutDashboard,
  Leaf,
  Lightbulb,
  Loader2,
  MapPin,
  MessageSquare,
  Package,
  Plus,
  Recycle,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Trash2,
} from 'lucide-react';
import {
  Language,
  SavedWasteIdeaRecord,
  WasteActivityKind,
  WasteActivityRecord,
  WasteBuyerRecord,
  WasteCategory,
  WasteListingMode,
  WasteListingRecord,
  WasteMoisture,
  WasteOrderRecord,
  WasteUnit,
} from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { APP_ASSETS } from '../../lib/assets';
import {
  getWasteCategoryLabel,
  WASTE_ACTIVITY_LABELS,
  WASTE_CATEGORIES,
  WASTE_MATERIAL_OPTIONS,
  WASTE_MOISTURE_LABELS,
  WASTE_UNIT_LABELS,
} from '../../lib/wasteData';
import {
  addWasteActivity,
  deleteWasteActivity,
  deleteWasteListing,
  getWasteOrderStatusLabel,
  listActiveWasteListings,
  listMyWasteActivities,
  listMyWasteListings,
  listSavedWasteIdeas,
  listWasteBuyers,
  listWasteOrdersByRole,
  toggleWasteListingActive,
} from '../../lib/wasteService';
import { WasteAnalyzerPanel } from './waste/WasteAnalyzerPanel';
import { WasteIdeaGeneratorPanel } from './waste/WasteIdeaGeneratorPanel';
import { WasteGuidesPanel } from './waste/WasteGuidesPanel';
import { WasteIncomeCalculator } from './waste/WasteIncomeCalculator';
import { WasteFormModal } from './waste/WasteFormModal';
import { WasteDetailModal } from './waste/WasteDetailModal';
import { WasteOrderThreadModal } from './waste/WasteOrderThreadModal';
import { WasteBuyersAndCommunityPanel } from './waste/WasteBuyersAndCommunityPanel';

type WasteTab =
  | 'overview'
  | 'analyzer'
  | 'ideas'
  | 'marketplace'
  | 'guides'
  | 'calculator'
  | 'buyers'
  | 'activities';

interface WasteToWealthModuleProps {
  lang: Language;
  onOpenEquipment: () => void;
}

export function WasteToWealthModule({ lang, onOpenEquipment }: WasteToWealthModuleProps) {
  const { user, signInWithGoogle } = useAuth();
  const isVerifiedUser = Boolean(user && user.emailVerified);

  const [tab, setTab] = useState<WasteTab>('overview');
  const [loading, setLoading] = useState(true);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const [activeListings, setActiveListings] = useState<WasteListingRecord[]>([]);
  const [myListings, setMyListings] = useState<WasteListingRecord[]>([]);
  const [buyerOrders, setBuyerOrders] = useState<WasteOrderRecord[]>([]);
  const [sellerOrders, setSellerOrders] = useState<WasteOrderRecord[]>([]);
  const [activities, setActivities] = useState<WasteActivityRecord[]>([]);
  const [buyers, setBuyers] = useState<WasteBuyerRecord[]>([]);
  const [savedIdeas, setSavedIdeas] = useState<SavedWasteIdeaRecord[]>([]);

  // Marketplace filters
  const [marketSearch, setMarketSearch] = useState('');
  const [marketCat, setMarketCat] = useState<'all' | WasteCategory>('all');
  const [marketMode, setMarketMode] = useState<'all' | WasteListingMode>('all');
  const [marketSort, setMarketSort] = useState<'recent' | 'price_low' | 'price_high'>('recent');

  // Modals
  const [showForm, setShowForm] = useState(false);
  const [editingListing, setEditingListing] = useState<WasteListingRecord | null>(null);
  const [formDefaultMode, setFormDefaultMode] = useState<WasteListingMode>('sale');
  const [formPrefill, setFormPrefill] = useState<{ wasteType: string; category: WasteCategory; notes: string } | null>(null);
  const [selectedListing, setSelectedListing] = useState<WasteListingRecord | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<WasteOrderRecord | null>(null);

  // Activity Log Form
  const [actWaste, setActWaste] = useState(WASTE_MATERIAL_OPTIONS[0].label[lang]);
  const [actCat, setActCat] = useState<WasteCategory>('crop_residue');
  const [actKind, setActKind] = useState<WasteActivityKind>('composted');
  const [actQty, setActQty] = useState('100');
  const [actUnit, setActUnit] = useState<WasteUnit>('kg');
  const [actMoisture, setActMoisture] = useState<WasteMoisture>('dry');
  const [actStorage, setActStorage] = useState('');
  const [actLocation, setActLocation] = useState('');
  const [actSavings, setActSavings] = useState('0');
  const [actIncome, setActIncome] = useState('0');
  const [actDate, setActDate] = useState(new Date().toISOString().slice(0, 10));
  const [actNotes, setActNotes] = useState('');
  const [actSaving, setActSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pubListings, pubBuyers] = await Promise.all([
        listActiveWasteListings(80).catch(() => []),
        listWasteBuyers(80).catch(() => []),
      ]);
      setActiveListings(pubListings);
      setBuyers(pubBuyers);

      if (user?.uid) {
        const [mine, bOrders, sOrders, acts, saves] = await Promise.all([
          listMyWasteListings(user.uid).catch(() => []),
          listWasteOrdersByRole('buyer', user.uid).catch(() => []),
          listWasteOrdersByRole('seller', user.uid).catch(() => []),
          listMyWasteActivities(user.uid).catch(() => []),
          listSavedWasteIdeas(user.uid).catch(() => []),
        ]);
        setMyListings(mine);
        setBuyerOrders(bOrders);
        setSellerOrders(sOrders);
        setActivities(acts);
        setSavedIdeas(saves);
      } else {
        setMyListings([]);
        setBuyerOrders([]);
        setSellerOrders([]);
        setActivities([]);
        setSavedIdeas([]);
      }
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-only KPIs strictly computed from farmer's recorded activities and completed sales
  const stats = useMemo(() => {
    let recordedKg = 0;
    let reusedKg = 0;
    let soldKg = 0;
    let estSavings = 0;
    let estIncome = 0;

    for (const a of activities) {
      const kg = Number(a.quantityKgEstimate) || 0;
      recordedKg += kg;
      if (['composted', 'reused', 'recycled', 'biogas_fed'].includes(a.activityKind)) {
        reusedKg += kg;
      }
      if (['sold', 'biomass_supplied'].includes(a.activityKind)) {
        soldKg += kg;
      }
      estSavings += Number(a.estimatedSavingsINR) || 0;
      estIncome += Number(a.estimatedIncomeINR) || 0;
    }

    for (const o of sellerOrders) {
      if (o.status === 'completed' && o.listingMode === 'sale') {
        estIncome += Number(o.subtotalINR) || 0;
      }
    }

    return {
      recordedKg: Math.round(recordedKg),
      reusedKg: Math.round(reusedKg),
      soldKg: Math.round(soldKg),
      estSavings: Math.round(estSavings),
      estIncome: Math.round(estIncome),
      activityCount: activities.length,
    };
  }, [activities, sellerOrders]);

  const filteredMarketplace = useMemo(() => {
    const q = marketSearch.trim().toLowerCase();
    const list = activeListings.filter((l) => {
      if (marketCat !== 'all' && l.category !== marketCat) return false;
      if (marketMode !== 'all' && l.listingMode !== marketMode) return false;
      if (q) {
        const hay = `${l.title} ${l.wasteType} ${l.generalLocation} ${l.district} ${l.village || ''} ${l.city || ''} ${l.pinCode || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (marketSort === 'price_low') {
      return [...list].sort((a, b) => a.pricePerUnitINR - b.pricePerUnitINR);
    }
    if (marketSort === 'price_high') {
      return [...list].sort((a, b) => b.pricePerUnitINR - a.pricePerUnitINR);
    }
    return list;
  }, [activeListings, marketSearch, marketCat, marketMode, marketSort]);

  const handleRequireSignIn = async () => {
    if (!user) {
      setBannerMsg(
        lang === 'ta'
          ? 'பட்டியலிட மற்றும் பதிவுகளைச் சேமிக்க Google கணக்கில் உள்நுழையவும்.'
          : 'Sign in with your verified Google account to publish listings, send requests, or save activities.'
      );
      try {
        await signInWithGoogle();
      } catch {
        // User dismissed popup
      }
    } else if (!user.emailVerified) {
      setBannerMsg(
        lang === 'ta'
          ? 'இந்தச் செயலுக்கு மின்னஞ்சல் சரிபார்க்கப்பட்ட கணக்கு தேவை.'
          : 'A verified email account is required for marketplace writes and activity logs.'
      );
    }
  };

  const openNewListing = (mode: WasteListingMode = 'sale', prefill?: { wasteType: string; category: WasteCategory; notes: string }) => {
    if (!user || !isVerifiedUser) {
      handleRequireSignIn();
      return;
    }
    setEditingListing(null);
    setFormDefaultMode(mode);
    setFormPrefill(prefill || null);
    setShowForm(true);
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isVerifiedUser) {
      handleRequireSignIn();
      return;
    }
    const qty = Number(actQty);
    if (!actWaste.trim() || !Number.isFinite(qty) || qty <= 0) return;
    setActSaving(true);
    try {
      await addWasteActivity({
        ownerId: user.uid,
        wasteType: actWaste.trim(),
        category: actCat,
        activityKind: actKind,
        quantity: qty,
        unit: actUnit,
        moistureCondition: actMoisture,
        storageMethod: actStorage.trim() || undefined,
        location: actLocation.trim() || undefined,
        estimatedSavingsINR: Math.max(0, Number(actSavings) || 0),
        estimatedIncomeINR: Math.max(0, Number(actIncome) || 0),
        date: actDate,
        notes: actNotes.trim() || undefined,
      });
      setActNotes('');
      setActSavings('0');
      setActIncome('0');
      setBannerMsg(lang === 'ta' ? 'செயல்பாடு பதிவு செய்யப்பட்டது.' : 'Waste activity logged.');
      await loadData();
    } finally {
      setActSaving(false);
    }
  };

  const tabs: Array<{ id: WasteTab; label: string; Icon: typeof Recycle }> = [
    { id: 'overview', label: lang === 'ta' ? 'முகப்பு' : 'Overview', Icon: LayoutDashboard },
    { id: 'analyzer', label: lang === 'ta' ? 'AI பகுப்பாய்வு' : 'AI Analyzer', Icon: Sparkles },
    { id: 'ideas', label: lang === 'ta' ? 'யோசனை & தொழில்' : 'Ideas & Business', Icon: Lightbulb },
    { id: 'marketplace', label: lang === 'ta' ? 'கழிவு சந்தை' : 'Marketplace', Icon: Store },
    { id: 'guides', label: lang === 'ta' ? 'உரம் & பயோகாஸ்' : 'Compost & Guides', Icon: Leaf },
    { id: 'calculator', label: lang === 'ta' ? 'வருமானக் கணிப்பான்' : 'Calculator', Icon: Calculator },
    { id: 'buyers', label: lang === 'ta' ? 'வாங்குபவர் & சமூகம்' : 'Buyers & Community', Icon: Building2 },
    { id: 'activities', label: lang === 'ta' ? 'எனது செயல்பாடுகள்' : 'My Activities', Icon: Package },
  ];

  const kpis = [
    { label: lang === 'ta' ? 'பதிவு செய்த கழிவு (மதிப்பீடு)' : 'Waste recorded (est.)', val: `${stats.recordedKg.toLocaleString('en-IN')} kg` },
    { label: lang === 'ta' ? 'மறுபயன்பாடு / உரம்' : 'Waste reused', val: `${stats.reusedKg.toLocaleString('en-IN')} kg` },
    { label: lang === 'ta' ? 'விற்கப்பட்ட கழிவு' : 'Waste sold', val: `${stats.soldKg.toLocaleString('en-IN')} kg` },
    { label: lang === 'ta' ? 'மதிப்பிட்ட சேமிப்பு' : 'Est. savings', val: `₹${stats.estSavings.toLocaleString('en-IN')}` },
    { label: lang === 'ta' ? 'மதிப்பிட்ட வருமானம்' : 'Est. income', val: `₹${stats.estIncome.toLocaleString('en-IN')}` },
    { label: lang === 'ta' ? 'செயல்பாடுகள்' : 'Activities', val: String(stats.activityCount) },
  ];

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl soft-card">
        <div className="relative h-52 sm:h-56 w-full bg-forest-950">
          <img
            src={APP_ASSETS.cropPaddy}
            alt="Waste to Wealth"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/92 via-forest-950/55 to-forest-950/20" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-gold-300 tracking-wide">
                {lang === 'ta'
                  ? 'விவசாயக் கழிவுகளை வீணாக்காதீர் – வளமாக மாற்றுங்கள்!'
                  : "Don't Waste It. Convert It Into Wealth."}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {lang === 'ta'
                  ? 'விவசாயக் கழிவிலிருந்து வருமானம்'
                  : 'Waste to Wealth'}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-white/85 leading-relaxed">
                {lang === 'ta'
                  ? 'பயிர் எச்சங்கள், சாணம் மற்றும் பண்ணைக் கழிவுகளை இயற்கை உரம், பயோகாஸ் மற்றும் கூடுதல் வருமான வாய்ப்புகளாக மாற்றுங்கள்.'
                  : 'Turn crop residues, livestock manure, and unused farm materials into compost, reusable resources, and extra income.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openNewListing('sale')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-gold-500 px-4 text-xs font-bold text-forest-950 hover:bg-gold-300 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{lang === 'ta' ? 'கழிவை விற்க' : 'Sell Waste'}</span>
              </button>
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                aria-label="Refresh"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Real-Only KPI Strip */}
        <div className="grid grid-cols-2 gap-3 bg-white p-4 sm:grid-cols-3 lg:grid-cols-6">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-2xl bg-mint-50/75 px-3 py-2.5">
              <p className="text-[11px] text-forest-900/65 leading-snug">{k.label}</p>
              <p className="mt-0.5 text-base font-bold text-forest-950 tabular-nums">{k.val}</p>
            </div>
          ))}
        </div>
      </section>

      {bannerMsg && (
        <div className="rounded-2xl bg-mint-50 border border-forest-900/12 px-4 py-2.5 text-xs text-forest-950 flex items-center justify-between gap-2">
          <span>{bannerMsg}</span>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="text-xs font-bold text-forest-900 hover:underline cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition cursor-pointer ${
              tab === id
                ? 'bg-forest-900 text-white shadow-xs'
                : 'bg-white text-forest-950 border border-forest-900/10 hover:bg-mint-50'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="space-y-5">
          {!user && (
            <div className="soft-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3 bg-cream-50/90">
              <div>
                <p className="text-sm font-bold text-forest-950">
                  {lang === 'ta' ? 'உங்கள் பண்ணைக் கழிவுகளைப் பதிவு செய்ய உள்நுழையவும்' : 'Sign in to track your real waste records'}
                </p>
                <p className="text-xs text-forest-900/70">
                  {lang === 'ta'
                    ? 'AI பகுப்பாய்வாளர், வழிகாட்டிகள் மற்றும் வருமானக் கணிப்பான் அனைத்தும் உள்நுழையாமலேயே பயன்படுத்தலாம்.'
                    : 'AI Analyzer, Idea Library, Composting Guides, and Calculator are open to everyone right away.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRequireSignIn}
                className="min-h-[40px] rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                {lang === 'ta' ? 'Google உள்நுழைவு' : 'Sign in with Google'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { id: 'analyzer' as WasteTab, title: lang === 'ta' ? 'AI கழிவுப் பகுப்பாய்வு' : 'AI Waste Analyzer', desc: lang === 'ta' ? 'புகைப்படம் அல்லது விளக்கம் மூலம் 3–5 மறுபயன்பாட்டு வழிகள்.' : 'Upload a photo or description for 3–5 reuse ideas.', Icon: Sparkles },
              { id: 'ideas' as WasteTab, title: lang === 'ta' ? '15 தொழில் யோசனைகள் & AI Finder' : 'Ideas & Business Finder', desc: lang === 'ta' ? 'கழிவு → தயாரிப்பு வழிகாட்டி & குறைந்த முதலீட்டு AI வாய்ப்புகள்.' : 'Waste-to-product maps, 15 business ideas & AI matcher.', Icon: Lightbulb },
              { id: 'marketplace' as WasteTab, title: lang === 'ta' ? 'கழிவு விற்பனை / கொள்முதல் சந்தை' : 'Waste Marketplace', desc: lang === 'ta' ? 'விவசாயக் கழிவுகளை விற்க, வாங்க அல்லது இலவசமாகப் பகிர.' : 'Sell, buy, compare rates, or share unused farm residues.', Icon: Store },
              { id: 'guides' as WasteTab, title: lang === 'ta' ? 'இயற்கை உரம் & பயோகாஸ் வழிகாட்டி' : 'Composting & Biogas Guides', desc: lang === 'ta' ? 'மண்புழு உரம், FYM, பயோகாஸ் & வாடகைக் கருவி இணைப்பு.' : 'Composting steps, biogas overview & rental equipment link.', Icon: Leaf },
              { id: 'calculator' as WasteTab, title: lang === 'ta' ? 'வருமானக் கணிப்பான்' : 'Income Calculator', desc: lang === 'ta' ? 'செலவு, வருவாய் மற்றும் சமநிலை விலையைக் கணக்கிடுங்கள்.' : 'Editable cost, revenue, net result & break-even calculator.', Icon: Calculator },
              { id: 'buyers' as WasteTab, title: lang === 'ta' ? 'உள்ளூர் வாங்குபவர் & சமூகம்' : 'Buyers & Community Share', desc: lang === 'ta' ? 'சரிபார்க்கப்பட்ட ஆலைகள், சமூகப் பதிவுகள் & குழு சேகரிப்பு.' : 'Verified vs unverified local buyers & group collection.', Icon: Building2 },
            ].map(({ id, title, desc, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className="soft-card-sm rounded-2xl p-4 text-left flex items-start gap-3.5 hover:bg-mint-50 transition cursor-pointer"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-forest-900">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-forest-950">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-forest-900/70">{desc}</p>
                </div>
              </button>
            ))}
          </div>

          <p className="text-[11px] text-forest-900/60 px-1">
            {lang === 'ta'
              ? 'மேலுள்ள புள்ளிவிவரங்கள் நீங்கள் உண்மையில் பதிவு செய்த செயல்பாடுகள் மற்றும் முடிவடைந்த விற்பனைகளிலிருந்து மட்டுமே கணக்கிடப்படுகின்றன.'
              : 'Dashboard metrics above reflect only your real recorded activities and completed sales — no placeholder figures are added. Bag estimates use ~25 kg/bag.'}
          </p>
        </div>
      )}

      {/* AI Analyzer */}
      {tab === 'analyzer' && (
        <WasteAnalyzerPanel
          lang={lang}
          userId={user?.uid}
          isVerifiedUser={isVerifiedUser}
          onRequireSignIn={handleRequireSignIn}
          onActivityLogged={loadData}
          onUseForListing={(prefill) => openNewListing('sale', prefill)}
        />
      )}

      {/* Ideas & Business */}
      {tab === 'ideas' && (
        <WasteIdeaGeneratorPanel
          lang={lang}
          userId={user?.uid}
          isVerifiedUser={isVerifiedUser}
          savedIdeas={savedIdeas}
          onRequireSignIn={handleRequireSignIn}
          onSavedIdeasChange={loadData}
        />
      )}

      {/* Marketplace */}
      {tab === 'marketplace' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="h-4 w-4 text-forest-900/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={marketSearch}
                  onChange={(e) => setMarketSearch(e.target.value)}
                  placeholder={lang === 'ta' ? 'கழிவு, இடம், மாவட்டம், PIN...' : 'Search material, village, district, PIN...'}
                  className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white pl-10 pr-3 text-xs outline-none focus:border-leaf-600"
                />
              </div>
              <select
                value={marketCat}
                onChange={(e) => setMarketCat(e.target.value as 'all' | WasteCategory)}
                className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-2.5 text-xs outline-none"
              >
                <option value="all">{lang === 'ta' ? 'அனைத்து பிரிவு' : 'All categories'}</option>
                {WASTE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label[lang]}</option>
                ))}
              </select>
              <select
                value={marketMode}
                onChange={(e) => setMarketMode(e.target.value as 'all' | WasteListingMode)}
                className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-2.5 text-xs outline-none"
              >
                <option value="all">{lang === 'ta' ? 'விற்பனை & இலவசம்' : 'Sale & free'}</option>
                <option value="sale">{lang === 'ta' ? 'விற்பனைக்கு' : 'For sale'}</option>
                <option value="share">{lang === 'ta' ? 'இலவசப் பகிர்வு' : 'Free share'}</option>
              </select>
              <select
                value={marketSort}
                onChange={(e) => setMarketSort(e.target.value as 'recent' | 'price_low' | 'price_high')}
                className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-2.5 text-xs outline-none"
              >
                <option value="recent">{lang === 'ta' ? 'புதியவை முதலில்' : 'Newest first'}</option>
                <option value="price_low">{lang === 'ta' ? 'குறைந்த விலை' : 'Lowest price'}</option>
                <option value="price_high">{lang === 'ta' ? 'அதிக விலை' : 'Highest price'}</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => openNewListing('sale')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white hover:bg-forest-800 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{lang === 'ta' ? 'புதிய பட்டியல்' : 'Post Listing'}</span>
            </button>
          </div>

          {loading ? (
            <div className="soft-card rounded-3xl p-8 text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-forest-900/50" />
            </div>
          ) : filteredMarketplace.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center space-y-2">
              <Recycle className="h-8 w-8 mx-auto text-forest-900/35" />
              <p className="text-sm font-bold text-forest-950">
                {lang === 'ta' ? 'தற்போது பொருத்தமான பட்டியல்கள் இல்லை' : 'No matching waste listings yet'}
              </p>
              <p className="text-xs text-forest-900/65">
                {lang === 'ta'
                  ? 'உங்கள் பயிர் எச்சங்கள் அல்லது இயற்கைக் கழிவுகளைப் பட்டியலிட்டு முதல் விற்பனையாளராக இணையுங்கள்.'
                  : 'List your own crop residues, manure, or reusable farm materials to get started.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMarketplace.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedListing(l)}
                  className="soft-card rounded-3xl overflow-hidden text-left flex flex-col hover:shadow-[0_10px_28px_-8px_rgba(20,83,45,0.16)] transition cursor-pointer"
                >
                  {l.thumbnailUrl ? (
                    <img src={l.thumbnailUrl} alt={l.title} className="h-40 w-full object-cover bg-mint-50" />
                  ) : (
                    <div className="flex h-36 w-full items-center justify-center bg-mint-50 text-forest-900/35">
                      <Package className="h-9 w-9" />
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-leaf-700">
                        {getWasteCategoryLabel(l.category, lang)} ·{' '}
                        {l.listingMode === 'share'
                          ? lang === 'ta' ? 'இலவசம்' : 'Free share'
                          : lang === 'ta' ? 'விற்பனை' : 'For sale'}
                      </p>
                      <h3 className="mt-0.5 text-sm font-bold text-forest-950 line-clamp-1">{l.title}</h3>
                      <p className="mt-0.5 text-xs text-forest-900/70 line-clamp-1">{l.wasteType}</p>
                    </div>
                    <div className="space-y-1 pt-2 border-t border-forest-900/8">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-forest-950 tabular-nums">
                          {l.listingMode === 'share'
                            ? lang === 'ta' ? 'இலவசம்' : 'Free'
                            : `₹${l.pricePerUnitINR.toLocaleString('en-IN')}/${WASTE_UNIT_LABELS[l.unit][lang]}`}
                        </span>
                        <span className="text-forest-900/65 tabular-nums">
                          {l.availableQty} {WASTE_UNIT_LABELS[l.unit][lang]}
                        </span>
                      </div>
                      <p className="text-[11px] text-forest-900/60 flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span>{l.generalLocation}, {l.district}</span>
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Guides */}
      {tab === 'guides' && <WasteGuidesPanel lang={lang} onOpenEquipment={onOpenEquipment} />}

      {/* Calculator */}
      {tab === 'calculator' && <WasteIncomeCalculator lang={lang} />}

      {/* Buyers & Community */}
      {tab === 'buyers' && (
        <WasteBuyersAndCommunityPanel
          lang={lang}
          buyers={buyers}
          activeListings={activeListings}
          userId={user?.uid}
          isVerifiedUser={isVerifiedUser}
          onRequireSignIn={handleRequireSignIn}
          onBuyersChanged={loadData}
          onOpenListing={(l) => setSelectedListing(l)}
          onOpenShareForm={() => openNewListing('share')}
        />
      )}

      {/* My Waste Activities, Listings & Orders */}
      {tab === 'activities' && (
        <div className="space-y-6">
          {!user ? (
            <div className="soft-card rounded-3xl p-8 text-center space-y-3">
              <p className="text-sm font-bold text-forest-950">
                {lang === 'ta' ? 'உங்கள் செயல்பாடுகளைப் பார்க்க உள்நுழையவும்' : 'Sign in to manage your waste records, listings, and orders'}
              </p>
              <button
                type="button"
                onClick={handleRequireSignIn}
                className="min-h-[42px] rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white cursor-pointer"
              >
                {lang === 'ta' ? 'Google உள்நுழைவு' : 'Sign in with Google'}
              </button>
            </div>
          ) : (
            <>
              {/* Sustainability Tracker Form */}
              <form onSubmit={handleAddActivity} className="soft-card rounded-3xl p-5 space-y-3">
                <h2 className="text-base font-bold text-forest-950">
                  {lang === 'ta' ? 'புதிய கழிவுச் செயல்பாட்டைப் பதிவு செய்' : 'Record Waste Activity'}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="text"
                    required
                    value={actWaste}
                    onChange={(e) => setActWaste(e.target.value)}
                    list="act-waste-list"
                    placeholder={lang === 'ta' ? 'கழிவு வகை' : 'Waste material'}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs outline-none"
                  />
                  <datalist id="act-waste-list">
                    {WASTE_MATERIAL_OPTIONS.map((m) => (
                      <option key={m.key} value={m.label[lang]} />
                    ))}
                  </datalist>
                  <select
                    value={actCat}
                    onChange={(e) => setActCat(e.target.value as WasteCategory)}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs outline-none"
                  >
                    {WASTE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label[lang]}</option>
                    ))}
                  </select>
                  <select
                    value={actKind}
                    onChange={(e) => setActKind(e.target.value as WasteActivityKind)}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs outline-none"
                  >
                    {(Object.keys(WASTE_ACTIVITY_LABELS) as WasteActivityKind[]).map((k) => (
                      <option key={k} value={k}>{WASTE_ACTIVITY_LABELS[k][lang]}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={actDate}
                    onChange={(e) => setActDate(e.target.value)}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs outline-none"
                  />
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    required
                    value={actQty}
                    onChange={(e) => setActQty(e.target.value)}
                    placeholder={lang === 'ta' ? 'அளவு' : 'Quantity'}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs tabular-nums outline-none"
                  />
                  <select
                    value={actUnit}
                    onChange={(e) => setActUnit(e.target.value as WasteUnit)}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs outline-none"
                  >
                    {(['kg', 'tonne', 'bag'] as WasteUnit[]).map((u) => (
                      <option key={u} value={u}>{WASTE_UNIT_LABELS[u][lang]}</option>
                    ))}
                  </select>
                  <select
                    value={actMoisture}
                    onChange={(e) => setActMoisture(e.target.value as WasteMoisture)}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs outline-none"
                  >
                    {(['dry', 'semi_moist', 'wet', 'unknown'] as WasteMoisture[]).map((m) => (
                      <option key={m} value={m}>{WASTE_MOISTURE_LABELS[m][lang]}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={actLocation}
                    onChange={(e) => setActLocation(e.target.value)}
                    placeholder={lang === 'ta' ? 'இடம் / வயல்' : 'Location / field'}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={actStorage}
                    onChange={(e) => setActStorage(e.target.value)}
                    placeholder={lang === 'ta' ? 'சேமிப்பு முறை' : 'Storage method'}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={actSavings}
                    onChange={(e) => setActSavings(e.target.value)}
                    placeholder={lang === 'ta' ? 'மதிப்பிட்ட சேமிப்பு (₹)' : 'Est. savings (₹)'}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs tabular-nums outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={actIncome}
                    onChange={(e) => setActIncome(e.target.value)}
                    placeholder={lang === 'ta' ? 'மதிப்பிட்ட வருமானம் (₹)' : 'Est. income (₹)'}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs tabular-nums outline-none"
                  />
                  <input
                    type="text"
                    value={actNotes}
                    onChange={(e) => setActNotes(e.target.value)}
                    placeholder={lang === 'ta' ? 'குறிப்புகள்...' : 'Notes...'}
                    className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={actSaving}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white cursor-pointer"
                >
                  {actSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  <span>{lang === 'ta' ? 'பதிவு சேமி' : 'Log Activity'}</span>
                </button>
              </form>

              {/* Activities History */}
              <section className="space-y-2.5">
                <h3 className="text-sm font-bold text-forest-950">
                  {lang === 'ta' ? 'எனது கழிவுப் பதிவுகள்' : 'My Waste Activity Log'} ({activities.length})
                </h3>
                {activities.length === 0 ? (
                  <p className="text-xs text-forest-900/60">
                    {lang === 'ta' ? 'இன்னும் பதிவுகள் இல்லை.' : 'No activities logged yet.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {activities.map((a) => (
                      <div key={a.id} className="soft-card-sm rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-bold text-forest-950">
                            {a.wasteType} · {WASTE_ACTIVITY_LABELS[a.activityKind][lang]}
                          </p>
                          <p className="text-forest-900/65 tabular-nums">
                            {a.quantity} {WASTE_UNIT_LABELS[a.unit][lang]} · {a.date}
                            {a.estimatedSavingsINR > 0 ? ` · Saved ₹${a.estimatedSavingsINR}` : ''}
                            {a.estimatedIncomeINR > 0 ? ` · Income ₹${a.estimatedIncomeINR}` : ''}
                          </p>
                          {a.notes && <p className="text-[11px] text-forest-900/60 mt-0.5">{a.notes}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteWasteActivity(a.id);
                            loadData();
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* My Listings */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-forest-950">
                    {lang === 'ta' ? 'எனது கழிவுப் பட்டியல்கள்' : 'My Waste Listings'} ({myListings.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => openNewListing('sale')}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-leaf-600 px-3 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{lang === 'ta' ? 'சேர்' : 'Add'}</span>
                  </button>
                </div>
                {myListings.length === 0 ? (
                  <p className="text-xs text-forest-900/60">
                    {lang === 'ta' ? 'நீங்கள் இன்னும் எந்தப் பட்டியலையும் உருவாக்கவில்லை.' : 'You have not posted any waste listings yet.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {myListings.map((l) => (
                      <div key={l.id} className="soft-card-sm rounded-2xl p-4 flex items-start justify-between gap-2">
                        <div className="text-xs space-y-0.5">
                          <p className="font-bold text-forest-950">{l.title}</p>
                          <p className="text-forest-900/65 tabular-nums">
                            {l.availableQty} {WASTE_UNIT_LABELS[l.unit][lang]} ·{' '}
                            {l.listingMode === 'share' ? 'Free' : `₹${l.pricePerUnitINR}/${WASTE_UNIT_LABELS[l.unit][lang]}`} ·{' '}
                            {l.isActive ? (lang === 'ta' ? 'செயலில்' : 'Active') : (lang === 'ta' ? 'நிறுத்தம்' : 'Paused')}
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingListing(l);
                              setFormPrefill(null);
                              setShowForm(true);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-50 text-forest-900 cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await toggleWasteListingActive(l.id, !l.isActive);
                              loadData();
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-50 text-forest-900 cursor-pointer"
                            title={l.isActive ? 'Pause' : 'Activate'}
                          >
                            {l.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteWasteListing(l.id);
                              loadData();
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-700 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* My Orders & Sales */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <section className="space-y-2.5">
                  <h3 className="text-sm font-bold text-forest-950">
                    {lang === 'ta' ? 'எனது விற்பனைக் கோரிக்கைகள்' : 'Incoming Sales Requests'} ({sellerOrders.length})
                  </h3>
                  {sellerOrders.length === 0 ? (
                    <p className="text-xs text-forest-900/60">{lang === 'ta' ? 'கோரிக்கைகள் இல்லை.' : 'No incoming requests yet.'}</p>
                  ) : (
                    sellerOrders.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="w-full soft-card-sm rounded-2xl p-3.5 text-left flex items-center justify-between gap-2 hover:bg-mint-50 cursor-pointer"
                      >
                        <div className="text-xs">
                          <p className="font-bold text-forest-950">{o.listingTitle}</p>
                          <p className="text-forest-900/65 tabular-nums">
                            {o.buyerName} · {o.quantity} {WASTE_UNIT_LABELS[o.unit][lang]} · ₹{o.totalEstimateINR.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-leaf-700 shrink-0">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {getWasteOrderStatusLabel(o.status, lang)}
                        </span>
                      </button>
                    ))
                  )}
                </section>

                <section className="space-y-2.5">
                  <h3 className="text-sm font-bold text-forest-950">
                    {lang === 'ta' ? 'எனது கொள்முதல் / சேகரிப்பு கோரிக்கைகள்' : 'My Purchase / Collection Requests'} ({buyerOrders.length})
                  </h3>
                  {buyerOrders.length === 0 ? (
                    <p className="text-xs text-forest-900/60">{lang === 'ta' ? 'கோரிக்கைகள் இல்லை.' : 'No outgoing requests yet.'}</p>
                  ) : (
                    buyerOrders.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="w-full soft-card-sm rounded-2xl p-3.5 text-left flex items-center justify-between gap-2 hover:bg-mint-50 cursor-pointer"
                      >
                        <div className="text-xs">
                          <p className="font-bold text-forest-950">{o.listingTitle}</p>
                          <p className="text-forest-900/65 tabular-nums">
                            {o.sellerName} · {o.quantity} {WASTE_UNIT_LABELS[o.unit][lang]} · ₹{o.totalEstimateINR.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-leaf-700 shrink-0">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {getWasteOrderStatusLabel(o.status, lang)}
                        </span>
                      </button>
                    ))
                  )}
                </section>
              </div>
            </>
          )}
        </div>
      )}

      {/* Modals */}
      {showForm && user && (
        <WasteFormModal
          lang={lang}
          ownerId={user.uid}
          ownerName={user.displayName || user.email?.split('@')[0] || 'Farmer'}
          sellerEmailVerified={Boolean(user.emailVerified)}
          editing={editingListing}
          prefill={formPrefill}
          defaultMode={formDefaultMode}
          onClose={() => {
            setShowForm(false);
            setEditingListing(null);
            setFormPrefill(null);
          }}
          onSaved={loadData}
        />
      )}

      {selectedListing && (
        <WasteDetailModal
          lang={lang}
          listing={selectedListing}
          currentUserId={user?.uid}
          currentUserName={user?.displayName || user?.email?.split('@')[0] || 'Farmer'}
          isVerifiedUser={isVerifiedUser}
          onRequireSignIn={handleRequireSignIn}
          onClose={() => setSelectedListing(null)}
          onOrderCreated={() => {
            setBannerMsg(
              lang === 'ta'
                ? 'கோரிக்கை அனுப்பப்பட்டது! "எனது செயல்பாடுகள்" பிரிவில் உரையாடலாம்.'
                : 'Request sent! Track status and chat privately under My Activities.'
            );
            loadData();
          }}
        />
      )}

      {selectedOrder && user && (
        <WasteOrderThreadModal
          lang={lang}
          order={selectedOrder}
          currentUserId={user.uid}
          currentUserName={user.displayName || user.email?.split('@')[0] || 'Farmer'}
          onClose={() => setSelectedOrder(null)}
          onOrderUpdated={loadData}
        />
      )}
    </div>
  );
}
