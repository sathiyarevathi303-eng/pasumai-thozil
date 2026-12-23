import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Tractor,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  BookingStatus,
  EquipmentBlockRecord,
  EquipmentBookingRecord,
  EquipmentCategory,
  EquipmentListingRecord,
  EquipmentReviewRecord,
  Language,
} from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import {
  CATEGORY_MAP,
  dateRangesOverlap,
  deleteEquipmentListing,
  EQUIPMENT_CATEGORIES,
  getBookingStatusLabel,
  getConditionLabel,
  listActiveEquipment,
  listAllActiveBlocks,
  listAllEquipmentReviews,
  listMyEquipment,
  listOwnerBookings,
  listRenterBookings,
  ownerRespondToBooking,
  renterCancelBooking,
  submitEquipmentReview,
  updateEquipmentListing,
} from '../../lib/equipmentService';
import { EquipmentFormModal } from './equipment/EquipmentFormModal';
import { EquipmentDetailModal } from './equipment/EquipmentDetailModal';
import { BookingThreadModal } from './equipment/BookingThreadModal';

interface Props {
  lang: Language;
}

type HubTab = 'browse' | 'rentals' | 'owner';

const STATUS_BADGE: Record<BookingStatus, string> = {
  pending: 'bg-amber-50 text-amber-900 border-amber-200',
  accepted: 'bg-sky-50 text-sky-900 border-sky-200',
  active: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  completed: 'bg-forest-900 text-white border-forest-900',
  rejected: 'bg-red-50 text-red-800 border-red-200',
  cancelled: 'bg-slate-100 text-slate-700 border-slate-200',
};

const COPY = {
  ta: {
    title: 'விவசாயக் கருவி வாடகை சந்தை',
    subtitle: 'விவசாயியிடமிருந்து விவசாயிக்கு நேரடி இயந்திர வாடகை',
    addBtn: 'என் கருவியைச் சேர்',
    tabBrowse: 'கருவி சந்தை',
    tabRentals: 'என் வாடகைகள்',
    tabOwner: 'உரிமையாளர் டாஷ்போர்டு',
    signInPrompt: 'உங்கள் கருவிகளைப் பட்டியலிட, தேட மற்றும் வாடகைக்கு எடுக்க Google கணக்கில் உள்நுழையவும்.',
    searchPh: 'கருவி பெயர், நிறுவனம் அல்லது மாவட்டம் தேடு…',
    allCats: 'அனைத்து வகைகள்',
    allLocs: 'அனைத்து மாவட்டங்கள்',
    maxDailyPh: 'அதிகபட்ச நாள் ₹',
    availOnly: 'தேர்ந்தெடுத்த தேதிகளில் கிடைக்கும் கருவிகள் மட்டும்',
    emptyMarket: 'பொருந்தும் கருவிகள் இன்னும் பட்டியலிடப்படவில்லை. உங்கள் கருவியை முதலில் சேர்க்கவும்!',
    earnings: 'மொத்த வாடகை வருமானம் (முடிவடைந்தவை)',
    calendarTitle: 'கருவி கிடைக்கும் நாட்காட்டி (உறுதிசெய்யப்பட்ட முன்பதிவுகள்)',
    noBookings: 'முன்பதிவு கோரிக்கைகள் இல்லை.',
    noListings: 'நீங்கள் இன்னும் எந்தக் கருவியையும் சேர்க்கவில்லை.',
    leaveReview: 'மதிப்புரை எழுது',
  },
  en: {
    title: 'Farmer Equipment Rental Marketplace',
    subtitle: 'Peer-to-peer agricultural machinery sharing between registered farmers',
    addBtn: 'Add My Equipment',
    tabBrowse: 'Marketplace',
    tabRentals: 'My Rentals',
    tabOwner: 'Owner Dashboard',
    signInPrompt: 'Sign in with Google to browse farmer-owned equipment, list your machinery, and manage rental requests securely.',
    searchPh: 'Search equipment name, brand, or location…',
    allCats: 'All Categories',
    allLocs: 'All Districts',
    maxDailyPh: 'Max ₹/day',
    availOnly: 'Available for selected dates',
    emptyMarket: 'No equipment listings match your filters yet. Be the first farmer to list your machine!',
    earnings: 'Rental Earnings (Completed)',
    calendarTitle: 'Equipment Availability Calendar (Confirmed Bookings)',
    noBookings: 'No booking requests in this view.',
    noListings: 'You have not added any equipment yet. Click "Add My Equipment" to publish your first listing.',
    leaveReview: 'Leave Review',
  },
  hi: {
    title: 'किसान उपकरण किराया बाज़ार',
    subtitle: 'किसान से किसान तक सीधे कृषि मशीनरी साझा करें',
    addBtn: 'अपना उपकरण जोड़ें',
    tabBrowse: 'बाज़ार',
    tabRentals: 'मेरे किराये',
    tabOwner: 'मालिक डैशबोर्ड',
    signInPrompt: 'उपकरण खोजने, जोड़ने और बुक करने के लिए Google से साइन इन करें।',
    searchPh: 'उपकरण नाम, ब्रांड या स्थान खोजें…',
    allCats: 'सभी श्रेणियां',
    allLocs: 'सभी ज़िले',
    maxDailyPh: 'अधिकतम ₹/दिन',
    availOnly: 'चुनी गई तिथियों पर उपलब्ध',
    emptyMarket: 'फ़िल्टर से मेल खाने वाला कोई उपकरण नहीं है।',
    earnings: 'कुल कमाई (पूर्ण बुकिंग)',
    calendarTitle: 'उपकरण उपलब्धता कैलेंडर',
    noBookings: 'कोई बुकिंग अनुरोध नहीं।',
    noListings: 'आपने अभी तक कोई उपकरण नहीं जोड़ा है।',
    leaveReview: 'समीक्षा लिखें',
  },
};

