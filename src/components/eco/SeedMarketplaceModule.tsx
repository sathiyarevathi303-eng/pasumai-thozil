import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  MessageSquare,
  Mic,
  MicOff,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Store,
  Trash2,
  TrendingUp,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import {
  Language,
  SeedCategory,
  SeedListingRecord,
  SeedOrderRecord,
  SeedOrderStatus,
  SeedPriceLogRecord,
  SeedType,
} from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { createOwned } from '../../lib/ecoService';
import {
  buyerCancelPendingOrder,
  buyerConfirmReceipt,
  buyerRequestCancellation,
  deleteSeedListing,
  getOrderStatusLabel,
  getPaymentMethodLabel,
  getSeedTypeLabel,
  getSeedUnitLabel,
  isExpired,
  isExpiringSoon,
  listActiveSeeds,
  listBuyerSeedOrders,
  listMySeeds,
  listSavedSeeds,
  listSeedPriceLogs,
  listSellerSeedOrders,
  ORDER_STATUS_FLOW,
  SEED_CATEGORIES,
  SEED_CATEGORY_MAP,
  SEED_TYPES,
  sellerTransitionOrder,
  toggleSavedSeed,
  updateSeedListing,
} from '../../lib/seedService';
import { SeedFormModal } from './seeds/SeedFormModal';
import { SeedDetailModal } from './seeds/SeedDetailModal';
import { SeedOrderThreadModal } from './seeds/SeedOrderThreadModal';
import { SeedPriceInsightsPanel } from './seeds/SeedPriceInsightsPanel';
import { AiSeedAdvisorPanel } from './seeds/AiSeedAdvisorPanel';

interface Props {
  lang: Language;
}

type SeedTab = 'buy' | 'my_listings' | 'orders' | 'sales' | 'saved' | 'insights' | 'ai';
type SortMode = 'newest' | 'price_asc' | 'price_desc' | 'location';

