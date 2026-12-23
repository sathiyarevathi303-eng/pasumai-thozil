import { useEffect, useState } from 'react';
import { Camera, Loader2, ShieldAlert, Trash2, X } from 'lucide-react';
import {
  EquipmentCategory,
  EquipmentCondition,
  EquipmentListingRecord,
  EquipmentPhotoRecord,
  Language,
} from '../../../types';
import {
  addListingPhoto,
  compressImageToDataUrl,
  createEquipmentListing,
  deleteListingPhoto,
  EQUIPMENT_CATEGORIES,
  listListingPhotos,
  updateEquipmentListing,
} from '../../../lib/equipmentService';

interface EquipmentFormModalProps {
  lang: Language;
  ownerId: string;
  ownerName: string;
  ownerVerified: boolean;
  defaultDistrict?: string;
  defaultState?: string;
  editingListing?: EquipmentListingRecord | null;
  onClose: () => void;
  onSaved: () => void;
}

const COPY = {
  ta: {
    addTitle: 'என் கருவியைச் சேர்',
    editTitle: 'கருவி விவரத்தைத் திருத்து',
    name: 'கருவியின் பெயர் *',
    category: 'வகை *',
    brand: 'நிறுவனம் (Brand)',
    model: 'மாடல்',
    year: 'தயாரிப்பு ஆண்டு',
    condition: 'கருவியின் நிலை',
    desc: 'விவரம் & சிறப்பு அம்சங்கள் *',
    ratesTitle: 'வாடகை கட்டணம் (₹ — குறைந்தபட்சம் ஒன்று)',
    hourly: 'மணி நேர வாடகை (₹/hr)',
    daily: 'நாள் வாடகை (₹/day)',
    weekly: 'வார வாடகை (₹/wk)',
    deposit: 'திருப்பி அளிக்கப்படும் வைப்புத்தொகை (₹)',
    deliveryAvail: 'டெலிவரி வசதி உள்ளது',
    deliveryCharge: 'டெலிவரி கட்டணம் (₹)',
    locTitle: 'பொதுவான எடுக்கும் இடம் (துல்லியமான வீட்டு முகவரியைத் தவிர்க்கவும்)',
    generalLoc: 'பகுதி / கிராமம் / நகரம் *',
    district: 'மாவட்டம் *',
    state: 'மாநிலம் *',
    serviceArea: 'சேவை பகுதி (எ.கா. 25 கிமீ சுற்றளவு)',
    availNote: 'கிடைக்கும் நேரம் குறிப்பு',
    active: 'சந்தையில் காட்டு (கிடைக்கும்)',
    photos: 'கருவிப் புகைப்படங்கள் (அதிகபட்சம் 4)',
    uploadBtn: 'புகைப்படம் சேர்',
    save: 'சேமி',
    saving: 'சேமிக்கிறது…',
    cancel: 'ரத்து',
  },
  en: {
    addTitle: 'Add My Equipment',
    editTitle: 'Edit Equipment Listing',
    name: 'Equipment Name *',
    category: 'Category *',
    brand: 'Brand',
    model: 'Model',
    year: 'Manufacturing Year',
    condition: 'Condition',
    desc: 'Description & Attachments *',
    ratesTitle: 'Rental Rates (₹ — enter at least one)',
    hourly: 'Hourly Rate (₹/hr)',
    daily: 'Daily Rate (₹/day)',
    weekly: 'Weekly Rate (₹/wk)',
    deposit: 'Refundable Deposit (₹)',
    deliveryAvail: 'Delivery available',
    deliveryCharge: 'Delivery Charge (₹)',
    locTitle: 'General Pickup Area (Privacy: do NOT enter your exact home address)',
    generalLoc: 'Town / Village / General Area *',
    district: 'District *',
    state: 'State *',
    serviceArea: 'Service Area (e.g. Within 25 km)',
    availNote: 'Availability note (optional)',
    active: 'Publish & mark available in Marketplace',
    photos: 'Equipment Photos (up to 4)',
    uploadBtn: 'Upload Photo',
    save: 'Save Listing',
    saving: 'Saving…',
    cancel: 'Cancel',
  },
  hi: {
    addTitle: 'अपना उपकरण जोड़ें',
    editTitle: 'उपकरण विवरण संपादित करें',
    name: 'उपकरण का नाम *',
    category: 'श्रेणी *',
    brand: 'ब्रांड',
    model: 'मॉडल',
    year: 'निर्माण वर्ष',
    condition: 'स्थिति',
    desc: 'विवरण *',
    ratesTitle: 'किराया दरें (₹ — कम से कम एक)',
    hourly: 'प्रति घंटा (₹/hr)',
    daily: 'प्रति दिन (₹/day)',
    weekly: 'प्रति सप्ताह (₹/wk)',
    deposit: 'रिफंडेबल डिपॉजिट (₹)',
    deliveryAvail: 'डिलीवरी उपलब्ध है',
    deliveryCharge: 'डिलीवरी शुल्क (₹)',
    locTitle: 'सामान्य पिकअप क्षेत्र (सटीक घर का पता न डालें)',
    generalLoc: 'गाँव / शहर / क्षेत्र *',
    district: 'ज़िला *',
    state: 'राज्य *',
    serviceArea: 'सेवा क्षेत्र (जैसे 25 किमी)',
    availNote: 'उपलब्धता नोट',
    active: 'बाज़ार में प्रकाशित करें',
    photos: 'उपकरण फ़ोटो (अधिकतम 4)',
    uploadBtn: 'फ़ोटो जोड़ें',
    save: 'सहेजें',
    saving: 'सहेज रहे हैं…',
    cancel: 'रद्द करें',
  },
};