export function EquipmentMarketplaceModule({ lang }: Props) {
  const { user, profile, signInWithGoogle, isSigningIn } = useAuth();
  const c = COPY[lang];

  const [tab, setTab] = useState<HubTab>('browse');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live Firestore Data
  const [marketListings, setMarketListings] = useState<EquipmentListingRecord[]>([]);
  const [myListings, setMyListings] = useState<EquipmentListingRecord[]>([]);
  const [ownerBookings, setOwnerBookings] = useState<EquipmentBookingRecord[]>([]);
  const [renterBookings, setRenterBookings] = useState<EquipmentBookingRecord[]>([]);
  const [allBlocks, setAllBlocks] = useState<EquipmentBlockRecord[]>([]);
  const [reviews, setReviews] = useState<EquipmentReviewRecord[]>([]);

  // Filters
  const [searchQ, setSearchQ] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | EquipmentCategory>('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [maxDailyPrice, setMaxDailyPrice] = useState('');
  const [reqStart, setReqStart] = useState('');
  const [reqEnd, setReqEnd] = useState('');
  const [ownerBookingFilter, setOwnerBookingFilter] = useState<'all' | BookingStatus>('all');

  // Calendar Month State
  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth()); // 0-11

  // Modals & action states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingListing, setEditingListing] = useState<EquipmentListingRecord | null>(null);
  const [selectedListing, setSelectedListing] = useState<EquipmentListingRecord | null>(null);
  const [threadBooking, setThreadBooking] = useState<EquipmentBookingRecord | null>(null);
  const [reviewBooking, setReviewBooking] = useState<EquipmentBookingRecord | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [ownerNoteDraft, setOwnerNoteDraft] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [active, mine, incoming, outgoing, blocks, revs] = await Promise.all([
        listActiveEquipment(60),
        listMyEquipment(user.uid, 40),
        listOwnerBookings(user.uid, 60),
        listRenterBookings(user.uid, 60),
        listAllActiveBlocks(120),
        listAllEquipmentReviews(120),
      ]);
      setMarketListings(active);
      setMyListings(mine);
      setOwnerBookings(incoming);
      setRenterBookings(outgoing);
      setAllBlocks(blocks);
      setReviews(revs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load equipment marketplace data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadAll();
  }, [user, loadAll]);

  const districts = useMemo(() => {
    const s = new Set(marketListings.map((l) => l.district).filter(Boolean));
    return Array.from(s).sort();
  }, [marketListings]);

  const filteredMarketplace = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    const maxP = maxDailyPrice.trim() ? Number(maxDailyPrice) : null;
    return marketListings.filter((l) => {
      if (catFilter !== 'all' && l.category !== catFilter) return false;
      if (districtFilter !== 'all' && l.district !== districtFilter) return false;
      if (maxP !== null && Number.isFinite(maxP) && maxP > 0) {
        const refRate = l.dailyRateINR || l.hourlyRateINR || l.weeklyRateINR || 0;
        if (refRate > maxP) return false;
      }
      if (q) {
        const hay = `${l.name} ${l.brand || ''} ${l.model || ''} ${l.generalLocation} ${l.district} ${l.ownerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (reqStart && reqEnd && reqStart <= reqEnd) {
        const conflict = allBlocks.some(
          (b) => b.listingId === l.id && dateRangesOverlap(reqStart, reqEnd, b.startDate, b.endDate)
        );
        if (conflict) return false;
      }
      return true;
    });
  }, [marketListings, catFilter, districtFilter, maxDailyPrice, searchQ, reqStart, reqEnd, allBlocks]);

  const pendingIncomingCount = ownerBookings.filter((b) => b.status === 'pending').length;
  const acceptedIncomingCount = ownerBookings.filter((b) => b.status === 'accepted').length;
  const activeIncomingCount = ownerBookings.filter((b) => b.status === 'active').length;
  const completedIncoming = ownerBookings.filter((b) => b.status === 'completed');
  const rejectedIncomingCount = ownerBookings.filter((b) => b.status === 'rejected').length;
  const totalEarningsINR = completedIncoming.reduce((sum, b) => sum + (b.rentalAmountINR || 0) + (b.deliveryChargeINR || 0), 0);

  const filteredOwnerBookings = useMemo(() => {
    if (ownerBookingFilter === 'all') return ownerBookings;
    return ownerBookings.filter((b) => b.status === ownerBookingFilter);
  }, [ownerBookings, ownerBookingFilter]);

  // Owner availability calendar days
  const ownerBlocks = useMemo(
    () => allBlocks.filter((b) => user && b.ownerId === user.uid),
    [allBlocks, user]
  );

  const calendarCells = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateStr?: string; count: number }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, count: 0 });
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(calMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const dateStr = `${calYear}-${mm}-${dd}`;
      const count = ownerBlocks.filter((b) => dateStr >= b.startDate && dateStr <= b.endDate).length;
      cells.push({ day: d, dateStr, count });
    }
    return cells;
  }, [calYear, calMonth, ownerBlocks]);

  const reviewsByListing = useMemo(() => {
    const map: Record<string, EquipmentReviewRecord[]> = {};
    reviews.forEach((r) => {
      if (!map[r.listingId]) map[r.listingId] = [];
      map[r.listingId].push(r);
    });
    return map;
  }, [reviews]);

  const reviewedBookingIds = useMemo(() => new Set(reviews.map((r) => r.bookingId)), [reviews]);

  const completedByOwner = useMemo(() => {
    const map: Record<string, number> = {};
    ownerBookings.forEach((b) => {
      if (b.status === 'completed') map[b.ownerId] = (map[b.ownerId] || 0) + 1;
    });
    renterBookings.forEach((b) => {
      if (b.status === 'completed' && b.ownerId !== user?.uid) map[b.ownerId] = (map[b.ownerId] || 0) + 1;
    });
    return map;
  }, [ownerBookings, renterBookings, user?.uid]);

  const handleToggleActive = async (l: EquipmentListingRecord) => {
    setActionBusyId(l.id);
    try {
      await updateEquipmentListing(l.id, { isActive: !l.isActive });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update listing.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteListing = async (l: EquipmentListingRecord) => {
    setActionBusyId(l.id);
    try {
      await deleteEquipmentListing(l.id);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete listing.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleOwnerAction = async (
    b: EquipmentBookingRecord,
    nextStatus: 'accepted' | 'rejected' | 'active' | 'completed' | 'cancelled'
  ) => {
    setActionBusyId(b.id);
    setError(null);
    try {
      await ownerRespondToBooking(b, nextStatus, ownerNoteDraft[b.id]);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update booking status.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleRenterCancel = async (b: EquipmentBookingRecord) => {
    setActionBusyId(b.id);
    setError(null);
    try {
      await renterCancelBooking(b);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking || !user || !reviewComment.trim()) return;
    setActionBusyId(reviewBooking.id);
    setError(null);
    try {
      await submitEquipmentReview({
        booking: reviewBooking,
        reviewerId: user.uid,
        reviewerName: profile?.displayName || user.displayName || 'Farmer',
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewBooking(null);
      setReviewComment('');
      setReviewRating(5);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setActionBusyId(null);
    }
  };

  if (!user) {
    return (
      <div className="soft-card rounded-3xl p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-50 text-forest-900">
          <Tractor className="h-7 w-7" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-forest-950">{c.title}</h2>
          <p className="mx-auto max-w-md text-sm text-forest-900/75">{c.signInPrompt}</p>
        </div>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          disabled={isSigningIn}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-forest-900 px-6 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
        >
          {isSigningIn && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{lang === 'ta' ? 'Google மூலம் உள்நுழைக' : 'Sign in with Google'}</span>
        </button>
      </div>
    );
  }

  const displayName = profile?.displayName || user.displayName || 'Farmer';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-forest-900">
            <Tractor className="h-5 w-5" />
            <h1 className="text-xl font-bold sm:text-2xl text-forest-950">{c.title}</h1>
          </div>
          <p className="mt-1 text-xs text-forest-900/70">{c.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={loading}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
            aria-label="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingListing(null);
              setShowFormModal(true);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-bold text-white cursor-pointer hover:bg-forest-800"
          >
            <Plus className="h-4 w-4" />
            <span>{c.addBtn}</span>
          </button>
        </div>
      </div>

      {/* Pending Owner Notification Banner */}
      {pendingIncomingCount > 0 && tab !== 'owner' && (
        <button
          type="button"
          onClick={() => setTab('owner')}
          className="w-full rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-left text-xs font-semibold text-amber-950 flex items-center justify-between gap-2 cursor-pointer"
        >
          <span>
            You have <strong>{pendingIncomingCount}</strong> pending rental request{pendingIncomingCount > 1 ? 's' : ''} waiting for your response!
          </span>
          <span className="underline">Open Owner Dashboard →</span>
        </button>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('browse')}
          className={`min-h-[40px] rounded-xl px-4 text-xs font-bold transition cursor-pointer ${
            tab === 'browse' ? 'bg-forest-900 text-white' : 'bg-white text-forest-950 shadow-xs hover:bg-mint-50'
          }`}
        >
          {c.tabBrowse} ({filteredMarketplace.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('rentals')}
          className={`min-h-[40px] rounded-xl px-4 text-xs font-bold transition cursor-pointer ${
            tab === 'rentals' ? 'bg-forest-900 text-white' : 'bg-white text-forest-950 shadow-xs hover:bg-mint-50'
          }`}
        >
          {c.tabRentals} ({renterBookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('owner')}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition cursor-pointer ${
            tab === 'owner' ? 'bg-forest-900 text-white' : 'bg-white text-forest-950 shadow-xs hover:bg-mint-50'
          }`}
        >
          <span>{c.tabOwner}</span>
          {pendingIncomingCount > 0 && (
            <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
              {pendingIncomingCount}
            </span>
          )}
        </button>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      {/* ---------------- TAB 1: MARKETPLACE BROWSE ---------------- */}
      {tab === 'browse' && (
        <div className="space-y-4">
          <div className="soft-card rounded-3xl p-4 space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-forest-900/45" />
                <input
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder={c.searchPh}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 bg-white pl-9 pr-3 text-xs"
                />
              </div>

              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value as 'all' | EquipmentCategory)}
                className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs"
              >
                <option value="all">{c.allCats}</option>
                {EQUIPMENT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label[lang]}
                  </option>
                ))}
              </select>

              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs"
              >
                <option value="all">{c.allLocs}</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="0"
                value={maxDailyPrice}
                onChange={(e) => setMaxDailyPrice(e.target.value)}
                placeholder={c.maxDailyPh}
                className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs tabular-nums"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-forest-900/70">{c.availOnly}:</span>
              <input
                type="date"
                value={reqStart}
                onChange={(e) => setReqStart(e.target.value)}
                className="min-h-[34px] rounded-lg border border-forest-900/15 bg-white px-2 text-xs tabular-nums"
              />
              <span>→</span>
              <input
                type="date"
                min={reqStart || undefined}
                value={reqEnd}
                onChange={(e) => setReqEnd(e.target.value)}
                className="min-h-[34px] rounded-lg border border-forest-900/15 bg-white px-2 text-xs tabular-nums"
              />
              {(reqStart || reqEnd) && (
                <button
                  type="button"
                  onClick={() => {
                    setReqStart('');
                    setReqEnd('');
                  }}
                  className="text-[11px] font-semibold text-leaf-700 hover:underline cursor-pointer"
                >
                  Clear dates
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center">
              <Loader2 className="mx-auto h-7 w-7 animate-spin text-leaf-600" />
            </div>
          ) : filteredMarketplace.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center space-y-3">
              <Tractor className="mx-auto h-10 w-10 text-forest-900/30" />
              <p className="text-sm text-forest-900/75">{c.emptyMarket}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMarketplace.map((item) => {
                const revs = reviewsByListing[item.id] || [];
                const avg = revs.length > 0 ? (revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1) : null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedListing(item)}
                    className="soft-card overflow-hidden rounded-3xl text-left flex flex-col transition hover:-translate-y-0.5 hover:shadow-lg cursor-pointer"
                  >
                    <div className="relative h-44 w-full bg-mint-50 flex items-center justify-center">
                      {item.thumbnailUrl ? (
                        <img src={item.thumbnailUrl} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <Tractor className="h-12 w-12 text-forest-900/20" />
                      )}
                      <span className="absolute left-3 top-3 rounded-lg bg-forest-950/80 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                        {CATEGORY_MAP[item.category]?.[lang] || item.category}
                      </span>
                      {item.deliveryAvailable && (
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-emerald-700/90 px-2 py-1 text-[10px] font-bold text-white">
                          <Truck className="h-3 w-3" /> Delivery
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-forest-950 line-clamp-1">{item.name}</h3>
                        <p className="text-[11px] text-forest-900/65 line-clamp-1">
                          {[item.brand, item.model, getConditionLabel(item.condition, lang)].filter(Boolean).join(' · ')}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[11px] text-forest-900/75">
                          <MapPin className="h-3 w-3 text-leaf-700" />
                          <span>
                            {item.generalLocation}, {item.district}
                          </span>
                        </p>
                      </div>

                      <div className="space-y-2 border-t border-forest-900/10 pt-2.5">
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-bold text-forest-950 tabular-nums">
                          {item.hourlyRateINR ? <span>₹{item.hourlyRateINR}/hr</span> : null}
                          {item.dailyRateINR ? <span>₹{item.dailyRateINR}/day</span> : null}
                          {item.weeklyRateINR ? <span>₹{item.weeklyRateINR}/wk</span> : null}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-forest-900/70">
                          <span className="inline-flex items-center gap-1 truncate">
                            {item.ownerName}
                            {item.ownerVerified && <ShieldCheck className="h-3 w-3 text-emerald-700 shrink-0" />}
                          </span>
                          <span className="inline-flex items-center gap-0.5 tabular-nums font-semibold">
                            <Star className="h-3 w-3 text-amber-500" />
                            {avg ? `${avg} (${revs.length})` : 'New'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ---------------- TAB 2: MY RENTALS (RENTER VIEW) ---------------- */}
      {tab === 'rentals' && (
        <div className="space-y-3">
          {renterBookings.length === 0 ? (
            <div className="soft-card rounded-3xl p-8 text-center text-sm text-forest-900/70">
              You have not requested any equipment rentals yet.
            </div>
          ) : (
            renterBookings.map((b) => {
              const alreadyReviewed = reviewedBookingIds.has(b.id);
              return (
                <div key={b.id} className="soft-card rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-forest-950">{b.listingName}</h3>
                      <p className="text-xs text-forest-900/70 tabular-nums">
                        Owner: {b.ownerName} · {b.startDate} → {b.endDate} ({b.duration} {b.rateUnit})
                      </p>
                    </div>
                    <span className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${STATUS_BADGE[b.status]}`}>
                      {getBookingStatusLabel(b.status, lang)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs tabular-nums text-forest-900/80">
                    <span>Rental: <strong>₹{b.rentalAmountINR}</strong></span>
                    <span>Delivery: <strong>₹{b.deliveryChargeINR}</strong></span>
                    <span>Deposit: <strong>₹{b.refundableDepositINR}</strong></span>
                    <span>Est. Total: <strong>₹{b.estimatedTotalINR}</strong></span>
                  </div>
                  {b.ownerNote && (
                    <p className="rounded-xl bg-mint-50 px-3 py-2 text-xs text-forest-900">Owner note: {b.ownerNote}</p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setThreadBooking(b)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-mint-50 px-3 text-xs font-semibold text-forest-950 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> Message Owner
                    </button>
                    {(b.status === 'pending' || b.status === 'accepted') && (
                      <button
                        type="button"
                        disabled={actionBusyId === b.id}
                        onClick={() => void handleRenterCancel(b)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-red-50 px-3 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        Cancel Request
                      </button>
                    )}
                    {b.status === 'completed' && !alreadyReviewed && (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewBooking(b);
                          setReviewRating(5);
                          setReviewComment('');
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-forest-900 px-3 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Star className="h-3.5 w-3.5" /> {c.leaveReview}
                      </button>
                    )}
                    {alreadyReviewed && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Reviewed
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ---------------- TAB 3: OWNER DASHBOARD ---------------- */}
      {tab === 'owner' && (
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 tabular-nums">
            <div className="soft-card-sm rounded-2xl p-3.5">
              <p className="text-[10px] font-semibold text-forest-900/60">My Listings</p>
              <p className="mt-1 text-2xl font-bold text-forest-950">{myListings.length}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-3.5">
              <p className="text-[10px] font-semibold text-amber-800">Pending</p>
              <p className="mt-1 text-2xl font-bold text-amber-700">{pendingIncomingCount}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-3.5">
              <p className="text-[10px] font-semibold text-sky-800">Accepted</p>
              <p className="mt-1 text-2xl font-bold text-sky-700">{acceptedIncomingCount}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-3.5">
              <p className="text-[10px] font-semibold text-emerald-800">Active</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{activeIncomingCount}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-3.5">
              <p className="text-[10px] font-semibold text-forest-900/60">Completed</p>
              <p className="mt-1 text-2xl font-bold text-forest-950">{completedIncoming.length}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-3.5 bg-mint-50">
              <p className="text-[10px] font-semibold text-forest-900/70">{c.earnings}</p>
              <p className="mt-1 text-xl font-bold text-forest-900">₹{totalEarningsINR.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {/* My Equipment Listings */}
          <section className="soft-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-forest-950">My Equipment Listings ({myListings.length})</h2>
              <span className="text-[11px] text-forest-900/60">Rejected bookings: {rejectedIncomingCount}</span>
            </div>
            {myListings.length === 0 ? (
              <p className="text-xs text-forest-900/70">{c.noListings}</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {myListings.map((l) => (
                  <div key={l.id} className="rounded-2xl border border-forest-900/10 bg-mint-50/40 p-3 flex gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-mint-100 flex items-center justify-center">
                      {l.thumbnailUrl ? (
                        <img src={l.thumbnailUrl} alt={l.name} className="h-full w-full object-cover" />
                      ) : (
                        <Tractor className="h-6 w-6 text-forest-900/30" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-forest-950">{l.name}</p>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            l.isActive ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {l.isActive ? 'Live' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-[11px] text-forest-900/70 tabular-nums">
                        {[
                          l.hourlyRateINR ? `₹${l.hourlyRateINR}/hr` : '',
                          l.dailyRateINR ? `₹${l.dailyRateINR}/day` : '',
                          l.weeklyRateINR ? `₹${l.weeklyRateINR}/wk` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingListing(l);
                            setShowFormModal(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10px] font-semibold text-forest-900 shadow-xs cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === l.id}
                          onClick={() => void handleToggleActive(l)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10px] font-semibold text-forest-900 shadow-xs cursor-pointer"
                        >
                          {l.isActive ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          {l.isActive ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === l.id}
                          onClick={() => void handleDeleteListing(l)}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1 text-[10px] font-semibold text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Incoming Booking Requests */}
          <section className="soft-card rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-forest-950">Incoming Rental Requests</h2>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'pending', 'accepted', 'active', 'completed', 'rejected'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOwnerBookingFilter(st)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                      ownerBookingFilter === st ? 'bg-forest-900 text-white' : 'bg-mint-50 text-forest-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredOwnerBookings.length === 0 ? (
              <p className="text-xs text-forest-900/70">{c.noBookings}</p>
            ) : (
              <div className="space-y-3">
                {filteredOwnerBookings.map((b) => (
                  <div key={b.id} className="rounded-2xl border border-forest-900/10 bg-white p-4 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-forest-950">{b.listingName}</p>
                        <p className="text-xs text-forest-900/75 tabular-nums">
                          Renter: <strong>{b.renterName}</strong>
                          {b.renterLocation ? ` (${b.renterLocation})` : ''} · {b.startDate} → {b.endDate} ({b.duration} {b.rateUnit})
                        </p>
                      </div>
                      <span className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${STATUS_BADGE[b.status]}`}>
                        {getBookingStatusLabel(b.status, lang)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs tabular-nums text-forest-900/80">
                      <span>Rental: <strong>₹{b.rentalAmountINR}</strong></span>
                      <span>Delivery: <strong>₹{b.deliveryChargeINR}</strong></span>
                      <span>Deposit: <strong>₹{b.refundableDepositINR}</strong></span>
                    </div>
                    {b.purposeNote && <p className="text-xs text-forest-900/80">Work note: {b.purposeNote}</p>}

                    {(b.status === 'pending' || b.status === 'accepted') && (
                      <input
                        value={ownerNoteDraft[b.id] || ''}
                        onChange={(e) => setOwnerNoteDraft((prev) => ({ ...prev, [b.id]: e.target.value }))}
                        placeholder="Optional pickup/response note for renter…"
                        className="min-h-[36px] w-full rounded-xl border border-forest-900/15 px-3 text-xs"
                      />
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setThreadBooking(b)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-mint-50 px-3 text-xs font-semibold text-forest-950 cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Message
                      </button>

                      {b.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            disabled={actionBusyId === b.id}
                            onClick={() => void handleOwnerAction(b, 'accepted')}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                          </button>
                          <button
                            type="button"
                            disabled={actionBusyId === b.id}
                            onClick={() => void handleOwnerAction(b, 'rejected')}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-red-50 px-3 text-xs font-semibold text-red-700 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        </>
                      )}

                      {b.status === 'accepted' && (
                        <button
                          type="button"
                          disabled={actionBusyId === b.id}
                          onClick={() => void handleOwnerAction(b, 'active')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-sky-700 px-3 text-xs font-semibold text-white cursor-pointer"
                        >
                          Mark Active
                        </button>
                      )}

                      {(b.status === 'accepted' || b.status === 'active') && (
                        <button
                          type="button"
                          disabled={actionBusyId === b.id}
                          onClick={() => void handleOwnerAction(b, 'completed')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-forest-900 px-3 text-xs font-semibold text-white cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Equipment Availability Calendar */}
          <section className="soft-card rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-leaf-700" />
                <h2 className="text-base font-bold text-forest-950">{c.calendarTitle}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear((y) => y - 1);
                    } else setCalMonth((m) => m - 1);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-50 cursor-pointer"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-bold text-forest-950 min-w-[110px] text-center">
                  {new Date(calYear, calMonth, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear((y) => y + 1);
                    } else setCalMonth((m) => m + 1);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-50 cursor-pointer"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-forest-900/60">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 tabular-nums">
              {calendarCells.map((cell, idx) => (
                <div
                  key={idx}
                  className={`flex h-10 flex-col items-center justify-center rounded-lg text-xs ${
                    !cell.day
                      ? 'bg-transparent'
                      : cell.count > 0
                      ? 'bg-forest-900 text-white font-bold'
                      : 'bg-mint-50/60 text-forest-950'
                  }`}
                >
                  {cell.day && (
                    <>
                      <span>{cell.day}</span>
                      {cell.count > 0 && <span className="text-[9px] text-mint-100">{cell.count} booked</span>}
                    </>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ---------------- MODALS ---------------- */}
      {showFormModal && (
        <EquipmentFormModal
          lang={lang}
          ownerId={user.uid}
          ownerName={displayName}
          ownerVerified={Boolean(user.emailVerified)}
          defaultDistrict={profile?.district || ''}
          defaultState={profile?.state || 'Tamil Nadu'}
          editingListing={editingListing}
          onClose={() => {
            setShowFormModal(false);
            setEditingListing(null);
          }}
          onSaved={() => {
            setShowFormModal(false);
            setEditingListing(null);
            setTab('owner');
            void loadAll();
          }}
        />
      )}

      {selectedListing && (
        <EquipmentDetailModal
          lang={lang}
          listing={selectedListing}
          ownerCompletedCount={completedByOwner[selectedListing.ownerId] || 0}
          listingReviews={reviewsByListing[selectedListing.id] || []}
          currentUserId={user.uid}
          currentUserName={displayName}
          currentUserVerified={Boolean(user.emailVerified)}
          defaultRenterLocation={[profile?.village, profile?.district].filter(Boolean).join(', ')}
          onClose={() => setSelectedListing(null)}
          onBooked={() => {
            setSelectedListing(null);
            setTab('rentals');
            void loadAll();
          }}
        />
      )}

      {threadBooking && (
        <BookingThreadModal
          lang={lang}
          booking={threadBooking}
          currentUserId={user.uid}
          currentUserName={displayName}
          onClose={() => setThreadBooking(null)}
        />
      )}

      {reviewBooking && (
        <div className="fixed inset-0 z-[960] flex items-center justify-center bg-forest-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={(e) => void handleSubmitReview(e)}
            className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl space-y-3"
          >
            <h3 className="text-base font-bold text-forest-950">Review {reviewBooking.listingName}</h3>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setReviewRating(n)}
                  className={`h-9 w-9 rounded-xl text-base font-bold cursor-pointer ${
                    reviewRating >= n ? 'bg-amber-100 text-amber-600' : 'bg-mint-50 text-forest-900/30'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              required
              rows={3}
              maxLength={600}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your honest experience with this equipment and owner…"
              className="w-full rounded-xl border border-forest-900/20 p-3 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReviewBooking(null)} className="min-h-[38px] rounded-xl bg-mint-50 px-4 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusyId === reviewBooking.id}
                className="min-h-[38px] rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