const STATUS_BADGE: Record<SeedOrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-900 border-amber-200',
  accepted: 'bg-sky-50 text-sky-900 border-sky-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
  processing: 'bg-indigo-50 text-indigo-900 border-indigo-200',
  ready_for_pickup: 'bg-teal-50 text-teal-900 border-teal-200',
  shipped: 'bg-blue-50 text-blue-900 border-blue-200',
  delivered: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  completed: 'bg-forest-900 text-white border-forest-900',
  cancelled: 'bg-slate-100 text-slate-700 border-slate-200',
};

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function SeedMarketplaceModule({ lang }: Props) {
  const isTa = lang === 'ta';
  const { user, profile, signInWithGoogle } = useAuth();

  const [tab, setTab] = useState<SeedTab>('buy');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [activeSeeds, setActiveSeeds] = useState<SeedListingRecord[]>([]);
  const [mySeeds, setMySeeds] = useState<SeedListingRecord[]>([]);
  const [buyerOrders, setBuyerOrders] = useState<SeedOrderRecord[]>([]);
  const [sellerOrders, setSellerOrders] = useState<SeedOrderRecord[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [priceLogs, setPriceLogs] = useState<SeedPriceLogRecord[]>([]);

  // Search & Filters
  const [searchText, setSearchText] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<SeedCategory | 'all'>('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [seedTypeFilter, setSeedTypeFilter] = useState<SeedType | 'all'>('all');
  const [organicFilter, setOrganicFilter] = useState<'all' | 'organic' | 'conventional'>('all');
  const [certFilter, setCertFilter] = useState<'all' | 'claimed' | 'verified'>('all');
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minQtyFilter, setMinQtyFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('newest');
  const [listening, setListening] = useState(false);
  const speechRef = useRef<SpeechRecLike | null>(null);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<SeedListingRecord | null>(null);
  const [selectedListing, setSelectedListing] = useState<SeedListingRecord | null>(null);
  const [threadOrder, setThreadOrder] = useState<SeedOrderRecord | null>(null);
  const [stockEdit, setStockEdit] = useState<Record<string, string>>({});
  const [sellerNoteDraft, setSellerNoteDraft] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const displayName = profile?.displayName || user?.displayName || 'Farmer';
  const userLocationStr = [profile?.village, profile?.district].filter(Boolean).join(', ');

  const flash = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

  const refreshAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [market, mine, bought, sold, saved, logs] = await Promise.all([
        listActiveSeeds(80),
        listMySeeds(user.uid, 60),
        listBuyerSeedOrders(user.uid, 80),
        listSellerSeedOrders(user.uid, 80),
        listSavedSeeds(user.uid),
        listSeedPriceLogs(150),
      ]);
      setActiveSeeds(market);
      setMySeeds(mine);
      setBuyerOrders(bought);
      setSellerOrders(sold);
      setSavedIds(new Set(saved.map((s) => s.listingId)));
      setPriceLogs(logs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load seed marketplace data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    return () => {
      try {
        speechRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const toggleVoiceSearch = () => {
    if (listening && speechRef.current) {
      speechRef.current.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setError(
        isTa
          ? 'இந்த உலாவியில் குரல் தேடல் ஆதரவு இல்லை. தட்டச்சு செய்து தேடவும்.'
          : 'Voice search is not supported in this browser. Please type your search.'
      );
      return;
    }
    try {
      const rec = new SR();
      rec.lang = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
        if (spoken) setSearchText(spoken);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      speechRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const districts = useMemo(() => {
    const s = new Set<string>();
    activeSeeds.forEach((l) => {
      if (l.district?.trim()) s.add(l.district.trim());
    });
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [activeSeeds]);

  const filteredSeeds = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const minP = minPrice.trim() ? Number(minPrice) : null;
    const maxP = maxPrice.trim() ? Number(maxPrice) : null;
    const minQ = minQtyFilter.trim() ? Number(minQtyFilter) : null;

    const list = activeSeeds.filter((l) => {
      if (categoryFilter !== 'all' && l.category !== categoryFilter) return false;
      if (districtFilter !== 'all' && l.district !== districtFilter) return false;
      if (seedTypeFilter !== 'all' && l.seedType !== seedTypeFilter) return false;
      if (organicFilter === 'organic' && !l.isOrganic) return false;
      if (organicFilter === 'conventional' && l.isOrganic) return false;
      if (certFilter === 'claimed' && !l.certificationClaimed) return false;
      if (certFilter === 'verified' && !l.certificationVerified) return false;
      if (deliveryOnly && !l.deliveryAvailable) return false;
      if (minP !== null && Number.isFinite(minP) && l.pricePerUnitINR < minP) return false;
      if (maxP !== null && Number.isFinite(maxP) && l.pricePerUnitINR > maxP) return false;
      if (minQ !== null && Number.isFinite(minQ) && l.availableQty < minQ) return false;
      if (q) {
        const hay = [
          l.name,
          l.cropName,
          l.variety,
          l.category,
          l.generalLocation,
          l.village,
          l.city,
          l.district,
          l.state,
          l.pinCode,
          l.ownerName,
          SEED_CATEGORY_MAP[l.category]?.ta,
          SEED_CATEGORY_MAP[l.category]?.en,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.pricePerUnitINR - b.pricePerUnitINR);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.pricePerUnitINR - a.pricePerUnitINR);
    if (sortBy === 'location') return [...list].sort((a, b) => a.district.localeCompare(b.district));
    return list;
  }, [
    activeSeeds,
    searchText,
    categoryFilter,
    districtFilter,
    seedTypeFilter,
    organicFilter,
    certFilter,
    deliveryOnly,
    minPrice,
    maxPrice,
    minQtyFilter,
    sortBy,
  ]);

  const savedListings = useMemo(
    () => activeSeeds.filter((l) => savedIds.has(l.id)),
    [activeSeeds, savedIds]
  );

  const nearbySellers = useMemo(() => {
    const userDist = profile?.district?.trim().toLowerCase();
    const map = new Map<string, { ownerName: string; district: string; count: number; verified: boolean }>();
    for (const l of activeSeeds) {
      if (l.ownerId === user?.uid) continue;
      if (userDist && l.district.trim().toLowerCase() !== userDist) continue;
      const cur = map.get(l.ownerId) || {
        ownerName: l.ownerName,
        district: l.district,
        count: 0,
        verified: l.sellerVerified || l.sellerEmailVerified,
      };
      cur.count += 1;
      map.set(l.ownerId, cur);
    }
    return Array.from(map.values()).slice(0, 6);
  }, [activeSeeds, profile?.district, user?.uid]);

  // Seller Dashboard KPIs
  const pendingSalesCount = useMemo(
    () => sellerOrders.filter((o) => o.status === 'pending').length,
    [sellerOrders]
  );
  const cancelReqCount = useMemo(
    () => sellerOrders.filter((o) => o.cancellationRequested).length,
    [sellerOrders]
  );
  const acceptedSalesCount = useMemo(
    () => sellerOrders.filter((o) => ['accepted', 'processing', 'ready_for_pickup', 'shipped'].includes(o.status)).length,
    [sellerOrders]
  );
  const completedSales = useMemo(
    () => sellerOrders.filter((o) => o.status === 'completed'),
    [sellerOrders]
  );
  const totalSalesRevenue = useMemo(
    () => completedSales.reduce((s, o) => s + o.totalEstimateINR, 0),
    [completedSales]
  );
  const expiringMySeeds = useMemo(
    () => mySeeds.filter((l) => isExpired(l.expiryDate) || isExpiringSoon(l.expiryDate, 30)),
    [mySeeds]
  );
  const totalAvailableStock = useMemo(
    () => mySeeds.filter((l) => l.isActive).reduce((s, l) => s + l.availableQty, 0),
    [mySeeds]
  );

  const handleToggleSave = async (listingId: string) => {
    if (!user) return;
    const isCurrently = savedIds.has(listingId);
    try {
      const next = await toggleSavedSeed(user.uid, listingId, isCurrently);
      setSavedIds((prev) => {
        const copy = new Set(prev);
        if (next) copy.add(listingId);
        else copy.delete(listingId);
        return copy;
      });
      flash(next ? (isTa ? 'விதை சேமிக்கப்பட்டது' : 'Saved to wishlist') : (isTa ? 'சேமிப்பிலிருந்து நீக்கப்பட்டது' : 'Removed from saved'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update saved seeds.');
    }
  };

  const handleQuickStockUpdate = async (listing: SeedListingRecord) => {
    if (!user) return;
    const raw = stockEdit[listing.id];
    const nextQty = Number(raw);
    if (raw === undefined || !Number.isFinite(nextQty) || nextQty < 0) return;
    setBusyId(listing.id);
    try {
      await updateSeedListing(listing.id, user.uid, { availableQty: nextQty });
      setStockEdit((prev) => {
        const next = { ...prev };
        delete next[listing.id];
        return next;
      });
      flash(isTa ? 'இருப்பு அளவு புதுப்பிக்கப்பட்டது' : 'Stock updated successfully');
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update stock.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (listing: SeedListingRecord) => {
    if (!user) return;
    setBusyId(listing.id);
    try {
      await updateSeedListing(listing.id, user.uid, { isActive: !listing.isActive });
      flash(listing.isActive ? (isTa ? 'பட்டியல் நிறுத்தி வைக்கப்பட்டது' : 'Listing paused') : (isTa ? 'பட்டியல் மீண்டும் வெளியிடப்பட்டது' : 'Listing activated'));
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to change listing visibility.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteListing = async (listing: SeedListingRecord) => {
    setBusyId(listing.id);
    try {
      await deleteSeedListing(listing.id);
      flash(isTa ? 'பட்டியல் நீக்கப்பட்டது' : 'Seed listing removed');
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete listing.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSellerTransition = async (order: SeedOrderRecord, nextStatus: SeedOrderStatus) => {
    setBusyId(order.id);
    setError('');
    try {
      await sellerTransitionOrder(order, nextStatus, sellerNoteDraft[order.id]);
      flash(`${isTa ? 'ஆர்டர் நிலை' : 'Order updated'}: ${getOrderStatusLabel(nextStatus, lang)}`);
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update order status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveReminderToInbox = async (title: string, body: string) => {
    if (!user) return;
    try {
      await createOwned('notifications', 'ntf', user.uid, {
        title: title.slice(0, 140),
        body: body.slice(0, 500),
        category: 'market',
        read: false,
      });
      flash(isTa ? 'நினைவூட்டல் அறிவிப்புகளில் சேமிக்கப்பட்டது' : 'Reminder saved to your Notifications inbox');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reminder.');
    }
  };

  const navItems: Array<{ id: SeedTab | 'sell_new'; label: string; badge?: number; Icon: typeof Sprout }> = [
    { id: 'buy', label: isTa ? 'விதைகள் வாங்க' : 'Buy Seeds', Icon: ShoppingBag },
    { id: 'sell_new', label: isTa ? 'விதைகள் விற்க' : 'Sell Seeds', Icon: Plus },
    { id: 'my_listings', label: isTa ? 'எனது விதைகள்' : 'My Seed Listings', badge: expiringMySeeds.length || undefined, Icon: Store },
    { id: 'orders', label: isTa ? 'எனது ஆர்டர்கள்' : 'My Orders', badge: buyerOrders.filter((o) => ['accepted', 'ready_for_pickup', 'shipped', 'delivered'].includes(o.status)).length || undefined, Icon: Package },
    { id: 'sales', label: isTa ? 'எனது விற்பனை' : 'My Sales', badge: pendingSalesCount + cancelReqCount || undefined, Icon: CheckCircle2 },
    { id: 'saved', label: isTa ? 'சேமித்தவை' : 'Saved Seeds', badge: savedListings.length || undefined, Icon: Bookmark },
    { id: 'insights', label: isTa ? 'விதை விலை' : 'Price Insights', Icon: TrendingUp },
    { id: 'ai', label: isTa ? 'AI பரிந்துரை' : 'AI Advisor', Icon: Sparkles },
  ];

  const renderSeedCard = (l: SeedListingRecord) => {
    const isSaved = savedIds.has(l.id);
    const expired = isExpired(l.expiryDate);
    return (
      <article key={l.id} className="soft-card rounded-3xl overflow-hidden flex flex-col justify-between bg-white">
        <div>
          <div className="relative h-44 bg-mint-50 flex items-center justify-center overflow-hidden">
            {l.thumbnailUrl ? (
              <img src={l.thumbnailUrl} alt={l.name} className="h-full w-full object-cover" />
            ) : (
              <Sprout className="h-12 w-12 text-forest-900/30" />
            )}
            <button
              type="button"
              onClick={() => void handleToggleSave(l.id)}
              className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-xl shadow-xs cursor-pointer ${
                isSaved ? 'bg-forest-900 text-white' : 'bg-white/95 text-forest-900'
              }`}
              aria-label="Save seed"
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <div className="absolute left-2.5 bottom-2.5 flex flex-wrap gap-1">
              <span className="rounded-lg bg-white/95 px-2 py-0.5 text-[10px] font-bold text-forest-950 shadow-xs">
                {SEED_CATEGORY_MAP[l.category]?.[lang]}
              </span>
              {l.certificationVerified && (
                <span className="inline-flex items-center gap-0.5 rounded-lg bg-forest-900 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  <ShieldCheck className="h-3 w-3" /> Verified
                </span>
              )}
              {l.isOrganic && (
                <span className="rounded-lg bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  Organic
                </span>
              )}
            </div>
          </div>

          <div className="p-4 space-y-2">
            <div>
              <h3 className="text-sm font-bold text-forest-950 line-clamp-1">{l.name}</h3>
              <p className="text-[11px] text-forest-900/65">
                {l.cropName} · {isTa ? 'ரகம்' : 'Variety'}: <strong className="text-forest-900">{l.variety}</strong>
              </p>
            </div>

            <div className="flex items-end justify-between gap-2 pt-1">
              <div>
                <p className="text-lg font-bold text-forest-950 tabular-nums">
                  ₹{l.pricePerUnitINR}
                  <span className="text-[11px] font-semibold text-forest-900/60">
                    {' '}/ {getSeedUnitLabel(l.unit, lang)}
                  </span>
                </p>
              </div>
              <span
                className={`rounded-lg px-2 py-0.5 text-[10px] font-bold border ${
                  expired
                    ? 'bg-red-50 text-red-800 border-red-200'
                    : l.availableQty > 0
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {expired
                  ? isTa ? 'காலாவதி' : 'Expired'
                  : l.availableQty > 0
                  ? `${l.availableQty} ${getSeedUnitLabel(l.unit, lang)}`
                  : isTa ? 'இருப்பில்லை' : 'Out of Stock'}
              </span>
            </div>

            <div className="space-y-1 text-[11px] text-forest-900/70 pt-1 border-t border-forest-900/8">
              <p className="truncate font-semibold text-forest-900">{l.ownerName}</p>
              <p className="flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 shrink-0 text-leaf-700" />
                <span>{[l.generalLocation, l.district].filter(Boolean).join(', ')}</span>
              </p>
              {l.certificationClaimed && !l.certificationVerified && (
                <p className="text-[10px] text-amber-800">
                  {isTa ? 'சான்றிதழ் குறிப்பு (சரிபார்க்கப்படவில்லை)' : 'Cert claimed (pending verification)'}
                </p>
              )}
              {l.deliveryAvailable && (
                <p className="inline-flex items-center gap-1 text-[10px] font-medium text-forest-800">
                  <Truck className="h-3 w-3" /> {isTa ? `டெலிவரி (+₹${l.deliveryChargeINR})` : `Delivery (+₹${l.deliveryChargeINR})`}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="px-4 pb-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSelectedListing(l)}
            className="min-h-[38px] rounded-xl bg-mint-50 text-xs font-semibold text-forest-950 cursor-pointer hover:bg-mint-100"
          >
            {isTa ? 'விவரம்' : 'View Details'}
          </button>
          <button
            type="button"
            disabled={expired || l.availableQty <= 0 || l.ownerId === user?.uid}
            onClick={() => setSelectedListing(l)}
            className="min-h-[38px] rounded-xl bg-forest-900 text-xs font-bold text-white disabled:opacity-45 cursor-pointer hover:bg-forest-800"
          >
            {l.ownerId === user?.uid ? (isTa ? 'எனது விதை' : 'Your Listing') : isTa ? 'வாங்க' : 'Buy Now'}
          </button>
        </div>
      </article>
    );
  };

  if (!user) {
    return (
      <div className="soft-card rounded-3xl p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900 text-white">
          <Sprout className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-forest-950">
          {isTa ? 'ஸ்மார்ட் விதை வாங்குதல் & விற்பனை சந்தை' : 'Smart Seed Buying & Selling Marketplace'}
        </h2>
        <p className="mx-auto max-w-md text-xs leading-relaxed text-forest-900/75">
          {isTa
            ? 'விதைகளை வாங்க, உங்கள் விதைகளை விற்க, ஆர்டர்களைக் கண்காணிக்க மற்றும் AI விதை பரிந்துரை பெற Google கணக்கில் உள்நுழையவும்.'
            : 'Sign in with Google to buy seeds from fellow farmers, sell your own seeds, manage inventory atomically, and get AI seed recommendations.'}
        </p>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-900 px-6 text-xs font-bold text-white cursor-pointer"
        >
          <span>{isTa ? 'Google மூலம் உள்நுழைய' : 'Sign in with Google'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="soft-card rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-forest-950 via-forest-900 to-leaf-800 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-mint-200 tracking-wide uppercase">
              {isTa ? 'பசுமைத் தொழில் · விதை சந்தை' : 'Pasumai Thozhil · Seed Marketplace'}
            </p>
            <h1 className="text-2xl font-bold tracking-tight">
              {isTa ? 'விதைகள் வாங்குதல் & விற்பனை சந்தை' : 'Smart Seed Marketplace'}
            </h1>
            <p className="text-xs text-white/85 max-w-xl">
              {isTa
                ? 'விவசாயியிடமிருந்து விவசாயிக்கு நேரடி விதை வர்த்தகம், இருப்பு மேலாண்மை, விலை நுண்ணறிவு & AI ரகப் பரிந்துரை.'
                : 'Buy quality seeds from farmers or list your own seeds with stock protection, order tracking, price insights, and AI variety advice.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingListing(null);
                setFormOpen(true);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-forest-950 shadow-sm cursor-pointer hover:bg-mint-50"
            >
              <Plus className="h-4 w-4" />
              <span>{isTa ? 'புதிய விதைகளைச் சேர்க்க' : 'Sell Your Seeds'}</span>
            </button>
            <button
              type="button"
              onClick={() => void refreshAll()}
              disabled={loading}
              className="flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              aria-label="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Live Alerts Banner */}
      {(pendingSalesCount > 0 || cancelReqCount > 0 || expiringMySeeds.length > 0) && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start gap-2">
            <Bell className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
            <div className="space-y-0.5">
              {pendingSalesCount > 0 && (
                <p>
                  <strong>{pendingSalesCount}</strong> {isTa ? 'புதிய வாங்குபவர் ஆர்டர் கோரிக்கைகள் காத்திருக்கின்றன.' : 'pending buyer seed order request(s) waiting for your response.'}
                </p>
              )}
              {cancelReqCount > 0 && (
                <p>
                  <strong>{cancelReqCount}</strong> {isTa ? 'ரத்து கோரிக்கைகள் (இருப்பு திரும்பச் சேர்க்க பரிசீலிக்கவும்).' : 'cancellation request(s) needing seller review & stock restore.'}
                </p>
              )}
              {expiringMySeeds.length > 0 && (
                <p>
                  <strong>{expiringMySeeds.length}</strong> {isTa ? 'உங்கள் விதை பட்டியல்கள் விரைவில் காலாவதியாக உள்ளன / காலாவதியாகிவிட்டன.' : 'of your seed listing(s) are expiring within 30 days or already expired.'}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {pendingSalesCount + cancelReqCount > 0 && (
              <button
                type="button"
                onClick={() => setTab('sales')}
                className="rounded-xl bg-amber-700 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
              >
                {isTa ? 'ஆர்டர்களைப் பார்' : 'Review Sales'}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                void handleSaveReminderToInbox(
                  'Seed Marketplace Action Reminder',
                  `${pendingSalesCount} pending orders, ${cancelReqCount} cancellation requests, ${expiringMySeeds.length} expiring seed listings.`
                )
              }
              className="rounded-xl bg-white border border-amber-300 px-3 py-1.5 text-[11px] font-semibold text-amber-950 cursor-pointer"
            >
              {isTa ? 'நினைவூட்டல் சேமி' : 'Save to Inbox'}
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="rounded-2xl bg-forest-900 text-white px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-mint-200" />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-center justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Seed Marketplace Dedicated Navigation */}
      <nav className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {navItems.map(({ id, label, badge, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id === 'sell_new') {
                  setEditingListing(null);
                  setFormOpen(true);
                } else {
                  setTab(id);
                }
              }}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'bg-white text-forest-950 border border-forest-900/10 hover:bg-mint-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {badge ? (
                <span className={`ml-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white text-forest-900' : 'bg-amber-100 text-amber-900'}`}>
                  {badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: BUY SEEDS (MARKETPLACE LANDING) */}
      {tab === 'buy' && (
        <div className="space-y-5">
          {/* Smart Search Bar + Tamil Voice Search */}
          <div className="soft-card rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[210px]">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-forest-900/45" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={
                    isTa
                      ? 'விதை, பயிர், ரகம், ஊர், மாவட்டம் அல்லது பின் கோடு தேடு…'
                      : 'Search seed, crop, variety, village, district, or PIN code…'
                  }
                  className="min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white pl-10 pr-9 text-sm"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => setSearchText('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-forest-900/50 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={toggleVoiceSearch}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold cursor-pointer ${
                  listening
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-mint-50 text-forest-900 border border-forest-900/15'
                }`}
                title={isTa ? 'தமிழ் குரல் தேடல்' : 'Voice Search'}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span className="hidden sm:inline">{listening ? (isTa ? 'கேட்கிறது…' : 'Listening…') : isTa ? 'குரல்' : 'Voice'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white border border-forest-900/15 px-3.5 text-xs font-bold text-forest-950 cursor-pointer"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{isTa ? 'வடிகட்டி' : 'Filters'}</span>
              </button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="min-h-[44px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-semibold"
              >
                <option value="newest">{isTa ? 'புதியவை முதலில்' : 'Sort: Newest'}</option>
                <option value="price_asc">{isTa ? 'விலை: குறைவிலிருந்து' : 'Price: Low → High'}</option>
                <option value="price_desc">{isTa ? 'விலை: அதிகமிலிருந்து' : 'Price: High → Low'}</option>
                <option value="location">{isTa ? 'மாவட்டம் வாரியாக' : 'Sort: Location'}</option>
              </select>
            </div>

            {showFilters && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-forest-900/10">
                <select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-2.5 text-xs">
                  <option value="all">{isTa ? 'அனைத்து மாவட்டங்கள்' : 'All Districts'}</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <select value={seedTypeFilter} onChange={(e) => setSeedTypeFilter(e.target.value as SeedType | 'all')} className="min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-2.5 text-xs">
                  <option value="all">{isTa ? 'அனைத்து விதை வகை' : 'All Seed Types'}</option>
                  {SEED_TYPES.map((st) => (
                    <option key={st.id} value={st.id}>{st.label[lang]}</option>
                  ))}
                </select>
                <select value={organicFilter} onChange={(e) => setOrganicFilter(e.target.value as typeof organicFilter)} className="min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-2.5 text-xs">
                  <option value="all">{isTa ? 'இயற்கை & சாதாரண' : 'Organic & Conventional'}</option>
                  <option value="organic">{isTa ? 'இயற்கை மட்டும்' : 'Organic Claimed Only'}</option>
                  <option value="conventional">{isTa ? 'சாதாரண விதைகள்' : 'Conventional'}</option>
                </select>
                <select value={certFilter} onChange={(e) => setCertFilter(e.target.value as typeof certFilter)} className="min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-2.5 text-xs">
                  <option value="all">{isTa ? 'அனைத்து சான்றிதழ்' : 'Any Certification'}</option>
                  <option value="claimed">{isTa ? 'சான்றிதழ் குறிப்பு உள்ளவை' : 'Cert Claimed'}</option>
                  <option value="verified">{isTa ? 'சரிபார்க்கப்பட்டவை மட்டும்' : 'Admin-Verified Only'}</option>
                </select>
                <input type="number" min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder={isTa ? 'குறைந்த விலை ₹' : 'Min Price ₹'} className="min-h-[38px] rounded-xl border border-forest-900/15 px-3 text-xs" />
                <input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder={isTa ? 'அதிக விலை ₹' : 'Max Price ₹'} className="min-h-[38px] rounded-xl border border-forest-900/15 px-3 text-xs" />
                <input type="number" min="0" value={minQtyFilter} onChange={(e) => setMinQtyFilter(e.target.value)} placeholder={isTa ? 'குறைந்த இருப்பு' : 'Min Stock Qty'} className="min-h-[38px] rounded-xl border border-forest-900/15 px-3 text-xs" />
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 px-2 cursor-pointer">
                  <input type="checkbox" checked={deliveryOnly} onChange={(e) => setDeliveryOnly(e.target.checked)} className="h-4 w-4 accent-forest-900" />
                  <span>{isTa ? 'டெலிவரி மட்டும்' : 'Delivery Available'}</span>
                </label>
              </div>
            )}

            {/* Popular Seed Categories */}
            <div className="flex gap-2 overflow-x-auto pt-1 pb-0.5 no-scrollbar">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`min-h-[34px] shrink-0 rounded-xl px-3 text-xs font-semibold cursor-pointer ${
                  categoryFilter === 'all' ? 'bg-forest-900 text-white' : 'bg-mint-50 text-forest-900'
                }`}
              >
                {isTa ? 'அனைத்தும்' : 'All Categories'}
              </button>
              {SEED_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryFilter(c.id)}
                  className={`min-h-[34px] shrink-0 rounded-xl px-3 text-xs font-semibold border cursor-pointer ${
                    categoryFilter === c.id ? 'bg-forest-900 text-white border-forest-900' : 'bg-white text-forest-900 border-forest-900/10 hover:bg-mint-50'
                  }`}
                >
                  {c.label[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Nearby Sellers Strip */}
          {nearbySellers.length > 0 && (
            <div className="soft-card-sm rounded-2xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-forest-950">
                {isTa ? `உங்கள் மாவட்ட விற்பனையாளர்கள் (${profile?.district})` : `Nearby Sellers in ${profile?.district}`}
              </h3>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {nearbySellers.map((s) => (
                  <button
                    key={`${s.ownerName}-${s.district}`}
                    type="button"
                    onClick={() => setSearchText(s.ownerName)}
                    className="shrink-0 rounded-xl bg-mint-50 border border-forest-900/10 px-3 py-2 text-left cursor-pointer hover:bg-mint-100"
                  >
                    <p className="text-xs font-bold text-forest-950">{s.ownerName}</p>
                    <p className="text-[10px] text-forest-900/65">{s.district} · {s.count} listings</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Seed Cards Grid */}
          {loading ? (
            <div className="py-12 text-center text-xs text-forest-900/60">
              <Loader2 className="mx-auto h-6 w-6 animate-spin mb-2" />
              {isTa ? 'விதைகள் ஏற்றப்படுகின்றன…' : 'Loading seed marketplace…'}
            </div>
          ) : filteredSeeds.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center space-y-3">
              <Sprout className="mx-auto h-10 w-10 text-forest-900/35" />
              <p className="text-sm font-bold text-forest-950">
                {isTa ? 'பொருந்தும் விதைகள் இன்னும் பட்டியலிடப்படவில்லை' : 'No seed listings match your search yet'}
              </p>
              <p className="text-xs text-forest-900/65">
                {isTa
                  ? 'முதல் விற்பனையாளராக உங்கள் விதைகளைச் சேர்க்கவும் அல்லது வடிகட்டிகளை அழிக்கவும்.'
                  : 'Be the first farmer to list seeds for sale or adjust your filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingListing(null);
                  setFormOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-bold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{isTa ? 'புதிய விதைகளைச் சேர்க்க' : 'Sell Your Seeds'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSeeds.map(renderSeedCard)}
            </div>
          )}

          {/* Sell Your Seeds CTA Banner */}
          <div className="soft-card rounded-3xl p-5 bg-mint-50 border border-forest-900/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-forest-950">
                {isTa ? 'உங்களிடம் தரமான விதைகள் உள்ளதா?' : 'Have quality seeds to share or sell?'}
              </h3>
              <p className="mt-0.5 text-xs text-forest-900/75">
                {isTa
                  ? 'பண்ணைச் சேமிப்பு அல்லது சான்றிதழ் விதைகளைச் சேர்த்து பிற விவசாயிகளிடம் நேரடியாக விற்பனை செய்யுங்கள்.'
                  : 'List your farm-saved, heirloom, or certified seeds and manage stock & orders safely.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingListing(null);
                setFormOpen(true);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{isTa ? 'விதைகள் விற்க' : 'Sell Your Seeds'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: SELLER DASHBOARD / MY SEED LISTINGS */}
      {tab === 'my_listings' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              { label: isTa ? 'மொத்த பட்டியல்கள்' : 'Total Listings', value: mySeeds.length },
              { label: isTa ? 'செயலில் உள்ளவை' : 'Active Listings', value: mySeeds.filter((l) => l.isActive).length },
              { label: isTa ? 'மொத்த இருப்பு' : 'Available Stock', value: totalAvailableStock },
              { label: isTa ? 'நிலுவை ஆர்டர்கள்' : 'Pending Orders', value: pendingSalesCount },
              { label: isTa ? 'நடப்பு ஆர்டர்கள்' : 'Active Orders', value: acceptedSalesCount },
              { label: isTa ? 'முடிந்த விற்பனை' : 'Completed Revenue', value: `₹${totalSalesRevenue.toFixed(0)}` },
            ].map((kpi) => (
              <div key={kpi.label} className="soft-card-sm rounded-2xl p-3.5 bg-white">
                <p className="text-[11px] font-medium text-forest-900/60">{kpi.label}</p>
                <p className="mt-1 text-xl font-bold text-forest-950 tabular-nums">{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-forest-950">{isTa ? 'எனது விதைப் பட்டியல்கள் & இருப்பு' : 'My Seed Listings & Inventory'}</h2>
            <button
              type="button"
              onClick={() => {
                setEditingListing(null);
                setFormOpen(true);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isTa ? 'புதிய விதை சேர்' : 'Add New Seed'}</span>
            </button>
          </div>

          {mySeeds.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center text-xs text-forest-900/70">
              {isTa ? 'நீங்கள் இன்னும் எந்த விதையையும் பட்டியலிடவில்லை.' : 'You have not listed any seeds yet. Click "Add New Seed" to start selling.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mySeeds.map((l) => {
                const expired = isExpired(l.expiryDate);
                const expiring = isExpiringSoon(l.expiryDate, 30);
                return (
                  <div key={l.id} className="soft-card rounded-3xl p-4 space-y-3 bg-white">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-mint-50 flex items-center justify-center">
                          {l.thumbnailUrl ? (
                            <img src={l.thumbnailUrl} alt={l.name} className="h-full w-full object-cover" />
                          ) : (
                            <Sprout className="h-6 w-6 text-forest-900/40" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-forest-950">{l.name}</h3>
                          <p className="text-[11px] text-forest-900/65">{l.cropName} · {l.variety} · {getSeedTypeLabel(l.seedType, lang)}</p>
                          <p className="text-xs font-bold text-forest-900 tabular-nums mt-0.5">
                            ₹{l.pricePerUnitINR} / {getSeedUnitLabel(l.unit, lang)}
                          </p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-bold ${l.isActive ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}>
                        {l.isActive ? (isTa ? 'செயலில்' : 'Active') : (isTa ? 'நிறுத்தம்' : 'Paused')}
                      </span>
                    </div>

                    {(expired || expiring) && (
                      <div className={`rounded-xl p-2 text-[11px] flex items-center gap-1.5 ${expired ? 'bg-red-50 text-red-800' : 'bg-amber-50 text-amber-900'}`}>
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>{expired ? `Expired (${l.expiryDate})` : `Expires soon (${l.expiryDate})`}</span>
                      </div>
                    )}

                    {/* Quick Stock Update */}
                    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-mint-50/70 p-2.5">
                      <span className="text-xs font-semibold text-forest-950">
                        {isTa ? 'இருப்பு' : 'Stock'}: <strong>{l.availableQty} {getSeedUnitLabel(l.unit, lang)}</strong>
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={stockEdit[l.id] ?? ''}
                        onChange={(e) => setStockEdit((prev) => ({ ...prev, [l.id]: e.target.value }))}
                        placeholder={isTa ? 'புதிய இருப்பு' : 'New qty'}
                        className="w-24 min-h-[32px] rounded-lg border border-forest-900/15 bg-white px-2 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busyId === l.id || !stockEdit[l.id]}
                        onClick={() => void handleQuickStockUpdate(l)}
                        className="min-h-[32px] rounded-lg bg-forest-900 px-3 text-[11px] font-bold text-white disabled:opacity-45 cursor-pointer"
                      >
                        {isTa ? 'புதுப்பி' : 'Update Stock'}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingListing(l);
                          setFormOpen(true);
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-mint-50 px-3 text-[11px] font-semibold text-forest-950 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> {isTa ? 'திருத்து' : 'Edit Listing'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === l.id}
                        onClick={() => void handleToggleActive(l)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-amber-50 px-3 text-[11px] font-semibold text-amber-950 cursor-pointer"
                      >
                        {l.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {l.isActive ? (isTa ? 'நிறுத்து' : 'Pause') : (isTa ? 'இயக்கு' : 'Activate')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab('sales')}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white border border-forest-900/15 px-3 text-[11px] font-semibold text-forest-950 cursor-pointer"
                      >
                        <Package className="h-3.5 w-3.5" /> {isTa ? 'ஆர்டர்கள்' : 'View Orders'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === l.id}
                        onClick={() => void handleDeleteListing(l)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-red-50 px-3 text-[11px] font-semibold text-red-700 cursor-pointer ml-auto"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> {isTa ? 'நீக்கு' : 'Remove'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MY ORDERS (BUYER TRACKING) */}
      {tab === 'orders' && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-forest-950">{isTa ? 'எனது விதை ஆர்டர்கள்' : 'My Seed Orders'}</h2>
          {buyerOrders.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center text-xs text-forest-900/70">
              {isTa ? 'நீங்கள் இன்னும் எந்த விதை ஆர்டரும் செய்யவில்லை.' : 'No seed purchase requests yet.'}
            </div>
          ) : (
            buyerOrders.map((o) => {
              const flowIdx = ORDER_STATUS_FLOW.indexOf(o.status);
              return (
                <div key={o.id} className="soft-card rounded-3xl p-4 sm:p-5 space-y-3 bg-white">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-forest-900/55">Order #{o.id.slice(-8)}</p>
                      <h3 className="text-sm font-bold text-forest-950">{o.listingName}</h3>
                      <p className="text-xs text-forest-900/70">
                        {o.cropName} ({o.variety}) · {o.quantity} {getSeedUnitLabel(o.unit, lang)} × ₹{o.unitPriceINR}
                      </p>
                      <p className="text-[11px] text-forest-900/65 mt-0.5">
                        {isTa ? 'விற்பனையாளர்' : 'Seller'}: <strong>{o.sellerName}</strong> {o.sellerLocation ? `· ${o.sellerLocation}` : ''}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[o.status]}`}>
                        {getOrderStatusLabel(o.status, lang)}
                      </span>
                      <p className="text-sm font-bold text-forest-950 tabular-nums">₹{o.totalEstimateINR}</p>
                      <p className="text-[10px] text-forest-900/60">{getPaymentMethodLabel(o.paymentMethod, lang)}</p>
                    </div>
                  </div>

                  {/* Order Tracking Timeline */}
                  {flowIdx >= 0 && (
                    <div className="flex items-center gap-1 overflow-x-auto py-1 no-scrollbar">
                      {ORDER_STATUS_FLOW.map((step, i) => (
                        <div key={step} className="flex items-center gap-1 shrink-0">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              i <= flowIdx ? 'bg-forest-900 text-white' : 'bg-mint-50 text-forest-900/45'
                            }`}
                          >
                            {getOrderStatusLabel(step, lang)}
                          </span>
                          {i < ORDER_STATUS_FLOW.length - 1 && <span className="text-forest-900/25">›</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  {o.sellerNote && (
                    <p className="rounded-xl bg-mint-50 p-2.5 text-xs text-forest-900/85">
                      <strong>{isTa ? 'விற்பனையாளர் குறிப்பு:' : 'Seller Note:'}</strong> {o.sellerNote}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setThreadOrder(o)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-mint-50 px-3.5 text-xs font-semibold text-forest-950 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> {isTa ? 'விற்பனையாளருடன் பேசு' : 'Chat Seller'}
                    </button>
                    {o.status === 'pending' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await buyerCancelPendingOrder(o.id);
                          flash(isTa ? 'ஆர்டர் ரத்து செய்யப்பட்டது' : 'Order cancelled');
                          await refreshAll();
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-red-50 px-3.5 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> {isTa ? 'ரத்து செய்' : 'Cancel Order'}
                      </button>
                    )}
                    {['accepted', 'processing', 'ready_for_pickup'].includes(o.status) && !o.cancellationRequested && (
                      <button
                        type="button"
                        onClick={async () => {
                          await buyerRequestCancellation(o.id, 'Buyer requested cancellation');
                          flash(isTa ? 'ரத்து கோரிக்கை அனுப்பப்பட்டது' : 'Cancellation requested (seller will restore stock)');
                          await refreshAll();
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-amber-50 px-3.5 text-xs font-semibold text-amber-950 cursor-pointer"
                      >
                        {isTa ? 'ரத்து கோரிக்கை' : 'Request Cancellation'}
                      </button>
                    )}
                    {o.status === 'delivered' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await buyerConfirmReceipt(o.id);
                          flash(isTa ? 'பெறப்பட்டது என உறுதி செய்யப்பட்டது!' : 'Receipt confirmed — order completed!');
                          await refreshAll();
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-bold text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> {isTa ? 'பெற்றுக்கொண்டதை உறுதிசெய்' : 'Confirm Receipt'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: MY SALES (SELLER ORDER MANAGEMENT) */}
      {tab === 'sales' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-forest-950">{isTa ? 'எனது விற்பனைகள் & வாடிக்கையாளர் கோரிக்கைகள்' : 'My Sales & Incoming Orders'}</h2>
            <span className="text-xs font-bold text-forest-900 tabular-nums">
              {isTa ? 'முடிந்த விற்பனை தொகை:' : 'Completed Sales Total:'} ₹{totalSalesRevenue.toFixed(2)}
            </span>
          </div>

          {sellerOrders.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center text-xs text-forest-900/70">
              {isTa ? 'இன்னும் வாங்குபவர் ஆர்டர்கள் வரவில்லை.' : 'No incoming seed orders yet.'}
            </div>
          ) : (
            sellerOrders.map((o) => (
              <div key={o.id} className="soft-card rounded-3xl p-4 sm:p-5 space-y-3 bg-white">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-forest-900/55">Order #{o.id.slice(-8)}</p>
                    <h3 className="text-sm font-bold text-forest-950">{o.listingName}</h3>
                    <p className="text-xs text-forest-900/75">
                      {isTa ? 'வாங்குபவர்' : 'Buyer'}: <strong>{o.buyerName}</strong> {o.buyerLocation ? `· ${o.buyerLocation}` : ''}
                    </p>
                    <p className="text-xs font-semibold text-forest-900 mt-0.5 tabular-nums">
                      {o.quantity} {getSeedUnitLabel(o.unit, lang)} × ₹{o.unitPriceINR} (+ ₹{o.deliveryChargeINR} delivery) = <strong>₹{o.totalEstimateINR}</strong>
                    </p>
                    {o.buyerNote && (
                      <p className="mt-1 text-xs text-forest-900/70 italic">"{o.buyerNote}"</p>
                    )}
                    {o.cancellationRequested && (
                      <p className="mt-1 inline-block rounded-lg bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-950">
                        {isTa ? 'வாங்குபவர் ரத்து கோரிக்கை அனுப்பியுள்ளார்' : 'Buyer requested cancellation — cancel to restore stock'}
                      </p>
                    )}
                  </div>
                  <div className="text-right space-y-1">
                    <span className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[o.status]}`}>
                      {getOrderStatusLabel(o.status, lang)}
                    </span>
                    <p className="text-[10px] text-forest-900/60">
                      {o.stockDeducted ? (isTa ? 'இருப்பு கழிக்கப்பட்டது' : 'Stock deducted') : (isTa ? 'இருப்பு மாற்றப்படவில்லை' : 'Stock untouched')}
                    </p>
                  </div>
                </div>

                {['pending', 'accepted', 'processing', 'ready_for_pickup', 'shipped'].includes(o.status) && (
                  <input
                    value={sellerNoteDraft[o.id] || ''}
                    onChange={(e) => setSellerNoteDraft((prev) => ({ ...prev, [o.id]: e.target.value }))}
                    placeholder={isTa ? 'வாங்குபவருக்கான குறிப்பு (விருப்பம்)…' : 'Optional note for buyer (pickup time, tracking)…'}
                    className="min-h-[36px] w-full rounded-xl border border-forest-900/15 px-3 text-xs"
                  />
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setThreadOrder(o)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-mint-50 px-3.5 text-xs font-semibold text-forest-950 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> {isTa ? 'உரையாடல்' : 'Chat Buyer'}
                  </button>

                  {o.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => void handleSellerTransition(o, 'accepted')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-forest-900 px-4 text-xs font-bold text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> {isTa ? 'ஏற்றுக்கொள் (இருப்பு குறை)' : 'Accept & Deduct Stock'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => void handleSellerTransition(o, 'rejected')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-red-50 px-3.5 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> {isTa ? 'நிராகரி' : 'Reject'}
                      </button>
                    </>
                  )}
                  {o.status === 'accepted' && (
                    <>
                      <button type="button" disabled={busyId === o.id} onClick={() => void handleSellerTransition(o, 'processing')} className="min-h-[36px] rounded-xl bg-indigo-700 px-3.5 text-xs font-semibold text-white cursor-pointer">
                        {isTa ? 'தயாராகிறது' : 'Mark Processing'}
                      </button>
                      <button type="button" disabled={busyId === o.id} onClick={() => void handleSellerTransition(o, 'ready_for_pickup')} className="min-h-[36px] rounded-xl bg-teal-700 px-3.5 text-xs font-semibold text-white cursor-pointer">
                        {isTa ? 'எடுத்துச் செல்ல தயார்' : 'Ready for Pickup'}
                      </button>
                      <button type="button" disabled={busyId === o.id} onClick={() => void handleSellerTransition(o, 'shipped')} className="min-h-[36px] rounded-xl bg-sky-700 px-3.5 text-xs font-semibold text-white cursor-pointer">
                        {isTa ? 'அனுப்பப்பட்டது' : 'Mark Shipped'}
                      </button>
                    </>
                  )}
                  {o.status === 'processing' && (
                    <>
                      <button type="button" disabled={busyId === o.id} onClick={() => void handleSellerTransition(o, 'ready_for_pickup')} className="min-h-[36px] rounded-xl bg-teal-700 px-3.5 text-xs font-semibold text-white cursor-pointer">
                        {isTa ? 'எடுத்துச் செல்ல தயார்' : 'Ready for Pickup'}
                      </button>
                      <button type="button" disabled={busyId === o.id} onClick={() => void handleSellerTransition(o, 'shipped')} className="min-h-[36px] rounded-xl bg-sky-700 px-3.5 text-xs font-semibold text-white cursor-pointer">
                        {isTa ? 'அனுப்பப்பட்டது' : 'Mark Shipped'}
                      </button>
                    </>
                  )}
                  {(o.status === 'ready_for_pickup' || o.status === 'shipped') && (
                    <button type="button" disabled={busyId === o.id} onClick={() => void handleSellerTransition(o, 'delivered')} className="min-h-[36px] rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white cursor-pointer">
                      {isTa ? 'வழங்கப்பட்டது' : 'Mark Delivered'}
                    </button>
                  )}
                  {['accepted', 'processing', 'ready_for_pickup'].includes(o.status) && (
                    <button type="button" disabled={busyId === o.id} onClick={() => void handleSellerTransition(o, 'cancelled')} className="min-h-[36px] rounded-xl bg-red-50 px-3.5 text-xs font-semibold text-red-700 cursor-pointer ml-auto">
                      {isTa ? 'ரத்து & இருப்பு திரும்பச் சேர்' : 'Cancel & Restore Stock'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: SAVED SEEDS */}
      {tab === 'saved' && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-forest-950">{isTa ? 'சேமிக்கப்பட்ட விதைகள்' : 'Saved Seeds'}</h2>
          {savedListings.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center text-xs text-forest-900/70">
              {isTa ? 'நீங்கள் இன்னும் எந்த விதையையும் சேமிக்கவில்லை.' : 'Bookmark any seed listing to compare or buy later.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedListings.map(renderSeedCard)}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: PRICE INSIGHTS */}
      {tab === 'insights' && (
        <SeedPriceInsightsPanel lang={lang} listings={activeSeeds} priceLogs={priceLogs} />
      )}

      {/* TAB 7: AI SEED ADVISOR */}
      {tab === 'ai' && (
        <AiSeedAdvisorPanel
          lang={lang}
          defaultLocation={profile?.district || ''}
          listings={activeSeeds}
          onSelectListing={(l) => setSelectedListing(l)}
        />
      )}

      {/* MODALS */}
      {formOpen && (
        <SeedFormModal
          lang={lang}
          ownerId={user.uid}
          ownerName={displayName}
          sellerEmailVerified={Boolean(user.emailVerified)}
          defaultLocation={{
            village: profile?.village,
            district: profile?.district,
            state: profile?.state,
          }}
          editing={editingListing}
          onClose={() => {
            setFormOpen(false);
            setEditingListing(null);
          }}
          onSaved={async () => {
            setFormOpen(false);
            setEditingListing(null);
            flash(isTa ? 'விதை பட்டியல் சேமிக்கப்பட்டது!' : 'Seed listing published successfully!');
            await refreshAll();
            setTab('my_listings');
          }}
        />
      )}

      {selectedListing && (
        <SeedDetailModal
          lang={lang}
          listing={selectedListing}
          currentUserId={user.uid}
          currentUserName={displayName}
          currentUserLocation={userLocationStr}
          isSaved={savedIds.has(selectedListing.id)}
          onToggleSave={() => void handleToggleSave(selectedListing.id)}
          onClose={() => setSelectedListing(null)}
          onOrderCreated={async () => {
            setSelectedListing(null);
            flash(isTa ? 'கொள்முதல் கோரிக்கை அனுப்பப்பட்டது!' : 'Purchase request submitted!');
            await refreshAll();
            setTab('orders');
          }}
        />
      )}

      {threadOrder && (
        <SeedOrderThreadModal
          lang={lang}
          order={threadOrder}
          currentUserId={user.uid}
          currentUserName={displayName}
          onClose={() => setThreadOrder(null)}
        />
      )}
    </div>
  );
}
