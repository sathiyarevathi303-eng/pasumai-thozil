import { useEffect, useState } from 'react';
import { ImagePlus, Loader2, ShieldAlert, Trash2, X } from 'lucide-react';
import {
  Language,
  SeedCategory,
  SeedListingRecord,
  SeedPhotoRecord,
  SeedType,
  SeedUnit,
} from '../../../types';
import {
  addSeedPhoto,
  compressImageToDataUrl,
  createSeedListing,
  deleteSeedPhoto,
  listSeedPhotos,
  SEED_CATEGORIES,
  SEED_TYPES,
  updateSeedListing,
} from '../../../lib/seedService';

interface Props {
  lang: Language;
  ownerId: string;
  ownerName: string;
  sellerEmailVerified: boolean;
  defaultLocation?: { village?: string; district?: string; state?: string };
  editing?: SeedListingRecord | null;
  onClose: () => void;
  onSaved: (listingId: string) => void;
}

export function SeedFormModal({
  lang,
  ownerId,
  ownerName,
  sellerEmailVerified,
  defaultLocation,
  editing,
  onClose,
  onSaved,
}: Props) {
  const isTa = lang === 'ta';
  const [name, setName] = useState(editing?.name || '');
  const [cropName, setCropName] = useState(editing?.cropName || '');
  const [category, setCategory] = useState<SeedCategory>(editing?.category || 'paddy');
  const [variety, setVariety] = useState(editing?.variety || '');
  const [seedType, setSeedType] = useState<SeedType>(editing?.seedType || 'open_pollinated');
  const [isOrganic, setIsOrganic] = useState(Boolean(editing?.isOrganic));
  const [description, setDescription] = useState(editing?.description || '');
  const [availableQty, setAvailableQty] = useState(editing ? String(editing.availableQty) : '25');
  const [minOrderQty, setMinOrderQty] = useState(editing ? String(editing.minOrderQty) : '1');
  const [unit, setUnit] = useState<SeedUnit>(editing?.unit || 'kg');
  const [pricePerUnitINR, setPricePerUnitINR] = useState(editing ? String(editing.pricePerUnitINR) : '');
  const [packagingDetails, setPackagingDetails] = useState(editing?.packagingDetails || '');
  const [harvestDate, setHarvestDate] = useState(editing?.harvestDate || '');
  const [germinationPct, setGerminationPct] = useState(
    editing?.germinationPct !== undefined ? String(editing.germinationPct) : ''
  );
  const [germinationTestDate, setGerminationTestDate] = useState(editing?.germinationTestDate || '');
  const [storageInfo, setStorageInfo] = useState(editing?.storageInfo || '');
  const [expiryDate, setExpiryDate] = useState(editing?.expiryDate || '');
  const [seedTreatment, setSeedTreatment] = useState(editing?.seedTreatment || '');

  const [certificationClaimed, setCertificationClaimed] = useState(Boolean(editing?.certificationClaimed));
  const [certificationNumber, setCertificationNumber] = useState(editing?.certificationNumber || '');
  const [issuingAuthority, setIssuingAuthority] = useState(editing?.issuingAuthority || '');
  const [lotNumber, setLotNumber] = useState(editing?.lotNumber || '');

  const [deliveryAvailable, setDeliveryAvailable] = useState(editing?.deliveryAvailable ?? true);
  const [deliveryChargeINR, setDeliveryChargeINR] = useState(
    editing ? String(editing.deliveryChargeINR) : '0'
  );
  const [pickupAvailable, setPickupAvailable] = useState(editing?.pickupAvailable ?? true);

  const [generalLocation, setGeneralLocation] = useState(
    editing?.generalLocation || defaultLocation?.village || ''
  );
  const [village, setVillage] = useState(editing?.village || defaultLocation?.village || '');
  const [city, setCity] = useState(editing?.city || '');
  const [district, setDistrict] = useState(editing?.district || defaultLocation?.district || '');
  const [stateVal, setStateVal] = useState(editing?.state || defaultLocation?.state || 'Tamil Nadu');
  const [pinCode, setPinCode] = useState(editing?.pinCode || '');
  const [isActive, setIsActive] = useState(editing?.isActive ?? true);

  const [existingPhotos, setExistingPhotos] = useState<SeedPhotoRecord[]>([]);
  const [newPhotos, setNewPhotos] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) return;
    let active = true;
    listSeedPhotos(editing.id)
      .then((rows) => {
        if (active) setExistingPhotos(rows);
      })
      .catch(() => {
        // non-blocking
      });
    return () => {
      active = false;
    };
  }, [editing]);

  const totalPhotos = existingPhotos.length + newPhotos.length;

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const slots = Math.max(0, 4 - totalPhotos);
    if (slots === 0) {
      setError(isTa ? 'அதிகபட்சம் 4 புகைப்படங்கள் மட்டுமே.' : 'Maximum 4 seed photos allowed.');
      return;
    }
    setUploadingPhoto(true);
    setError('');
    try {
      const compressed: string[] = [];
      for (const file of files.slice(0, slots)) {
        const url = await compressImageToDataUrl(file, 640, 0.62, 72000);
        compressed.push(url);
      }
      setNewPhotos((prev) => [...prev, ...compressed].slice(0, 4 - existingPhotos.length));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleRemoveExistingPhoto = async (photo: SeedPhotoRecord) => {
    if (!editing) return;
    try {
      await deleteSeedPhoto(editing.id, photo.id);
      setExistingPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete photo.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const qty = Number(availableQty);
    const minQty = Number(minOrderQty);
    const price = Number(pricePerUnitINR);

    if (!name.trim() || !cropName.trim() || !variety.trim() || !description.trim()) {
      setError(isTa ? 'தேவையான அனைத்து விதை விவரங்களையும் நிரப்பவும்.' : 'Please fill all required seed details.');
      return;
    }
    if (!Number.isFinite(qty) || qty < 0) {
      setError(isTa ? 'சரியான இருப்பு அளவை உள்ளிடவும்.' : 'Enter a valid available stock quantity.');
      return;
    }
    if (!Number.isFinite(minQty) || minQty < 1) {
      setError(isTa ? 'குறைந்தபட்ச ஆர்டர் 1 அல்லது அதற்கு மேல் இருக்க வேண்டும்.' : 'Minimum order quantity must be at least 1.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError(isTa ? 'சரியான விலையை உள்ளிடவும்.' : 'Enter a valid price greater than 0.');
      return;
    }
    if (!deliveryAvailable && !pickupAvailable) {
      setError(isTa ? 'டெலிவரி அல்லது நேரில் எடுக்கும் வசதியில் ஒன்றையாவது தேர்வு செய்யவும்.' : 'Select at least Delivery or Pickup availability.');
      return;
    }
    if (!generalLocation.trim() || !district.trim()) {
      setError(isTa ? 'பொதுவான ஊர் மற்றும் மாவட்டத்தை உள்ளிடவும்.' : 'Enter general area and district.');
      return;
    }

    setSaving(true);
    try {
      // Build tiny thumbnail for fast listing cards
      let thumbnailUrl: string | undefined = editing?.thumbnailUrl;
      const firstPhoto = newPhotos[0] || existingPhotos[0]?.dataUrl;
      if (firstPhoto && (firstPhoto.length <= 34500 || newPhotos.length > 0)) {
        if (firstPhoto.length <= 34500) {
          thumbnailUrl = firstPhoto;
        } else {
          // Downscale dataUrl into a tiny thumbnail
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('Thumbnail failed'));
            el.src = firstPhoto;
          });
          const canvas = document.createElement('canvas');
          const tw = Math.min(300, img.naturalWidth || 300);
          const th = Math.round(((img.naturalHeight || 200) * tw) / (img.naturalWidth || 300));
          canvas.width = tw;
          canvas.height = Math.max(1, th);
          canvas.getContext('2d')?.drawImage(img, 0, 0, tw, th);
          const thumb = canvas.toDataURL('image/jpeg', 0.55);
          if (thumb.length <= 34500) thumbnailUrl = thumb;
        }
      }

      const payload = {
        ownerName: ownerName.trim() || 'Farmer',
        name: name.trim(),
        cropName: cropName.trim(),
        category,
        variety: variety.trim(),
        seedType,
        isOrganic,
        description: description.trim(),
        availableQty: qty,
        minOrderQty: minQty,
        unit,
        pricePerUnitINR: price,
        packagingDetails: packagingDetails.trim() || undefined,
        harvestDate: harvestDate || undefined,
        germinationPct: germinationPct.trim() !== '' ? Number(germinationPct) : undefined,
        germinationTestDate: germinationTestDate || undefined,
        storageInfo: storageInfo.trim() || undefined,
        expiryDate: expiryDate || undefined,
        seedTreatment: seedTreatment.trim() || undefined,
        certificationClaimed,
        certificationNumber: certificationClaimed ? certificationNumber.trim() || undefined : undefined,
        issuingAuthority: certificationClaimed ? issuingAuthority.trim() || undefined : undefined,
        lotNumber: lotNumber.trim() || undefined,
        deliveryAvailable,
        deliveryChargeINR: deliveryAvailable ? Math.max(0, Number(deliveryChargeINR) || 0) : 0,
        pickupAvailable,
        generalLocation: generalLocation.trim(),
        village: village.trim() || undefined,
        city: city.trim() || undefined,
        district: district.trim(),
        state: stateVal.trim() || 'Tamil Nadu',
        pinCode: pinCode.trim() || undefined,
        isActive,
        thumbnailUrl,
        photoCount: Math.min(4, existingPhotos.length + newPhotos.length),
      };

      if (editing) {
        await updateSeedListing(editing.id, ownerId, payload, editing.pricePerUnitINR, {
          category: editing.category,
          cropName: editing.cropName,
          variety: editing.variety,
          district: editing.district,
          unit: editing.unit,
        });
        for (const p of newPhotos) {
          await addSeedPhoto(editing.id, ownerId, p);
        }
        onSaved(editing.id);
      } else {
        const id = await createSeedListing(ownerId, sellerEmailVerified, payload, newPhotos);
        onSaved(id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save seed listing.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-3 sm:p-5 backdrop-blur-xs">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-forest-900/10 pb-3.5">
          <div>
            <h2 className="text-lg font-bold text-forest-950">
              {editing
                ? isTa ? 'விதை பட்டியலைத் திருத்து' : 'Edit Seed Listing'
                : isTa ? 'புதிய விதைகளைச் சேர்க்க' : 'Sell Your Seeds — Add Listing'}
            </h2>
            <p className="text-xs text-forest-900/65">
              {isTa
                ? 'மற்ற விவசாயிகளுடன் உங்கள் விதைகளை பாதுகாப்பாகப் பகிர்ந்து விற்கவும்'
                : 'Share accurate seed details, stock, pricing, and quality records.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-950 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">{error}</div>
          )}

          {/* Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold text-forest-950">
              <span>{isTa ? 'விதை தயாரிப்பு பெயர் *' : 'Seed Product Name *'}</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isTa ? 'எ.கா: ADT-43 நெல் விதை' : 'e.g., ADT-43 Paddy Seed'}
                className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-forest-950">
              <span>{isTa ? 'பயிர் பெயர் *' : 'Crop Name *'}</span>
              <input
                required
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder={isTa ? 'எ.கா: நெல் / தக்காளி' : 'e.g., Paddy / Tomato'}
                className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-forest-950">
              <span>{isTa ? 'பயிர் வகை *' : 'Crop Category *'}</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SeedCategory)}
                className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
              >
                {SEED_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label[lang]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs font-semibold text-forest-950">
              <span>{isTa ? 'ரகம் (Variety) *' : 'Seed Variety *'}</span>
              <input
                required
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder="e.g., ADT-43, CO-51, TMV-7"
                className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-forest-950">
              <span>{isTa ? 'விதை வகை *' : 'Seed Type *'}</span>
              <select
                value={seedType}
                onChange={(e) => setSeedType(e.target.value as SeedType)}
                className="min-h-[42px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
              >
                {SEED_TYPES.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.label[lang]}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-4 pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOrganic}
                  onChange={(e) => setIsOrganic(e.target.checked)}
                  className="h-4 w-4 accent-forest-900"
                />
                <span>{isTa ? 'இயற்கை விதை (Seller Claim)' : 'Organic (Seller Claim)'}</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-forest-900"
                />
                <span>{isTa ? 'சந்தையில் காட்டு' : 'Active in Marketplace'}</span>
              </label>
            </div>
          </div>

          <label className="block space-y-1 text-xs font-semibold text-forest-950">
            <span>{isTa ? 'தயாரிப்பு விளக்கம் *' : 'Product Description *'}</span>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                isTa
                  ? 'விதை தரம், பயிர் காலம், வளர்ப்பு முறை போன்ற தகவல்களை எழுதவும்…'
                  : 'Describe seed purity, duration, growing suitability, and packaging…'
              }
              className="w-full rounded-xl border border-forest-900/15 p-3 text-sm font-normal"
            />
          </label>

          {/* Pricing & Inventory */}
          <div className="rounded-2xl bg-mint-50/70 p-4 space-y-3 border border-forest-900/10">
            <h3 className="text-xs font-bold uppercase tracking-wide text-forest-900">
              {isTa ? 'விலை மற்றும் இருப்பு அளவு' : 'Pricing & Stock Inventory'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'அலகு (Unit)' : 'Unit'}</span>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as SeedUnit)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                >
                  <option value="kg">kg</option>
                  <option value="g">g (grams)</option>
                  <option value="packet">packet</option>
                </select>
              </label>
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'விலை (₹/அலகு) *' : 'Price ₹ / Unit *'}</span>
                <input
                  required
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={pricePerUnitINR}
                  onChange={(e) => setPricePerUnitINR(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'இருப்பு அளவு *' : 'Available Stock *'}</span>
                <input
                  required
                  type="number"
                  step="0.5"
                  min="0"
                  value={availableQty}
                  onChange={(e) => setAvailableQty(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'குறைந்தபட்ச ஆர்டர் *' : 'Min Order Qty *'}</span>
                <input
                  required
                  type="number"
                  step="1"
                  min="1"
                  value={minOrderQty}
                  onChange={(e) => setMinOrderQty(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs font-semibold text-forest-950">
              <span>{isTa ? 'பேக்கிங் விவரம்' : 'Packaging Details'}</span>
              <input
                value={packagingDetails}
                onChange={(e) => setPackagingDetails(e.target.value)}
                placeholder="e.g., 5 kg moisture-sealed gunny/HDPE bag"
                className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
              />
            </label>
          </div>

          {/* Quality & Certification */}
          <div className="rounded-2xl bg-cream-50 p-4 space-y-3 border border-amber-200/70">
            <div className="flex items-start gap-2 text-[11px] text-amber-950 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
              <span>
                {isTa
                  ? 'விற்பனையாளர் வழங்கும் சான்றிதழ் / இயற்கை விதை தகவல்கள் தானாகவே "சரிபார்க்கப்பட்டது" எனக் காட்டப்படாது. நிர்வாக சரிபார்ப்பிற்குப் பிறகே சரிபார்ப்பு முத்திரை வழங்கப்படும்.'
                  : 'Seller-entered certification & organic claims are shown as unverified until independently verified by an administrator.'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'அறுவடை / உற்பத்தி தேதி' : 'Harvest / Production Date'}</span>
                <input
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'முளைப்புத் திறன் (%)' : 'Germination Test (%)'}</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={germinationPct}
                  onChange={(e) => setGerminationPct(e.target.value)}
                  placeholder="Optional"
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'சோதனை தேதி' : 'Test Date'}</span>
                <input
                  type="date"
                  value={germinationTestDate}
                  onChange={(e) => setGerminationTestDate(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'காலாவதி தேதி' : 'Expiry / Validity Date'}</span>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'லாட் / தொகுதி எண்' : 'Lot / Batch Number'}</span>
                <input
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-forest-950">
                <span>{isTa ? 'விதை நேர்த்தி' : 'Seed Treatment'}</span>
                <input
                  value={seedTreatment}
                  onChange={(e) => setSeedTreatment(e.target.value)}
                  placeholder="e.g., Untreated / Trichoderma"
                  className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs font-semibold text-forest-950">
              <span>{isTa ? 'சேமிப்பு தகவல்' : 'Storage Information'}</span>
              <input
                value={storageInfo}
                onChange={(e) => setStorageInfo(e.target.value)}
                placeholder="e.g., Stored in cool, dry airtight drums below 25°C"
                className="min-h-[40px] w-full rounded-xl border border-forest-900/15 px-3 text-sm font-normal bg-white"
              />
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 cursor-pointer">
              <input
                type="checkbox"
                checked={certificationClaimed}
                onChange={(e) => setCertificationClaimed(e.target.checked)}
                className="h-4 w-4 accent-forest-900"
              />
              <span>{isTa ? 'விதை சான்றிதழ் விவரம் உள்ளது (சரிபார்ப்பு நிலுவையில்)' : 'Has Seed Certification Details (pending admin verification)'}</span>
            </label>
            {certificationClaimed && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={certificationNumber}
                  onChange={(e) => setCertificationNumber(e.target.value)}
                  placeholder={isTa ? 'சான்றிதழ் எண்' : 'Certification Number'}
                  className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm bg-white"
                />
                <input
                  value={issuingAuthority}
                  onChange={(e) => setIssuingAuthority(e.target.value)}
                  placeholder={isTa ? 'வழங்கிய நிறுவனம் (எ.கா: TN Seed Cert Dept)' : 'Issuing Authority'}
                  className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm bg-white"
                />
              </div>
            )}
          </div>

          {/* Delivery & General Location */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pickupAvailable}
                  onChange={(e) => setPickupAvailable(e.target.checked)}
                  className="h-4 w-4 accent-forest-900"
                />
                <span>{isTa ? 'நேரில் எடுக்கும் வசதி (Pickup)' : 'Pickup Available'}</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deliveryAvailable}
                  onChange={(e) => setDeliveryAvailable(e.target.checked)}
                  className="h-4 w-4 accent-forest-900"
                />
                <span>{isTa ? 'டெலிவரி வசதி உள்ளது' : 'Delivery Available'}</span>
              </label>
              {deliveryAvailable && (
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950">
                  <span>{isTa ? 'டெலிவரி கட்டணம் ₹' : 'Delivery Charge ₹'}</span>
                  <input
                    type="number"
                    min="0"
                    value={deliveryChargeINR}
                    onChange={(e) => setDeliveryChargeINR(e.target.value)}
                    className="w-24 min-h-[36px] rounded-xl border border-forest-900/15 px-2.5 text-sm font-normal"
                  />
                </label>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={generalLocation}
                onChange={(e) => setGeneralLocation(e.target.value)}
                placeholder={isTa ? 'பொதுவான பகுதி * (முழு முகவரி வேண்டாம்)' : 'General Pickup Area * (no home address)'}
                className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm"
              />
              <input
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder={isTa ? 'கிராமம்' : 'Village'}
                className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={isTa ? 'நகரம் / வட்டம்' : 'City / Town'}
                className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm"
              />
              <input
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder={isTa ? 'மாவட்டம் *' : 'District *'}
                className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm"
              />
              <input
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
                placeholder={isTa ? 'மாநிலம்' : 'State'}
                className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm"
              />
              <input
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder={isTa ? 'பின் கோடு (6 இலக்க)' : 'PIN Code'}
                className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm"
              />
            </div>
            <p className="text-[11px] text-forest-900/60">
              {isTa
                ? 'பாதுகாப்பிற்காக உங்கள் தொலைபேசி எண் அல்லது முழு வீட்டு முகவரியை இங்கே குறிப்பிட வேண்டாம். ஆர்டருக்குப் பிறகு செயலிக்குள் பாதுகாப்பாகத் தொடர்பு கொள்ளலாம்.'
                : 'For privacy, do not enter phone numbers or exact home addresses here. Buyers contact you securely via in-app order chat.'}
            </p>
          </div>

          {/* Seed Photos */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-forest-950">
                {isTa ? `விதை புகைப்படங்கள் (${totalPhotos}/4)` : `Seed Photos (${totalPhotos}/4)`}
              </span>
              {totalPhotos < 4 && (
                <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-mint-50 px-3 text-xs font-semibold text-forest-900 border border-forest-900/15 cursor-pointer hover:bg-mint-100">
                  {uploadingPhoto ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                  <span>{isTa ? 'புகைப்படம் சேர்' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingPhoto}
                    onChange={handlePhotoSelect}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
            {totalPhotos > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {existingPhotos.map((p) => (
                  <div key={p.id} className="relative h-24 overflow-hidden rounded-xl border border-forest-900/10">
                    <img src={p.dataUrl} alt="seed" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => void handleRemoveExistingPhoto(p)}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-lg bg-red-600 text-white cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {newPhotos.map((url, idx) => (
                  <div key={idx} className="relative h-24 overflow-hidden rounded-xl border border-forest-900/10">
                    <img src={url} alt="seed preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setNewPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-lg bg-red-600 text-white cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-forest-900/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl bg-mint-50 px-5 text-xs font-semibold text-forest-950 cursor-pointer"
            >
              {isTa ? 'ரத்து' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-900 px-6 text-xs font-bold text-white disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {editing
                  ? isTa ? 'மாற்றங்களைச் சேமி' : 'Save Changes'
                  : isTa ? 'விதையை வெளியிடு' : 'Publish Seed Listing'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
