import { useRef, useState } from 'react';
import { Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  Language,
  WasteCategory,
  WasteListingMode,
  WasteListingRecord,
  WasteMoisture,
  WasteUnit,
} from '../../../types';
import {
  WASTE_CATEGORIES,
  WASTE_MATERIAL_OPTIONS,
  WASTE_MOISTURE_LABELS,
  WASTE_UNIT_LABELS,
} from '../../../lib/wasteData';
import {
  compressImageToDataUrl,
  saveWasteListing,
} from '../../../lib/wasteService';

interface WasteFormModalProps {
  lang: Language;
  ownerId: string;
  ownerName: string;
  sellerEmailVerified: boolean;
  editing?: WasteListingRecord | null;
  prefill?: { wasteType: string; category: WasteCategory; notes: string } | null;
  defaultMode?: WasteListingMode;
  onClose: () => void;
  onSaved: () => void;
}

export function WasteFormModal({
  lang,
  ownerId,
  ownerName,
  sellerEmailVerified,
  editing,
  prefill,
  defaultMode = 'sale',
  onClose,
  onSaved,
}: WasteFormModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [listingMode, setListingMode] = useState<WasteListingMode>(editing?.listingMode || defaultMode);
  const [title, setTitle] = useState(editing?.title || (prefill ? prefill.wasteType : ''));
  const [wasteType, setWasteType] = useState(editing?.wasteType || prefill?.wasteType || WASTE_MATERIAL_OPTIONS[0].label[lang]);
  const [category, setCategory] = useState<WasteCategory>(editing?.category || prefill?.category || 'crop_residue');
  const [description, setDescription] = useState(editing?.description || prefill?.notes || '');
  const [availableQty, setAvailableQty] = useState(editing ? String(editing.availableQty) : '500');
  const [unit, setUnit] = useState<WasteUnit>(editing?.unit || 'kg');
  const [pricePerUnitINR, setPricePerUnitINR] = useState(editing ? String(editing.pricePerUnitINR) : '0');
  const [moistureCondition, setMoistureCondition] = useState<WasteMoisture>(editing?.moistureCondition || 'dry');
  const [storageMethod, setStorageMethod] = useState(editing?.storageMethod || '');
  const [collectionDate, setCollectionDate] = useState(editing?.collectionDate || '');
  const [pickupAvailable, setPickupAvailable] = useState(editing ? editing.pickupAvailable : true);
  const [deliveryAvailable, setDeliveryAvailable] = useState(editing ? editing.deliveryAvailable : false);
  const [deliveryChargeINR, setDeliveryChargeINR] = useState(editing ? String(editing.deliveryChargeINR) : '0');
  const [generalLocation, setGeneralLocation] = useState(editing?.generalLocation || '');
  const [village, setVillage] = useState(editing?.village || '');
  const [city, setCity] = useState(editing?.city || '');
  const [district, setDistrict] = useState(editing?.district || '');
  const [state, setState] = useState(editing?.state || 'Tamil Nadu');
  const [pinCode, setPinCode] = useState(editing?.pinCode || '');
  const [groupCollection, setGroupCollection] = useState(editing ? editing.groupCollection : false);
  const [isActive, setIsActive] = useState(editing ? editing.isActive : true);

  const [newPhotos, setNewPhotos] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMaterialPick = (val: string) => {
    setWasteType(val);
    const found = WASTE_MATERIAL_OPTIONS.find((m) => m.label.en === val || m.label.ta === val || m.label.hi === val);
    if (found) setCategory(found.category);
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const slots = Math.max(0, 4 - ((editing?.photoCount || 0) + newPhotos.length));
    const list = Array.from(files).slice(0, slots);
    if (!list.length) return;
    setError(null);
    const added: string[] = [];
    for (const file of list) {
      try {
        let compressed = await compressImageToDataUrl(file, 600, 0.65);
        if (compressed.length > 72000) {
          compressed = await compressImageToDataUrl(file, 440, 0.5);
        }
        if (compressed.length <= 74000) {
          added.push(compressed);
        } else {
          setError(lang === 'ta' ? 'படத்தின் அளவு மிகப் பெரியது. சிறிய படத்தைத் தேர்ந்தெடுக்கவும்.' : 'One image was too large even after compression.');
        }
      } catch {
        setError(lang === 'ta' ? 'படத்தைப் பதிவேற்ற முடியவில்லை.' : 'Failed to process an image.');
      }
    }
    if (added.length) setNewPhotos((prev) => [...prev, ...added].slice(0, 4));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !wasteType.trim() || !generalLocation.trim() || !district.trim()) {
      setError(
        lang === 'ta'
          ? 'தலைப்பு, கழிவு வகை, பொது இடம் மற்றும் மாவட்டத்தை உள்ளிடவும்.'
          : 'Please fill in title, waste type, general location, and district.'
      );
      return;
    }
    const qty = Number(availableQty);
    if (!Number.isFinite(qty) || qty < 0) {
      setError(lang === 'ta' ? 'சரியான அளவை உள்ளிடவும்.' : 'Enter a valid available quantity.');
      return;
    }
    const price = listingMode === 'share' ? 0 : Math.max(0, Number(pricePerUnitINR) || 0);

    setSaving(true);
    setError(null);
    try {
      await saveWasteListing({
        id: editing?.id,
        ownerId,
        ownerName,
        sellerEmailVerified,
        listingMode,
        title: title.trim(),
        wasteType: wasteType.trim(),
        category,
        description: description.trim() || title.trim(),
        availableQty: qty,
        unit,
        pricePerUnitINR: price,
        moistureCondition,
        storageMethod: storageMethod.trim() || undefined,
        collectionDate: collectionDate || undefined,
        pickupAvailable: pickupAvailable || !deliveryAvailable,
        deliveryAvailable,
        deliveryChargeINR: deliveryAvailable ? Math.max(0, Number(deliveryChargeINR) || 0) : 0,
        generalLocation: generalLocation.trim(),
        village: village.trim() || undefined,
        city: city.trim() || undefined,
        district: district.trim(),
        state: state.trim() || 'Tamil Nadu',
        pinCode: pinCode.trim() || undefined,
        groupCollection,
        isActive,
        newPhotos,
        existingThumbnailUrl: editing?.thumbnailUrl,
        existingPhotoCount: editing?.photoCount || 0,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save listing.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-3 sm:p-5">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-forest-900/10 pb-3.5">
          <div>
            <h2 className="text-lg font-bold text-forest-950">
              {editing
                ? lang === 'ta' ? 'கழிவுப் பட்டியலைத் திருத்து' : 'Edit Waste Listing'
                : lang === 'ta' ? 'விவசாயக் கழிவைப் பட்டியலிடு' : 'List Agricultural Waste'}
            </h2>
            <p className="text-xs text-forest-900/65">
              {lang === 'ta'
                ? 'விற்பனை அல்லது சமூக இலவசப் பகிர்வாகப் பதிவிடலாம்.'
                : 'Post for sale or as a free community share with optional group collection.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 hover:bg-mint-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Mode Switch */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setListingMode('sale')}
              className={`min-h-[40px] rounded-xl text-xs font-bold border transition cursor-pointer ${
                listingMode === 'sale'
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-white text-forest-950 border-forest-900/15 hover:bg-mint-50'
              }`}
            >
              {lang === 'ta' ? 'விற்பனைக்கு (Sell Waste)' : 'Sell Agricultural Waste'}
            </button>
            <button
              type="button"
              onClick={() => {
                setListingMode('share');
                setPricePerUnitINR('0');
              }}
              className={`min-h-[40px] rounded-xl text-xs font-bold border transition cursor-pointer ${
                listingMode === 'share'
                  ? 'bg-leaf-600 text-white border-leaf-600'
                  : 'bg-white text-forest-950 border-forest-900/15 hover:bg-mint-50'
              }`}
            >
              {lang === 'ta' ? 'இலவச சமூகப் பகிர்வு' : 'Free Community Share'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'பட்டியல் தலைப்பு *' : 'Listing Title *'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={lang === 'ta' ? 'எ.கா: உலர்ந்த நெல் வைக்கோல் மூட்டைகள்' : 'e.g., Dry paddy straw bales — clean'}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none focus:border-leaf-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'கழிவு வகை *' : 'Waste Material *'}
              </label>
              <input
                type="text"
                required
                value={wasteType}
                onChange={(e) => handleMaterialPick(e.target.value)}
                list="waste-form-materials"
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none focus:border-leaf-600"
              />
              <datalist id="waste-form-materials">
                {WASTE_MATERIAL_OPTIONS.map((m) => (
                  <option key={m.key} value={m.label[lang]} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'பிரிவு' : 'Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WasteCategory)}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none focus:border-leaf-600"
              >
                {WASTE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label[lang]}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'இருப்பு அளவு *' : 'Available Quantity *'}
              </label>
              <input
                type="number"
                required
                min="0"
                step="any"
                value={availableQty}
                onChange={(e) => setAvailableQty(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm tabular-nums outline-none focus:border-leaf-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  {lang === 'ta' ? 'அலகு' : 'Unit'}
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as WasteUnit)}
                  className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-2.5 text-sm outline-none"
                >
                  {(['kg', 'tonne', 'bag'] as WasteUnit[]).map((u) => (
                    <option key={u} value={u}>{WASTE_UNIT_LABELS[u][lang]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  {lang === 'ta' ? 'விலை / அலகு (₹)' : 'Price / unit (₹)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  disabled={listingMode === 'share'}
                  value={listingMode === 'share' ? '0' : pricePerUnitINR}
                  onChange={(e) => setPricePerUnitINR(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm tabular-nums outline-none disabled:bg-mint-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'ஈரப்பத நிலை' : 'Moisture Condition'}
              </label>
              <select
                value={moistureCondition}
                onChange={(e) => setMoistureCondition(e.target.value as WasteMoisture)}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none"
              >
                {(['dry', 'semi_moist', 'wet', 'unknown'] as WasteMoisture[]).map((m) => (
                  <option key={m} value={m}>{WASTE_MOISTURE_LABELS[m][lang]}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'சேகரிப்பு தேதி' : 'Collection Date'}
              </label>
              <input
                type="date"
                value={collectionDate}
                onChange={(e) => setCollectionDate(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'சேமிப்பு முறை' : 'Storage Method'}
              </label>
              <input
                type="text"
                value={storageMethod}
                onChange={(e) => setStorageMethod(e.target.value)}
                placeholder={lang === 'ta' ? 'எ.கா: நிழல் கூடாரம், தார்ப்பாய் மூடல்' : 'e.g., Covered shed, bundled under tarp'}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'விளக்கம்' : 'Description'}
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={lang === 'ta' ? 'கழிவின் தரம், சுத்தம், பயன்பாட்டுக் குறிப்புகள்...' : 'Describe cleanliness, baling, packaging, or best uses...'}
                className="w-full rounded-xl border border-forest-900/15 px-3 py-2 text-sm outline-none focus:border-leaf-600"
              />
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-forest-900/8 pt-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'பொது இடம் / பகுதி *' : 'General Location *'}
              </label>
              <input
                type="text"
                required
                value={generalLocation}
                onChange={(e) => setGeneralLocation(e.target.value)}
                placeholder={lang === 'ta' ? 'கிராமம் / நகரம் (முழு முகவரி தவிர்க்கவும்)' : 'Village / area (no exact street address needed)'}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'மாவட்டம் *' : 'District *'}
              </label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Thanjavur"
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'கிராமம்' : 'Village'}
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'நகரம்' : 'City'}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'PIN குறியீடு' : 'PIN Code'}
              </label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm tabular-nums outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-950 mb-1">
                {lang === 'ta' ? 'மாநிலம்' : 'State'}
              </label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
              />
            </div>
          </div>

          {/* Fulfillment & Flags */}
          <div className="space-y-2.5 border-t border-forest-900/8 pt-3 text-xs">
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pickupAvailable}
                  onChange={(e) => setPickupAvailable(e.target.checked)}
                />
                <span>{lang === 'ta' ? 'பண்ணையில் நேரில் எடுத்தல் (Pickup)' : 'Farm pickup available'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deliveryAvailable}
                  onChange={(e) => setDeliveryAvailable(e.target.checked)}
                />
                <span>{lang === 'ta' ? 'விநியோகம் உண்டு (Delivery)' : 'Delivery available'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={groupCollection}
                  onChange={(e) => setGroupCollection(e.target.checked)}
                />
                <span>{lang === 'ta' ? 'குழு சேகரிப்புக்கு விருப்பம்' : 'Open to group collection'}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <span>{lang === 'ta' ? 'பட்டியல் செயலில் உள்ளது' : 'Active listing'}</span>
              </label>
            </div>
            {deliveryAvailable && (
              <div className="max-w-xs">
                <label className="block text-xs font-medium text-forest-900/80 mb-1">
                  {lang === 'ta' ? 'விநியோகக் கட்டணம் (₹)' : 'Delivery charge (₹)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={deliveryChargeINR}
                  onChange={(e) => setDeliveryChargeINR(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-forest-900/15 px-3 text-sm tabular-nums outline-none"
                />
              </div>
            )}
          </div>

          {/* Photos */}
          <div className="border-t border-forest-900/8 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-forest-950">
                {lang === 'ta' ? 'புகைப்படங்கள் (அதிகபட்சம் 4)' : 'Photos (up to 4)'}
              </p>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={(editing?.photoCount || 0) + newPhotos.length >= 4}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-mint-50 px-3 text-xs font-semibold text-forest-900 hover:bg-mint-100 disabled:opacity-50 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{lang === 'ta' ? 'சேர்' : 'Add'}</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>
            {newPhotos.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {newPhotos.map((src, i) => (
                  <div key={i} className="relative overflow-hidden rounded-xl border border-forest-900/10">
                    <img src={src} alt={`Upload ${i + 1}`} className="h-20 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setNewPhotos((p) => p.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-forest-950/75 text-white cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900">{error}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-forest-900/10">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-900 hover:bg-mint-100 cursor-pointer"
            >
              {lang === 'ta' ? 'ரத்து செய்' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span>
                {editing
                  ? lang === 'ta' ? 'மாற்றங்களைச் சேமி' : 'Save Changes'
                  : lang === 'ta' ? 'பதிவிடு' : 'Publish Listing'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