export function EquipmentFormModal({
  lang,
  ownerId,
  ownerName,
  ownerVerified,
  defaultDistrict = '',
  defaultState = 'Tamil Nadu',
  editingListing,
  onClose,
  onSaved,
}: EquipmentFormModalProps) {
  const c = COPY[lang];

  const [name, setName] = useState(editingListing?.name || '');
  const [category, setCategory] = useState<EquipmentCategory>(editingListing?.category || 'tractor');
  const [brand, setBrand] = useState(editingListing?.brand || '');
  const [model, setModel] = useState(editingListing?.model || '');
  const [year, setYear] = useState(editingListing?.manufacturingYear ? String(editingListing.manufacturingYear) : '');
  const [condition, setCondition] = useState<EquipmentCondition>(editingListing?.condition || 'good');
  const [description, setDescription] = useState(editingListing?.description || '');
  const [hourlyRate, setHourlyRate] = useState(editingListing?.hourlyRateINR ? String(editingListing.hourlyRateINR) : '');
  const [dailyRate, setDailyRate] = useState(editingListing?.dailyRateINR ? String(editingListing.dailyRateINR) : '');
  const [weeklyRate, setWeeklyRate] = useState(editingListing?.weeklyRateINR ? String(editingListing.weeklyRateINR) : '');
  const [deposit, setDeposit] = useState(editingListing?.depositINR ? String(editingListing.depositINR) : '');
  const [deliveryAvailable, setDeliveryAvailable] = useState(editingListing?.deliveryAvailable ?? false);
  const [deliveryCharge, setDeliveryCharge] = useState(
    editingListing?.deliveryChargeINR ? String(editingListing.deliveryChargeINR) : ''
  );
  const [generalLocation, setGeneralLocation] = useState(editingListing?.generalLocation || '');
  const [district, setDistrict] = useState(editingListing?.district || defaultDistrict);
  const [state, setState] = useState(editingListing?.state || defaultState);
  const [serviceArea, setServiceArea] = useState(editingListing?.serviceArea || '');
  const [availabilityNote, setAvailabilityNote] = useState(editingListing?.availabilityNote || '');
  const [isActive, setIsActive] = useState(editingListing?.isActive ?? true);

  // Photos: new compressed dataUrls + existing subcollection docs when editing
  const [existingPhotos, setExistingPhotos] = useState<EquipmentPhotoRecord[]>([]);
  const [newPhotos, setNewPhotos] = useState<string[]>([]);
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string>(editingListing?.thumbnailUrl || '');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editingListing) return;
    listListingPhotos(editingListing.id)
      .then(setExistingPhotos)
      .catch(() => {});
  }, [editingListing]);

  const totalPhotoCount = existingPhotos.length + newPhotos.length;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = Math.max(0, 4 - totalPhotoCount);
    if (remaining === 0) {
      setError('Maximum 4 photos allowed per equipment listing.');
      return;
    }

    setPhotoBusy(true);
    setError(null);
    try {
      const added: string[] = [];
      for (const file of files.slice(0, remaining)) {
        const compressed = await compressImageToDataUrl(file, 640, 0.62, 72000);
        added.push(compressed);
        if (!thumbnailDataUrl && added.length === 1 && newPhotos.length === 0 && existingPhotos.length === 0) {
          const thumb = await compressImageToDataUrl(file, 320, 0.52, 33000);
          setThumbnailDataUrl(thumb);
        }
      }
      setNewPhotos((prev) => [...prev, ...added].slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process photo.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemoveExistingPhoto = async (photo: EquipmentPhotoRecord) => {
    if (!editingListing) return;
    try {
      await deleteListingPhoto(editingListing.id, photo.id);
      setExistingPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete photo.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const h = hourlyRate.trim() ? Number(hourlyRate) : 0;
    const d = dailyRate.trim() ? Number(dailyRate) : 0;
    const w = weeklyRate.trim() ? Number(weeklyRate) : 0;
    const dep = deposit.trim() ? Number(deposit) : 0;
    const deliv = deliveryAvailable && deliveryCharge.trim() ? Number(deliveryCharge) : 0;
    const yr = year.trim() ? Number(year) : undefined;

    if (!name.trim() || !description.trim() || !generalLocation.trim() || !district.trim() || !state.trim()) {
      setError('Please complete all required (*) fields.');
      return;
    }
    if (h <= 0 && d <= 0 && w <= 0) {
      setError('Enter at least one rental rate (hourly, daily, or weekly).');
      return;
    }
    if (yr !== undefined && (yr < 1950 || yr > 2030)) {
      setError('Manufacturing year must be between 1950 and 2030.');
      return;
    }

    setSaving(true);
    try {
      if (editingListing) {
        let nextCount = existingPhotos.length;
        for (const p of newPhotos) {
          await addListingPhoto(editingListing.id, ownerId, p);
          nextCount += 1;
        }
        await updateEquipmentListing(editingListing.id, {
          ownerName,
          name,
          category,
          brand,
          model,
          manufacturingYear: yr,
          condition,
          description,
          hourlyRateINR: h,
          dailyRateINR: d,
          weeklyRateINR: w,
          depositINR: dep,
          deliveryAvailable,
          deliveryChargeINR: deliv,
          generalLocation,
          district,
          state,
          serviceArea,
          availabilityNote,
          isActive,
          photoCount: Math.min(4, nextCount),
          ...(thumbnailDataUrl ? { thumbnailUrl: thumbnailDataUrl } : {}),
        });
      } else {
        await createEquipmentListing(
          ownerId,
          ownerVerified,
          {
            ownerName,
            name,
            category,
            brand: brand || undefined,
            model: model || undefined,
            manufacturingYear: yr,
            condition,
            description,
            hourlyRateINR: h > 0 ? h : undefined,
            dailyRateINR: d > 0 ? d : undefined,
            weeklyRateINR: w > 0 ? w : undefined,
            depositINR: dep,
            deliveryAvailable,
            deliveryChargeINR: deliv,
            generalLocation,
            district,
            state,
            serviceArea: serviceArea || undefined,
            availabilityNote: availabilityNote || undefined,
            isActive,
            thumbnailUrl: thumbnailDataUrl || undefined,
          },
          newPhotos
        );
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save equipment listing.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[950] flex items-end sm:items-center justify-center bg-forest-950/60 p-0 sm:p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-forest-900/10 pb-3">
          <h2 className="text-lg font-bold text-forest-950">{editingListing ? c.editTitle : c.addTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {/* Photos */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-forest-950">{c.photos}</label>
            <div className="flex flex-wrap gap-2.5">
              {existingPhotos.map((p) => (
                <div key={p.id} className="relative h-20 w-20 overflow-hidden rounded-xl border border-forest-900/15">
                  <img src={p.dataUrl} alt="Equipment" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => void handleRemoveExistingPhoto(p)}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white cursor-pointer"
                    aria-label="Remove photo"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {newPhotos.map((src, idx) => (
                <div key={idx} className="relative h-20 w-20 overflow-hidden rounded-xl border border-leaf-600/40">
                  <img src={src} alt="New equipment" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setNewPhotos((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white cursor-pointer"
                    aria-label="Remove new photo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {totalPhotoCount < 4 && (
                <label className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-forest-900/20 bg-mint-50/60 text-[11px] font-semibold text-forest-900 hover:bg-mint-50">
                  {photoBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
                  <span>{c.uploadBtn}</span>
                  <input type="file" accept="image/*" multiple onChange={(e) => void handlePhotoUpload(e)} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-forest-900 mb-1">{c.name}</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={120}
                className="min-h-[42px] w-full rounded-xl border border-forest-900/20 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-forest-900 mb-1">{c.category}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EquipmentCategory)}
                className="min-h-[42px] w-full rounded-xl border border-forest-900/20 bg-white px-3 text-sm"
              >
                {EQUIPMENT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-forest-900 mb-1">{c.condition}</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as EquipmentCondition)}
                className="min-h-[42px] w-full rounded-xl border border-forest-900/20 bg-white px-3 text-sm"
              >
                <option value="excellent">{lang === 'ta' ? 'மிகச் சிறந்தது' : 'Excellent'}</option>
                <option value="good">{lang === 'ta' ? 'நல்ல நிலை' : 'Good'}</option>
                <option value="fair">{lang === 'ta' ? 'சாதாரண நிலை' : 'Fair'}</option>
              </select>
            </div>

            <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder={c.brand} maxLength={80} className="min-h-[42px] rounded-xl border border-forest-900/20 px-3 text-sm" />
            <input value={model} onChange={(e) => setModel(e.target.value)} placeholder={c.model} maxLength={80} className="min-h-[42px] rounded-xl border border-forest-900/20 px-3 text-sm" />
            <input type="number" min="1950" max="2030" value={year} onChange={(e) => setYear(e.target.value)} placeholder={c.year} className="min-h-[42px] rounded-xl border border-forest-900/20 px-3 text-sm tabular-nums" />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-forest-900 mb-1">{c.desc}</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1200}
              className="w-full rounded-xl border border-forest-900/20 p-3 text-sm"
            />
          </div>

          {/* Rates */}
          <div className="rounded-2xl bg-mint-50/70 p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-forest-950">{c.ratesTitle}</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input type="number" min="0" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} placeholder={c.hourly} className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums" />
              <input type="number" min="0" value={dailyRate} onChange={(e) => setDailyRate(e.target.value)} placeholder={c.daily} className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums" />
              <input type="number" min="0" value={weeklyRate} onChange={(e) => setWeeklyRate(e.target.value)} placeholder={c.weekly} className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums" />
              <input type="number" min="0" value={deposit} onChange={(e) => setDeposit(e.target.value)} placeholder={c.deposit} className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm tabular-nums" />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deliveryAvailable}
                  onChange={(e) => setDeliveryAvailable(e.target.checked)}
                  className="h-4 w-4 accent-forest-900"
                />
                <span>{c.deliveryAvail}</span>
              </label>
              {deliveryAvailable && (
                <input
                  type="number"
                  min="0"
                  value={deliveryCharge}
                  onChange={(e) => setDeliveryCharge(e.target.value)}
                  placeholder={c.deliveryCharge}
                  className="min-h-[38px] w-44 rounded-xl border border-forest-900/15 bg-white px-3 text-xs tabular-nums"
                />
              )}
            </div>
          </div>

          {/* General Location (Privacy Notice) */}
          <div className="space-y-2.5">
            <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-950">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>{c.locTitle}</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input required value={generalLocation} onChange={(e) => setGeneralLocation(e.target.value)} placeholder={c.generalLoc} maxLength={120} className="min-h-[40px] rounded-xl border border-forest-900/20 px-3 text-sm" />
              <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={c.district} maxLength={80} className="min-h-[40px] rounded-xl border border-forest-900/20 px-3 text-sm" />
              <input required value={state} onChange={(e) => setState(e.target.value)} placeholder={c.state} maxLength={80} className="min-h-[40px] rounded-xl border border-forest-900/20 px-3 text-sm" />
              <input value={serviceArea} onChange={(e) => setServiceArea(e.target.value)} placeholder={c.serviceArea} maxLength={160} className="min-h-[40px] rounded-xl border border-forest-900/20 px-3 text-sm" />
            </div>
            <input value={availabilityNote} onChange={(e) => setAvailabilityNote(e.target.value)} placeholder={c.availNote} maxLength={240} className="min-h-[40px] w-full rounded-xl border border-forest-900/20 px-3 text-sm" />
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-950 cursor-pointer">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 accent-forest-900" />
              <span>{c.active}</span>
            </label>
          </div>

          {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}

          <div className="flex items-center justify-end gap-2 border-t border-forest-900/10 pt-3">
            <button type="button" onClick={onClose} className="min-h-[42px] rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-900 cursor-pointer">
              {c.cancel}
            </button>
            <button
              type="submit"
              disabled={saving || photoBusy}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{saving ? c.saving : c.save}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
