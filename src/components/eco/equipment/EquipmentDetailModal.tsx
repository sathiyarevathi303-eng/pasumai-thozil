import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
  Tractor,
  Truck,
  X,
} from 'lucide-react';
import {
  EquipmentBlockRecord,
  EquipmentListingRecord,
  EquipmentPhotoRecord,
  EquipmentReviewRecord,
  Language,
  RentalRateUnit,
} from '../../../types';
import {
  CATEGORY_MAP,
  computeRentalEstimate,
  createRentalRequest,
  dateRangesOverlap,
  getConditionLabel,
  getRateForUnit,
  listListingBlocks,
  listListingPhotos,
} from '../../../lib/equipmentService';

interface EquipmentDetailModalProps {
  lang: Language;
  listing: EquipmentListingRecord;
  ownerCompletedCount: number;
  listingReviews: EquipmentReviewRecord[];
  currentUserId?: string;
  currentUserName: string;
  currentUserVerified: boolean;
  defaultRenterLocation?: string;
  onClose: () => void;
  onBooked: () => void;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setUTCDate(d.getUTCDate() + Math.max(0, days));
  return d.toISOString().slice(0, 10);
}

export function EquipmentDetailModal({
  lang,
  listing,
  ownerCompletedCount,
  listingReviews,
  currentUserId,
  currentUserName,
  currentUserVerified,
  defaultRenterLocation = '',
  onClose,
  onBooked,
}: EquipmentDetailModalProps) {
  const isOwner = currentUserId === listing.ownerId;
  const availableUnits: RentalRateUnit[] = useMemo(() => {
    const u: RentalRateUnit[] = [];
    if (listing.hourlyRateINR && listing.hourlyRateINR > 0) u.push('hourly');
    if (listing.dailyRateINR && listing.dailyRateINR > 0) u.push('daily');
    if (listing.weeklyRateINR && listing.weeklyRateINR > 0) u.push('weekly');
    return u.length > 0 ? u : ['daily'];
  }, [listing]);

  const [photos, setPhotos] = useState<EquipmentPhotoRecord[]>([]);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [blocks, setBlocks] = useState<EquipmentBlockRecord[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);

  const todayStr = new Date().toISOString().slice(0, 10);
  const [rateUnit, setRateUnit] = useState<RentalRateUnit>(availableUnits[0]);
  const [duration, setDuration] = useState(1);
  const [startDate, setStartDate] = useState(todayStr);
  const [needsDelivery, setNeedsDelivery] = useState(false);
  const [renterLocation, setRenterLocation] = useState(defaultRenterLocation);
  const [purposeNote, setPurposeNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingMeta(true);
    Promise.all([
      listListingPhotos(listing.id).catch(() => []),
      listListingBlocks(listing.id).catch(() => []),
    ])
      .then(([p, b]) => {
        if (!active) return;
        setPhotos(p);
        setBlocks(b);
      })
      .finally(() => active && setLoadingMeta(false));
    return () => {
      active = false;
    };
  }, [listing.id]);

  const endDate = useMemo(() => {
    if (rateUnit === 'hourly') return startDate;
    if (rateUnit === 'daily') return addDays(startDate, Math.max(0, duration - 1));
    return addDays(startDate, Math.max(0, duration * 7 - 1));
  }, [rateUnit, startDate, duration]);

  const unitRateINR = getRateForUnit(listing, rateUnit);
  const estimate = computeRentalEstimate({
    unitRateINR,
    duration,
    needsDelivery,
    deliveryChargeINR: listing.deliveryChargeINR || 0,
    refundableDepositINR: listing.depositINR || 0,
  });

  const conflictingBlock = useMemo(
    () => blocks.find((b) => dateRangesOverlap(startDate, endDate, b.startDate, b.endDate)),
    [blocks, startDate, endDate]
  );

  const avgRating = useMemo(() => {
    if (listingReviews.length === 0) return null;
    return (listingReviews.reduce((s, r) => s + r.rating, 0) / listingReviews.length).toFixed(1);
  }, [listingReviews]);

  const gallery = photos.length > 0 ? photos.map((p) => p.dataUrl) : listing.thumbnailUrl ? [listing.thumbnailUrl] : [];

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !currentUserVerified) {
      setError('Please sign in with a verified Google account to request equipment rentals.');
      return;
    }
    if (isOwner) {
      setError('You cannot submit a rental request for your own equipment.');
      return;
    }
    if (conflictingBlock) {
      setError(`Unavailable: overlaps confirmed booking (${conflictingBlock.startDate} to ${conflictingBlock.endDate}).`);
      return;
    }
    if (unitRateINR <= 0) {
      setError('Invalid rate for selected unit.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createRentalRequest({
        listingId: listing.id,
        listingName: listing.name,
        listingCategory: listing.category,
        ownerId: listing.ownerId,
        ownerName: listing.ownerName,
        renterId: currentUserId,
        renterName: currentUserName,
        renterLocation: renterLocation.trim() || undefined,
        rateUnit,
        unitRateINR,
        duration,
        startDate,
        endDate,
        needsDelivery: listing.deliveryAvailable && needsDelivery,
        rentalAmountINR: estimate.rentalAmountINR,
        deliveryChargeINR: estimate.deliveryChargeINR,
        refundableDepositINR: estimate.refundableDepositINR,
        estimatedTotalINR: estimate.estimatedTotalINR,
        purposeNote: purposeNote.trim() || undefined,
      });
      setSuccess(true);
      window.setTimeout(() => {
        onBooked();
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send rental request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[950] flex items-end sm:items-center justify-center bg-forest-950/65 p-0 sm:p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-leaf-700">
              {CATEGORY_MAP[listing.category]?.[lang] || listing.category} · {getConditionLabel(listing.condition, lang)}
            </p>
            <h2 className="text-xl font-bold text-forest-950">{listing.name}</h2>
            <p className="text-xs text-forest-900/70">
              {[listing.brand, listing.model, listing.manufacturingYear].filter(Boolean).join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Gallery */}
        <div className="space-y-2">
          <div className="h-56 sm:h-64 w-full overflow-hidden rounded-2xl bg-mint-50 flex items-center justify-center">
            {gallery[selectedPhotoIdx] ? (
              <img src={gallery[selectedPhotoIdx]} alt={listing.name} className="h-full w-full object-cover" />
            ) : (
              <Tractor className="h-16 w-16 text-forest-900/25" />
            )}
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {gallery.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedPhotoIdx(idx)}
                  className={`h-14 w-16 shrink-0 overflow-hidden rounded-xl border-2 cursor-pointer ${
                    selectedPhotoIdx === idx ? 'border-forest-900' : 'border-transparent opacity-70'
                  }`}
                >
                  <img src={src} alt={`Thumb ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Description & Owner Trust */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-7 space-y-3 text-sm text-forest-900/85">
            <p className="leading-relaxed whitespace-pre-wrap">{listing.description}</p>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-lg bg-mint-50 px-2.5 py-1 font-medium text-forest-900">
                <MapPin className="h-3.5 w-3.5 text-leaf-700" />
                {listing.generalLocation}, {listing.district}, {listing.state}
              </span>
              {listing.deliveryAvailable && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-900">
                  <Truck className="h-3.5 w-3.5" />
                  Delivery ₹{listing.deliveryChargeINR ?? 0}
                </span>
              )}
            </div>
            {listing.serviceArea && <p className="text-xs text-forest-900/65">Service Area: {listing.serviceArea}</p>}
            {listing.availabilityNote && <p className="text-xs text-forest-900/75">Availability: {listing.availabilityNote}</p>}
          </div>

          <div className="md:col-span-5 rounded-2xl bg-mint-50/70 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-forest-950 text-sm">{listing.ownerName}</p>
              {listing.ownerVerified && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                  <ShieldCheck className="h-3 w-3" /> Email Verified
                </span>
              )}
            </div>
            <p className="text-forest-900/70">
              {listing.district}, {listing.state} (exact address kept private)
            </p>
            <div className="flex flex-wrap gap-3 pt-1 font-semibold text-forest-950 tabular-nums">
              <span>{ownerCompletedCount} completed rentals</span>
              <span>
                {avgRating ? `★ ${avgRating} (${listingReviews.length})` : 'No reviews yet'}
              </span>
            </div>
            <p className="pt-1 text-[10px] text-forest-900/60">
              Use the booking request to coordinate pickup and direct contact privately inside the app.
            </p>
          </div>
        </div>

        {/* Confirmed Unavailable Dates */}
        <div className="rounded-2xl border border-forest-900/10 bg-cream-50/60 p-3.5 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-forest-950">
            <Calendar className="h-4 w-4 text-leaf-700" />
            <span>{lang === 'ta' ? 'ஏற்கனவே முன்பதிவு செய்யப்பட்ட தேதிகள்' : 'Confirmed Booked Dates (Unavailable)'}</span>
          </div>
          {loadingMeta ? (
            <Loader2 className="h-4 w-4 animate-spin text-leaf-600" />
          ) : blocks.length === 0 ? (
            <p className="text-forest-900/70">No confirmed bookings currently block this equipment.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {blocks.map((b) => (
                <span key={b.id} className="rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-900 tabular-nums">
                  {b.startDate} → {b.endDate}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Request Rental Form + Price Calculator */}
        {success ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-1.5">
            <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-700" />
            <p className="text-sm font-bold text-emerald-950">
              {lang === 'ta' ? 'வாடகை கோரிக்கை அனுப்பப்பட்டது!' : 'Rental request sent to owner!'}
            </p>
            <p className="text-xs text-emerald-900/80">Track status and message the owner from My Rentals.</p>
          </div>
        ) : !isOwner ? (
          <form onSubmit={(e) => void handleBook(e)} className="rounded-2xl border border-forest-900/15 bg-white p-4 space-y-3.5">
            <h3 className="text-sm font-bold text-forest-950">
              {lang === 'ta' ? 'வாடகை கோரிக்கை & விலை கணக்கிடுதல்' : 'Request Rental & Estimate Calculator'}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-semibold text-forest-900 mb-1">Rate Unit</label>
                <select
                  value={rateUnit}
                  onChange={(e) => setRateUnit(e.target.value as RentalRateUnit)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/20 bg-white px-2.5 text-xs"
                >
                  {availableUnits.map((u) => (
                    <option key={u} value={u}>
                      {u.charAt(0).toUpperCase() + u.slice(1)} (₹{getRateForUnit(listing, u)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-forest-900 mb-1">
                  Duration ({rateUnit === 'hourly' ? 'hours' : rateUnit === 'daily' ? 'days' : 'weeks'})
                </label>
                <input
                  type="number"
                  min={1}
                  max={rateUnit === 'hourly' ? 24 : 90}
                  value={duration}
                  onChange={(e) => setDuration(Math.max(1, Number(e.target.value) || 1))}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/20 px-3 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-forest-900 mb-1">Start Date</label>
                <input
                  type="date"
                  min={todayStr}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/20 px-3 text-xs tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                value={renterLocation}
                onChange={(e) => setRenterLocation(e.target.value)}
                placeholder="Your village / general farm area (optional)"
                maxLength={120}
                className="min-h-[40px] rounded-xl border border-forest-900/20 px-3 text-xs"
              />
              <input
                value={purposeNote}
                onChange={(e) => setPurposeNote(e.target.value)}
                placeholder="Crop / field work note for owner (optional)"
                maxLength={500}
                className="min-h-[40px] rounded-xl border border-forest-900/20 px-3 text-xs"
              />
            </div>

            {listing.deliveryAvailable && (
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={needsDelivery}
                  onChange={(e) => setNeedsDelivery(e.target.checked)}
                  className="h-4 w-4 accent-forest-900"
                />
                <span>Request delivery (+₹{listing.deliveryChargeINR ?? 0})</span>
              </label>
            )}

            {/* Conflict Warning */}
            {conflictingBlock && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Conflict detected: dates {startDate} → {endDate} overlap a confirmed booking ({conflictingBlock.startDate} →{' '}
                  {conflictingBlock.endDate}). Please choose different dates.
                </span>
              </div>
            )}

            {/* Transparent Rental Price Estimate */}
            <div className="rounded-xl bg-mint-50 p-3.5 text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-forest-900/75">
                  Rental Amount (₹{unitRateINR} × {duration})
                </span>
                <span className="font-semibold text-forest-950">₹{estimate.rentalAmountINR.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-forest-900/75">Delivery Charge</span>
                <span className="font-semibold text-forest-950">₹{estimate.deliveryChargeINR.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-forest-900/75">Refundable Deposit (separate)</span>
                <span className="font-semibold text-forest-950">₹{estimate.refundableDepositINR.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-forest-900/15 pt-1.5 text-sm font-bold text-forest-950">
                <span>Estimated Total</span>
                <span>₹{estimate.estimatedTotalINR.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[10px] text-forest-900/65 pt-0.5">
                Rental period: {startDate} → {endDate}. Estimate only — no online payment is processed; settle directly with the owner.
              </p>
            </div>

            {error && <p className="text-xs font-medium text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={submitting || Boolean(conflictingBlock) || !currentUserId}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-forest-900 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {!currentUserId
                  ? 'Sign in to Request Rental'
                  : lang === 'ta'
                  ? 'வாடகை கோரிக்கை அனுப்பு'
                  : 'Send Rental Request'}
              </span>
            </button>
          </form>
        ) : (
          <p className="rounded-xl bg-mint-50 p-3 text-xs font-medium text-forest-900">
            This is your own listing. Manage incoming requests from the Owner Dashboard.
          </p>
        )}

        {/* Real Reviews from Completed Rentals */}
        <div className="space-y-2 border-t border-forest-900/10 pt-4">
          <h3 className="text-sm font-bold text-forest-950 flex items-center gap-1.5">
            <Star className="h-4 w-4 text-amber-500" />
            <span>Reviews from Completed Rentals ({listingReviews.length})</span>
          </h3>
          {listingReviews.length === 0 ? (
            <p className="text-xs text-forest-900/65">No reviews yet. Only renters with completed bookings can leave a review.</p>
          ) : (
            <div className="space-y-2">
              {listingReviews.map((rev) => (
                <div key={rev.id} className="rounded-xl bg-mint-50/50 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-forest-950">{rev.reviewerName}</span>
                    <span className="font-semibold text-amber-700">{'★'.repeat(rev.rating)}</span>
                  </div>
                  <p className="text-forest-900/80">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
