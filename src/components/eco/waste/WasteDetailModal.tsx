import { useEffect, useState } from 'react';
import {
  Calendar,
  Droplets,
  Loader2,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import {
  Language,
  WasteListingRecord,
  WastePhotoRecord,
} from '../../../types';
import {
  getWasteCategoryLabel,
  WASTE_MOISTURE_LABELS,
  WASTE_UNIT_LABELS,
} from '../../../lib/wasteData';
import {
  computeWasteOrderEstimate,
  createWasteOrder,
  listWastePhotos,
} from '../../../lib/wasteService';
import { createOwned } from '../../../lib/ecoService';

interface WasteDetailModalProps {
  lang: Language;
  listing: WasteListingRecord;
  currentUserId?: string | null;
  currentUserName: string;
  isVerifiedUser: boolean;
  onRequireSignIn: () => void;
  onClose: () => void;
  onOrderCreated: () => void;
}

export function WasteDetailModal({
  lang,
  listing,
  currentUserId,
  currentUserName,
  isVerifiedUser,
  onRequireSignIn,
  onClose,
  onOrderCreated,
}: WasteDetailModalProps) {
  const isOwner = Boolean(currentUserId && currentUserId === listing.ownerId);
  const [photos, setPhotos] = useState<WastePhotoRecord[]>([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loadingPhotos, setLoadingPhotos] = useState(true);

  const [quantity, setQuantity] = useState(String(Math.min(10, Math.max(1, listing.availableQty || 1))));
  const [fulfillmentMode, setFulfillmentMode] = useState<'pickup' | 'delivery'>(
    listing.pickupAvailable ? 'pickup' : 'delivery'
  );
  const [buyerLocation, setBuyerLocation] = useState('');
  const [buyerNote, setBuyerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await listWastePhotos(listing.id);
        if (active) setPhotos(list);
      } catch {
        if (active) setPhotos([]);
      } finally {
        if (active) setLoadingPhotos(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [listing.id]);

  const gallery = photos.length
    ? photos.map((p) => p.dataUrl)
    : listing.thumbnailUrl
    ? [listing.thumbnailUrl]
    : [];

  const qtyNum = Math.max(0, Number(quantity) || 0);
  const estimate = computeWasteOrderEstimate({
    unitPriceINR: listing.pricePerUnitINR,
    quantity: qtyNum,
    fulfillmentMode,
    deliveryChargeINR: listing.deliveryChargeINR,
  });

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !isVerifiedUser) {
      onRequireSignIn();
      return;
    }
    if (isOwner) return;
    if (!Number.isFinite(qtyNum) || qtyNum <= 0 || qtyNum > listing.availableQty) {
      setError(
        lang === 'ta'
          ? `0-க்கு மேல் மற்றும் ${listing.availableQty} ${WASTE_UNIT_LABELS[listing.unit][lang]}-க்கு உட்பட்ட அளவை உள்ளிடவும்.`
          : `Enter a quantity between 0 and ${listing.availableQty} ${WASTE_UNIT_LABELS[listing.unit][lang]}.`
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await createWasteOrder({
        listing,
        buyerId: currentUserId,
        buyerName: currentUserName,
        buyerLocation: buyerLocation.trim() || undefined,
        quantity: qtyNum,
        fulfillmentMode,
        buyerNote: buyerNote.trim() || undefined,
      });

      // Record owner-scoped confirmation in the buyer's own notification inbox
      try {
        await createOwned('notifications', 'ntf', currentUserId, {
          title:
            listing.listingMode === 'share'
              ? `Collection request sent: ${listing.title}`.slice(0, 140)
              : `Waste purchase request sent: ${listing.title}`.slice(0, 140),
          body: `${qtyNum} ${WASTE_UNIT_LABELS[listing.unit].en} · Est. ₹${estimate.totalEstimateINR.toLocaleString('en-IN')} from ${listing.ownerName}`.slice(0, 500),
          category: 'market',
          read: false,
        });
      } catch {
        // Non-blocking notification save
      }

      onOrderCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-3 sm:p-5">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-leaf-700">
              {getWasteCategoryLabel(listing.category, lang)} ·{' '}
              {listing.listingMode === 'share'
                ? lang === 'ta' ? 'இலவச சமூகப் பகிர்வு' : 'Free Community Share'
                : lang === 'ta' ? 'விற்பனைக்கு' : 'For Sale'}
              {listing.groupCollection
                ? lang === 'ta' ? ' · குழு சேகரிப்பு' : ' · Group collection'
                : ''}
            </p>
            <h2 className="mt-1 text-xl font-bold text-forest-950">{listing.title}</h2>
            <p className="mt-0.5 text-xs text-forest-900/65">{listing.wasteType}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Photo Gallery */}
        {gallery.length > 0 ? (
          <div className="space-y-2">
            <img
              src={gallery[activePhoto] || gallery[0]}
              alt={listing.title}
              className="h-60 w-full rounded-2xl object-cover bg-mint-50"
            />
            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActivePhoto(i)}
                    className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 cursor-pointer ${
                      activePhoto === i ? 'border-forest-900' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={src} alt={`Thumb ${i + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          !loadingPhotos && (
            <div className="flex h-36 items-center justify-center rounded-2xl bg-mint-50 text-forest-900/40">
              <Package className="h-10 w-10" />
            </div>
          )
        )}

        {/* Key Specs */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
          <div className="rounded-2xl bg-mint-50/75 p-3">
            <p className="text-forest-900/60">{lang === 'ta' ? 'விலை' : 'Price'}</p>
            <p className="mt-0.5 text-sm font-bold text-forest-950 tabular-nums">
              {listing.listingMode === 'share'
                ? lang === 'ta' ? 'இலவசம்' : 'Free'
                : `₹${listing.pricePerUnitINR.toLocaleString('en-IN')}/${WASTE_UNIT_LABELS[listing.unit][lang]}`}
            </p>
          </div>
          <div className="rounded-2xl bg-mint-50/75 p-3">
            <p className="text-forest-900/60">{lang === 'ta' ? 'இருப்பு' : 'Available'}</p>
            <p className="mt-0.5 text-sm font-bold text-forest-950 tabular-nums">
              {listing.availableQty} {WASTE_UNIT_LABELS[listing.unit][lang]}
            </p>
          </div>
          <div className="rounded-2xl bg-mint-50/75 p-3">
            <p className="text-forest-900/60 flex items-center gap-1">
              <Droplets className="h-3 w-3" /> {lang === 'ta' ? 'ஈரப்பதம்' : 'Moisture'}
            </p>
            <p className="mt-0.5 text-sm font-bold text-forest-950">
              {WASTE_MOISTURE_LABELS[listing.moistureCondition][lang]}
            </p>
          </div>
          <div className="rounded-2xl bg-mint-50/75 p-3">
            <p className="text-forest-900/60 flex items-center gap-1">
              <Truck className="h-3 w-3" /> {lang === 'ta' ? 'வழங்கல்' : 'Fulfillment'}
            </p>
            <p className="mt-0.5 text-xs font-bold text-forest-950">
              {[
                listing.pickupAvailable ? (lang === 'ta' ? 'நேரில்' : 'Pickup') : '',
                listing.deliveryAvailable
                  ? `${lang === 'ta' ? 'டெலிவரி' : 'Delivery'} (₹${listing.deliveryChargeINR})`
                  : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>

        <div className="space-y-2 text-xs leading-relaxed text-forest-900/80">
          <p>{listing.description}</p>
          <p className="flex items-center gap-1.5 text-forest-900/70">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-leaf-600" />
            <span>
              {[listing.generalLocation, listing.village, listing.city, listing.district, listing.state, listing.pinCode]
                .filter(Boolean)
                .join(', ')}
            </span>
          </p>
          {listing.storageMethod && (
            <p><strong>{lang === 'ta' ? 'சேமிப்பு:' : 'Storage:'}</strong> {listing.storageMethod}</p>
          )}
          {listing.collectionDate && (
            <p className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-forest-800" />
              <span><strong>{lang === 'ta' ? 'சேகரிப்பு தேதி:' : 'Collection date:'}</strong> {listing.collectionDate}</span>
            </p>
          )}
          <p>
            <strong>{lang === 'ta' ? 'வழங்குபவர்:' : 'Listed by:'}</strong> {listing.ownerName}
          </p>
        </div>

        {/* Request Form */}
        {!isOwner && listing.availableQty > 0 && (
          <form onSubmit={handleRequest} className="rounded-2xl border border-forest-900/12 bg-cream-50/70 p-4 space-y-3">
            <h3 className="text-sm font-bold text-forest-950 flex items-center gap-1.5">
              <ShoppingBag className="h-4 w-4 text-leaf-600" />
              <span>
                {listing.listingMode === 'share'
                  ? lang === 'ta' ? 'இலவச சேகரிப்புக் கோரிக்கை' : 'Request Free Collection'
                  : lang === 'ta' ? 'கொள்முதல் கோரிக்கை அனுப்பு' : 'Send Purchase Request'}
              </span>
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-forest-900/80 mb-1">
                  {lang === 'ta' ? `அளவு (${WASTE_UNIT_LABELS[listing.unit][lang]})` : `Quantity (${WASTE_UNIT_LABELS[listing.unit][lang]})`}
                </label>
                <input
                  type="number"
                  min="0.1"
                  max={listing.availableQty}
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-forest-900/80 mb-1">
                  {lang === 'ta' ? 'பெறும் முறை' : 'Fulfillment'}
                </label>
                <select
                  value={fulfillmentMode}
                  onChange={(e) => setFulfillmentMode(e.target.value as 'pickup' | 'delivery')}
                  className="w-full min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none"
                >
                  {listing.pickupAvailable && (
                    <option value="pickup">{lang === 'ta' ? 'நேரில் எடுத்தல் (Pickup)' : 'Farm pickup'}</option>
                  )}
                  {listing.deliveryAvailable && (
                    <option value="delivery">
                      {lang === 'ta' ? `விநியோகம் (₹${listing.deliveryChargeINR})` : `Delivery (+₹${listing.deliveryChargeINR})`}
                    </option>
                  )}
                </select>
              </div>
              <input
                type="text"
                value={buyerLocation}
                onChange={(e) => setBuyerLocation(e.target.value)}
                placeholder={lang === 'ta' ? 'உங்கள் பகுதி / கிராமம் (விருப்பம்)' : 'Your general location (optional)'}
                className="sm:col-span-2 min-h-[38px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs outline-none"
              />
              <textarea
                rows={2}
                value={buyerNote}
                onChange={(e) => setBuyerNote(e.target.value)}
                placeholder={lang === 'ta' ? 'சேகரிப்பு தேதி அல்லது குறிப்பு...' : 'Preferred pickup time, vehicle info, or note...'}
                className="sm:col-span-2 rounded-xl border border-forest-900/15 bg-white px-3 py-2 text-xs outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-forest-900/8">
              <div className="text-xs text-forest-900/80 tabular-nums">
                {lang === 'ta' ? 'மதிப்பிடப்பட்ட மொத்தம்:' : 'Estimated total:'}{' '}
                <strong className="text-sm text-forest-950">
                  ₹{estimate.totalEstimateINR.toLocaleString('en-IN')}
                </strong>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>
                  {listing.listingMode === 'share'
                    ? lang === 'ta' ? 'சேகரிப்புக் கோரிக்கை' : 'Request Collection'
                    : lang === 'ta' ? 'கோரிக்கை அனுப்பு' : 'Send Request'}
                </span>
              </button>
            </div>
            {error && <p className="text-xs text-red-700">{error}</p>}
          </form>
        )}

        {isOwner && (
          <p className="rounded-xl bg-mint-50 px-3.5 py-2.5 text-xs text-forest-900">
            {lang === 'ta'
              ? 'இது உங்கள் சொந்தப் பட்டியல். "எனது செயல்பாடுகள் & ஆர்டர்கள்" பிரிவில் நிர்வகிக்கலாம்.'
              : 'This is your listing. Manage edits, pauses, and incoming requests under My Activities & Orders.'}
          </p>
        )}
      </div>
    </div>
  );
}
