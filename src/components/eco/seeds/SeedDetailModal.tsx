import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Flag,
  Loader2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Truck,
  X,
} from 'lucide-react';
import {
  Language,
  SeedFulfillmentMode,
  SeedListingRecord,
  SeedPaymentMethod,
  SeedPhotoRecord,
  SeedReportReason,
} from '../../../types';
import {
  computeSeedOrderEstimate,
  createSeedOrderRequest,
  getPaymentMethodLabel,
  getReportReasonLabel,
  getSeedTypeLabel,
  getSeedUnitLabel,
  isExpired,
  isExpiringSoon,
  listSeedPhotos,
  SEED_CATEGORY_MAP,
  submitSeedReport,
} from '../../../lib/seedService';

interface Props {
  lang: Language;
  listing: SeedListingRecord;
  currentUserId: string;
  currentUserName: string;
  currentUserLocation?: string;
  isSaved: boolean;
  onToggleSave: () => void;
  onClose: () => void;
  onOrderCreated: (orderId: string) => void;
}

export function SeedDetailModal({
  lang,
  listing,
  currentUserId,
  currentUserName,
  currentUserLocation,
  isSaved,
  onToggleSave,
  onClose,
  onOrderCreated,
}: Props) {
  const isTa = lang === 'ta';
  const isOwnListing = listing.ownerId === currentUserId;
  const expired = isExpired(listing.expiryDate);
  const expiring = isExpiringSoon(listing.expiryDate, 30);

  const [photos, setPhotos] = useState<SeedPhotoRecord[]>([]);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);

  const defaultMode: SeedFulfillmentMode = listing.pickupAvailable
    ? 'pickup'
    : 'delivery';
  const [quantity, setQuantity] = useState(String(Math.min(Math.max(1, listing.minOrderQty), Math.max(1, listing.availableQty))));
  const [fulfillmentMode, setFulfillmentMode] = useState<SeedFulfillmentMode>(defaultMode);
  const [paymentMethod, setPaymentMethod] = useState<SeedPaymentMethod>(
    defaultMode === 'pickup' ? 'cash_on_pickup' : 'cash_on_delivery'
  );
  const [buyerNote, setBuyerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<SeedReportReason>('misleading_info');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSent, setReportSent] = useState(false);

  useEffect(() => {
    let active = true;
    listSeedPhotos(listing.id)
      .then((rows) => {
        if (active) setPhotos(rows);
      })
      .catch(() => {
        // fallback to thumbnail
      });
    return () => {
      active = false;
    };
  }, [listing.id]);

  const gallery = useMemo(() => {
    if (photos.length > 0) return photos.map((p) => p.dataUrl);
    if (listing.thumbnailUrl) return [listing.thumbnailUrl];
    return [];
  }, [photos, listing.thumbnailUrl]);

  const parsedQty = Math.max(0, Number(quantity) || 0);
  const estimate = computeSeedOrderEstimate({
    unitPriceINR: listing.pricePerUnitINR,
    quantity: parsedQty,
    fulfillmentMode,
    deliveryChargeINR: listing.deliveryChargeINR,
  });

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (expired) {
      setError(isTa ? 'இந்த விதை காலாவதியாகிவிட்டது.' : 'This seed batch has expired and cannot be ordered.');
      return;
    }
    setSubmitting(true);
    try {
      const orderId = await createSeedOrderRequest({
        listing,
        buyerId: currentUserId,
        buyerName: currentUserName,
        buyerLocation: currentUserLocation,
        quantity: parsedQty,
        fulfillmentMode,
        paymentMethod,
        buyerNote,
      });
      onOrderCreated(orderId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit order request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    try {
      await submitSeedReport({
        listingId: listing.id,
        listingName: listing.name,
        reporterId: currentUserId,
        reason: reportReason,
        details: reportDetails,
      });
      setReportSent(true);
      setReportDetails('');
      setTimeout(() => {
        setReportOpen(false);
        setReportSent(false);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit report.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-3 sm:p-5 backdrop-blur-xs">
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-forest-900/10 pb-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="rounded-lg bg-mint-50 px-2.5 py-0.5 text-forest-900">
                {SEED_CATEGORY_MAP[listing.category]?.[lang]}
              </span>
              <span className="rounded-lg bg-stone-100 px-2.5 py-0.5 text-stone-800">
                {getSeedTypeLabel(listing.seedType, lang)}
              </span>
              {listing.isOrganic && (
                <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-900">
                  {isTa ? 'இயற்கை (விற்பனையாளர் குறிப்பு)' : 'Organic (Seller Claim)'}
                </span>
              )}
              {listing.certificationVerified && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-forest-900 px-2 py-0.5 text-white">
                  <ShieldCheck className="h-3 w-3" />
                  {isTa ? 'சான்றிதழ் சரிபார்க்கப்பட்டது' : 'Cert Verified'}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-forest-950">{listing.name}</h2>
            <p className="text-xs text-forest-900/65">
              {listing.cropName} · {isTa ? 'ரகம்' : 'Variety'}: <strong className="text-forest-950">{listing.variety}</strong>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleSave}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border cursor-pointer ${
                isSaved ? 'bg-forest-900 text-white border-forest-900' : 'bg-mint-50 text-forest-900 border-forest-900/10'
              }`}
              title={isSaved ? 'Remove from Saved' : 'Save Seed'}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-950 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Photos & Details */}
          <div className="lg:col-span-7 space-y-4">
            <div className="overflow-hidden rounded-2xl bg-mint-50 aspect-[16/10] flex items-center justify-center border border-forest-900/10">
              {gallery[selectedPhotoIdx] ? (
                <img
                  src={gallery[selectedPhotoIdx]}
                  alt={listing.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-forest-900/45">
                  <Sprout className="h-12 w-12" />
                  <span className="text-xs">{isTa ? 'புகைப்படம் இல்லை' : 'No photo uploaded by seller'}</span>
                </div>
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
                      idx === selectedPhotoIdx ? 'border-forest-900' : 'border-transparent'
                    }`}
                  >
                    <img src={src} alt="thumb" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <p className="text-sm leading-relaxed text-forest-900/85">{listing.description}</p>

            {/* Expiry Alert */}
            {(expired || expiring) && (
              <div
                className={`rounded-2xl p-3 text-xs flex items-start gap-2 border ${
                  expired
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {expired
                    ? isTa
                      ? `காலாவதியான விதை (${listing.expiryDate}). ஆர்டர் செய்வதற்கு முன் விற்பனையாளரிடம் சரிபார்க்கவும்.`
                      : `This batch expired on ${listing.expiryDate}. Orders are blocked for safety.`
                    : isTa
                    ? `கவனம்: ${listing.expiryDate} அன்று காலாவதியாக உள்ளது.`
                    : `Expiring soon: validity date is ${listing.expiryDate}.`}
                </span>
              </div>
            )}

            {/* Seed Quality & Certification Specs */}
            <div className="rounded-2xl bg-cream-50 p-4 border border-forest-900/10 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-forest-900">
                {isTa ? 'விதைத் தரம் மற்றும் சான்றிதழ் விவரம்' : 'Seed Quality & Certification Details'}
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-forest-900/60">{isTa ? 'பேக்கிங்' : 'Packaging'}: </span>
                  <span className="font-semibold text-forest-950">{listing.packagingDetails || '—'}</span>
                </div>
                <div>
                  <span className="text-forest-900/60">{isTa ? 'அறுவடை தேதி' : 'Harvest Date'}: </span>
                  <span className="font-semibold text-forest-950">{listing.harvestDate || '—'}</span>
                </div>
                <div>
                  <span className="text-forest-900/60">{isTa ? 'முளைப்புத் திறன் (குறிப்பு)' : 'Germination (Reported)'}: </span>
                  <span className="font-semibold text-forest-950">
                    {listing.germinationPct !== undefined ? `${listing.germinationPct}%` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-forest-900/60">{isTa ? 'சோதனை தேதி' : 'Test Date'}: </span>
                  <span className="font-semibold text-forest-950">{listing.germinationTestDate || '—'}</span>
                </div>
                <div>
                  <span className="text-forest-900/60">{isTa ? 'காலாவதி தேதி' : 'Expiry Date'}: </span>
                  <span className="font-semibold text-forest-950">{listing.expiryDate || '—'}</span>
                </div>
                <div>
                  <span className="text-forest-900/60">{isTa ? 'லாட் எண்' : 'Lot Number'}: </span>
                  <span className="font-semibold text-forest-950">{listing.lotNumber || '—'}</span>
                </div>
              </div>
              {listing.storageInfo && (
                <p className="text-xs text-forest-900/75">
                  <strong>{isTa ? 'சேமிப்பு:' : 'Storage:'}</strong> {listing.storageInfo}
                </p>
              )}
              {listing.seedTreatment && (
                <p className="text-xs text-forest-900/75">
                  <strong>{isTa ? 'விதை நேர்த்தி:' : 'Treatment:'}</strong> {listing.seedTreatment}
                </p>
              )}
              {listing.certificationClaimed && (
                <div className="mt-2 rounded-xl bg-white p-2.5 border border-forest-900/10 text-xs space-y-0.5">
                  <div className="flex items-center gap-1.5 font-semibold text-forest-950">
                    {listing.certificationVerified ? (
                      <>
                        <ShieldCheck className="h-3.5 w-3.5 text-leaf-700" />
                        <span>{isTa ? 'சரிபார்க்கப்பட்ட சான்றிதழ்' : 'Verified Certification'}</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        <span>{isTa ? 'சரிபார்க்கப்படாத விற்பனையாளர் குறிப்பு' : 'Seller-Claimed (Not Independently Verified)'}</span>
                      </>
                    )}
                  </div>
                  {listing.certificationNumber && <p>Cert #: {listing.certificationNumber}</p>}
                  {listing.issuingAuthority && <p>Authority: {listing.issuingAuthority}</p>}
                </div>
              )}
            </div>

            {/* Seller Info */}
            <div className="rounded-2xl bg-mint-50/70 p-4 border border-forest-900/10 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium text-forest-900/60">{isTa ? 'விற்பனையாளர்' : 'Seller'}</p>
                <p className="text-sm font-bold text-forest-950">{listing.ownerName}</p>
                <p className="flex items-center gap-1 text-xs text-forest-900/75 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-leaf-700" />
                  {[listing.generalLocation, listing.village, listing.city, listing.district, listing.pinCode]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                  {listing.sellerEmailVerified && (
                    <span className="rounded-md bg-white border border-forest-900/15 px-2 py-0.5 text-forest-900">
                      Email Verified
                    </span>
                  )}
                  {listing.sellerVerified && (
                    <span className="rounded-md bg-forest-900 px-2 py-0.5 text-white">
                      Verified Seller
                    </span>
                  )}
                </div>
              </div>
              {!isOwnListing && (
                <button
                  type="button"
                  onClick={() => setReportOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl bg-white border border-red-200 px-3 py-1.5 text-[11px] font-semibold text-red-700 cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{isTa ? 'புகார் செய்' : 'Report Listing'}</span>
                </button>
              )}
            </div>

            {reportOpen && (
              <form onSubmit={handleReport} className="rounded-2xl bg-red-50/70 border border-red-200 p-4 space-y-2.5">
                <p className="text-xs font-bold text-red-900">
                  {isTa ? 'தவறான அல்லது காலாவதியான பட்டியலைப் புகாரளி' : 'Report Misleading / Expired Listing'}
                </p>
                {reportSent ? (
                  <p className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    {isTa ? 'புகார் பதிவு செய்யப்பட்டது.' : 'Report submitted for admin review.'}
                  </p>
                ) : (
                  <>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value as SeedReportReason)}
                      className="min-h-[38px] w-full rounded-xl border border-red-200 bg-white px-3 text-xs"
                    >
                      {(['misleading_info', 'expired_seed', 'fake_certification', 'incorrect_price', 'spam_other'] as SeedReportReason[]).map(
                        (r) => (
                          <option key={r} value={r}>
                            {getReportReasonLabel(r, lang)}
                          </option>
                        )
                      )}
                    </select>
                    <textarea
                      required
                      rows={2}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder={isTa ? 'புகார் விவரங்களை எழுதுங்கள்…' : 'Describe the issue briefly…'}
                      className="w-full rounded-xl border border-red-200 bg-white p-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="min-h-[36px] rounded-xl bg-red-700 px-4 text-xs font-semibold text-white cursor-pointer"
                    >
                      {isTa ? 'புகார் அனுப்பு' : 'Submit Report'}
                    </button>
                  </>
                )}
              </form>
            )}
          </div>

          {/* Right: Order / Purchase Request Box */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-forest-900/15 bg-mint-50/40 p-4 sm:p-5 space-y-4">
              <div className="flex items-end justify-between border-b border-forest-900/10 pb-3">
                <div>
                  <p className="text-[11px] font-medium text-forest-900/60">{isTa ? 'விதை விலை' : 'Listed Price'}</p>
                  <p className="text-2xl font-bold text-forest-950 tabular-nums">
                    ₹{listing.pricePerUnitINR}
                    <span className="text-xs font-semibold text-forest-900/65">
                      {' '}
                      / {getSeedUnitLabel(listing.unit, lang)}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-forest-900/60">{isTa ? 'இருப்பு அளவு' : 'In Stock'}</p>
                  <p className={`text-sm font-bold tabular-nums ${listing.availableQty > 0 ? 'text-leaf-700' : 'text-red-700'}`}>
                    {listing.availableQty} {getSeedUnitLabel(listing.unit, lang)}
                  </p>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">{error}</div>
              )}

              {isOwnListing ? (
                <p className="rounded-xl bg-white p-3 text-xs text-forest-900/75 border border-forest-900/10">
                  {isTa
                    ? 'இது உங்கள் சொந்த விதைப் பட்டியல். இருப்பு மற்றும் ஆர்டர்களை "என் விதைகள்" அல்லது "விற்பனைகள்" பகுதியில் நிர்வகிக்கவும்.'
                    : 'This is your own listing. Manage stock and incoming orders from My Seed Listings / My Sales.'}
                </p>
              ) : listing.availableQty <= 0 ? (
                <p className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-800 border border-red-200">
                  {isTa ? 'தற்போது இருப்பு இல்லை (Out of Stock)' : 'Currently out of stock.'}
                </p>
              ) : (
                <form onSubmit={handleOrder} className="space-y-3.5">
                  <label className="block space-y-1 text-xs font-semibold text-forest-950">
                    <span>
                      {isTa ? 'தேவையான அளவு' : 'Required Quantity'} ({getSeedUnitLabel(listing.unit, lang)}) · Min {listing.minOrderQty}
                    </span>
                    <input
                      required
                      type="number"
                      step="0.5"
                      min={listing.minOrderQty}
                      max={listing.availableQty}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-bold tabular-nums"
                    />
                  </label>

                  <div className="space-y-1.5 text-xs font-semibold text-forest-950">
                    <span>{isTa ? 'பெறும் முறை' : 'Fulfillment Option'}</span>
                    <div className="grid grid-cols-2 gap-2">
                      {listing.pickupAvailable && (
                        <button
                          type="button"
                          onClick={() => {
                            setFulfillmentMode('pickup');
                            setPaymentMethod('cash_on_pickup');
                          }}
                          className={`min-h-[40px] rounded-xl border text-xs font-semibold cursor-pointer ${
                            fulfillmentMode === 'pickup'
                              ? 'bg-forest-900 text-white border-forest-900'
                              : 'bg-white text-forest-900 border-forest-900/15'
                          }`}
                        >
                          {isTa ? 'நேரில் எடுத்தல்' : 'Pickup (₹0)'}
                        </button>
                      )}
                      {listing.deliveryAvailable && (
                        <button
                          type="button"
                          onClick={() => {
                            setFulfillmentMode('delivery');
                            setPaymentMethod('cash_on_delivery');
                          }}
                          className={`min-h-[40px] rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
                            fulfillmentMode === 'delivery'
                              ? 'bg-forest-900 text-white border-forest-900'
                              : 'bg-white text-forest-900 border-forest-900/15'
                          }`}
                        >
                          <Truck className="h-3.5 w-3.5" />
                          <span>{isTa ? 'டெலிவரி' : `Delivery (+₹${listing.deliveryChargeINR})`}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <label className="block space-y-1 text-xs font-semibold text-forest-950">
                    <span>{isTa ? 'கட்டண ஏற்பாடு' : 'Payment Arrangement'}</span>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as SeedPaymentMethod)}
                      className="min-h-[40px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-normal"
                    >
                      <option value="arrange_with_seller">{getPaymentMethodLabel('arrange_with_seller', lang)}</option>
                      {fulfillmentMode === 'pickup' && (
                        <option value="cash_on_pickup">{getPaymentMethodLabel('cash_on_pickup', lang)}</option>
                      )}
                      {fulfillmentMode === 'delivery' && (
                        <option value="cash_on_delivery">{getPaymentMethodLabel('cash_on_delivery', lang)}</option>
                      )}
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs font-semibold text-forest-950">
                    <span>{isTa ? 'விற்பனையாளருக்கான குறிப்பு' : 'Note to Seller (Optional)'}</span>
                    <textarea
                      rows={2}
                      value={buyerNote}
                      onChange={(e) => setBuyerNote(e.target.value)}
                      placeholder={isTa ? 'தேவையான தேதி / கேள்வி…' : 'Preferred pickup/delivery timing or questions…'}
                      className="w-full rounded-xl border border-forest-900/15 bg-white p-2.5 text-xs font-normal"
                    />
                  </label>

                  {/* Transparent Price Breakdown */}
                  <div className="rounded-xl bg-white p-3 border border-forest-900/10 space-y-1.5 text-xs">
                    <div className="flex justify-between text-forest-900/75">
                      <span>{isTa ? 'விதை தொகை' : 'Seed Subtotal'} ({parsedQty} × ₹{listing.pricePerUnitINR})</span>
                      <span className="font-semibold tabular-nums">₹{estimate.seedSubtotalINR}</span>
                    </div>
                    <div className="flex justify-between text-forest-900/75">
                      <span>{isTa ? 'டெலிவரி கட்டணம்' : 'Delivery Charge'}</span>
                      <span className="font-semibold tabular-nums">₹{estimate.deliveryChargeINR}</span>
                    </div>
                    <div className="flex justify-between border-t border-forest-900/10 pt-1.5 text-sm font-bold text-forest-950">
                      <span>{isTa ? 'மதிப்பிடப்பட்ட மொத்தம்' : 'Estimated Total'}</span>
                      <span className="tabular-nums">₹{estimate.totalEstimateINR}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-forest-900/65 leading-snug">
                    {isTa
                      ? 'ஆன்லைன் பணப் பரிவர்த்தனை இன்னும் இணைக்கப்படவில்லை. இது கொள்முதல் கோரிக்கை மட்டுமே — விற்பனையாளர் உறுதிப்படுத்திய பிறகே இருப்பு குறைக்கப்படும்.'
                      : 'Purchase request workflow only (no online payment charged). Final price & stock are verified by security rules and confirmed atomically when the seller accepts.'}
                  </p>

                  <button
                    type="submit"
                    disabled={submitting || expired}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-5 text-sm font-bold text-white disabled:opacity-50 cursor-pointer hover:bg-forest-800"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingBag className="h-4 w-4" />}
                    <span>{isTa ? 'வாங்க கோரிக்கை அனுப்பு' : 'Submit Purchase Request'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
