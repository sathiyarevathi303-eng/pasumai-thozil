import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { compressImageToDataUrl } from './equipmentService';
import {
  Language,
  SavedSeedRecord,
  SeedCategory,
  SeedFulfillmentMode,
  SeedListingRecord,
  SeedOrderMessageRecord,
  SeedOrderRecord,
  SeedOrderStatus,
  SeedPaymentMethod,
  SeedPhotoRecord,
  SeedPriceLogRecord,
  SeedRecommendationResponse,
  SeedReportReason,
  SeedType,
  SeedUnit,
} from '../types';

export { compressImageToDataUrl };

export const SEED_CATEGORIES: Array<{
  id: SeedCategory;
  label: Record<Language, string>;
  accent: string;
}> = [
  { id: 'paddy', label: { ta: 'நெல் விதைகள்', en: 'Paddy Seeds', hi: 'धान के बीज' }, accent: 'bg-amber-50 text-amber-900 border-amber-200' },
  { id: 'wheat', label: { ta: 'கோதுமை விதைகள்', en: 'Wheat Seeds', hi: 'गेहूं के बीज' }, accent: 'bg-yellow-50 text-yellow-900 border-yellow-200' },
  { id: 'maize', label: { ta: 'மக்காச்சோள விதைகள்', en: 'Maize Seeds', hi: 'मक्का के बीज' }, accent: 'bg-orange-50 text-orange-900 border-orange-200' },
  { id: 'millet', label: { ta: 'சிறுதானிய விதைகள்', en: 'Millet Seeds', hi: 'बाजरा/मोटे अनाज' }, accent: 'bg-lime-50 text-lime-900 border-lime-200' },
  { id: 'groundnut', label: { ta: 'நிலக்கடலை விதைகள்', en: 'Groundnut Seeds', hi: 'मूंगफली के बीज' }, accent: 'bg-amber-50 text-amber-950 border-amber-200' },
  { id: 'cotton', label: { ta: 'பருத்தி விதைகள்', en: 'Cotton Seeds', hi: 'कपास के बीज' }, accent: 'bg-slate-50 text-slate-800 border-slate-200' },
  { id: 'vegetable', label: { ta: 'காய்கறி விதைகள்', en: 'Vegetable Seeds', hi: 'सब्जी के बीज' }, accent: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
  { id: 'fruit', label: { ta: 'பழ விதைகள்', en: 'Fruit Seeds', hi: 'फलों के बीज' }, accent: 'bg-rose-50 text-rose-900 border-rose-200' },
  { id: 'pulses', label: { ta: 'பயறு வகைகள்', en: 'Pulses', hi: 'दालें / दलहन' }, accent: 'bg-teal-50 text-teal-900 border-teal-200' },
  { id: 'oilseed', label: { ta: 'எண்ணெய் வித்துக்கள்', en: 'Oilseed Crops', hi: 'तिलहन बीज' }, accent: 'bg-yellow-50 text-yellow-950 border-yellow-200' },
  { id: 'organic', label: { ta: 'இயற்கை விதைகள்', en: 'Organic Seeds', hi: 'जैविक बीज' }, accent: 'bg-mint-50 text-forest-900 border-forest-900/15' },
  { id: 'other', label: { ta: 'பிற பயிர் விதைகள்', en: 'Other Crop Seeds', hi: 'अन्य फसल बीज' }, accent: 'bg-stone-50 text-stone-800 border-stone-200' },
];

export const SEED_CATEGORY_MAP = Object.fromEntries(
  SEED_CATEGORIES.map((c) => [c.id, c.label])
) as Record<SeedCategory, Record<Language, string>>;

export const SEED_TYPES: Array<{ id: SeedType; label: Record<Language, string> }> = [
  { id: 'open_pollinated', label: { ta: 'நாட்டு / திறந்த மகரந்தச்சேர்க்கை', en: 'Open-Pollinated', hi: 'ओपन-पॉलिनेटेड' } },
  { id: 'hybrid', label: { ta: 'வீரிய ஒட்டு (Hybrid)', en: 'Hybrid', hi: 'हाइब्रिड' } },
  { id: 'heirloom', label: { ta: 'பாரம்பரிய விதை (Heirloom)', en: 'Heirloom / Traditional', hi: 'पारंपरिक बीज' } },
  { id: 'certified', label: { ta: 'சான்று விதை (அறிவிப்பு)', en: 'Claimed Certified', hi: 'प्रमाणित (दावा)' } },
  { id: 'farm_saved', label: { ta: 'பண்ணைச் சேமிப்பு விதை', en: 'Farm-Saved Seed', hi: 'खेत में सहेजे बीज' } },
  { id: 'other', label: { ta: 'பிற வகை', en: 'Other', hi: 'अन्य' } },
];

export function getSeedTypeLabel(type: SeedType, lang: Language): string {
  return SEED_TYPES.find((t) => t.id === type)?.label[lang] || type;
}

export function getSeedUnitLabel(unit: SeedUnit, lang: Language): string {
  const map: Record<SeedUnit, Record<Language, string>> = {
    kg: { ta: 'கிலோ', en: 'kg', hi: 'किग्रा' },
    g: { ta: 'கிராம்', en: 'g', hi: 'ग्राम' },
    packet: { ta: 'பாக்கெட்', en: 'packet', hi: 'पैकेट' },
  };
  return map[unit]?.[lang] || unit;
}

export const ORDER_STATUS_FLOW: SeedOrderStatus[] = [
  'pending',
  'accepted',
  'processing',
  'ready_for_pickup',
  'shipped',
  'delivered',
  'completed',
];

export function getOrderStatusLabel(status: SeedOrderStatus, lang: Language): string {
  const map: Record<SeedOrderStatus, Record<Language, string>> = {
    pending: { ta: 'நிலுவையில்', en: 'Pending', hi: 'लंबित' },
    accepted: { ta: 'ஏற்கப்பட்டது', en: 'Accepted', hi: 'स्वीकृत' },
    rejected: { ta: 'நிராகரிக்கப்பட்டது', en: 'Rejected', hi: 'अस्वीकृत' },
    processing: { ta: 'தயாராகிறது', en: 'Processing', hi: 'प्रोसेसिंग' },
    ready_for_pickup: { ta: 'எடுத்துச் செல்ல தயார்', en: 'Ready for Pickup', hi: 'पिकअप के लिए तैयार' },
    shipped: { ta: 'அனுப்பப்பட்டது', en: 'Shipped', hi: 'भेज दिया गया' },
    delivered: { ta: 'வழங்கப்பட்டது', en: 'Delivered', hi: 'डिलीवर हुआ' },
    completed: { ta: 'முடிவடைந்தது', en: 'Completed', hi: 'पूर्ण' },
    cancelled: { ta: 'ரத்து செய்யப்பட்டது', en: 'Cancelled', hi: 'रद्द' },
  };
  return map[status]?.[lang] || status;
}

export function getPaymentMethodLabel(method: SeedPaymentMethod, lang: Language): string {
  const map: Record<SeedPaymentMethod, Record<Language, string>> = {
    arrange_with_seller: {
      ta: 'விற்பனையாளருடன் நேரடி ஏற்பாடு',
      en: 'Arrange directly with seller',
      hi: 'विक्रेता से सीधे तय करें',
    },
    cash_on_pickup: {
      ta: 'நேரில் எடுக்கும்போது பணம்',
      en: 'Cash on pickup',
      hi: 'पिकअप पर नकद',
    },
    cash_on_delivery: {
      ta: 'பெறும்போது பணம் (COD)',
      en: 'Cash on delivery',
      hi: 'डिलीवरी पर नकद',
    },
  };
  return map[method]?.[lang] || method;
}

export function getReportReasonLabel(reason: SeedReportReason, lang: Language): string {
  const map: Record<SeedReportReason, Record<Language, string>> = {
    misleading_info: { ta: 'தவறான / குழப்பமான தகவல்', en: 'Misleading information', hi: 'भ्रामक जानकारी' },
    expired_seed: { ta: 'காலாவதியான விதை', en: 'Expired seed product', hi: 'एक्सपायर्ड बीज' },
    fake_certification: { ta: 'தவறான சான்றிதழ் தகவல்', en: 'Questionable certification claim', hi: 'संदिग्ध प्रमाणन दावा' },
    incorrect_price: { ta: 'தவறான விலை / இருப்பு', en: 'Incorrect price or stock', hi: 'गलत कीमत या स्टॉक' },
    spam_other: { ta: 'பிற புகார்கள்', en: 'Spam / Other', hi: 'स्पैम / अन्य' },
  };
  return map[reason]?.[lang] || reason;
}

export function makeSeedId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function computeSeedOrderEstimate(params: {
  unitPriceINR: number;
  quantity: number;
  fulfillmentMode: SeedFulfillmentMode;
  deliveryChargeINR: number;
}) {
  const safePrice = Math.max(0, Number(params.unitPriceINR) || 0);
  const safeQty = Math.max(0, Number(params.quantity) || 0);
  const seedSubtotalINR = Number((safePrice * safeQty).toFixed(2));
  const deliveryChargeINR =
    params.fulfillmentMode === 'delivery' ? Math.max(0, Number(params.deliveryChargeINR) || 0) : 0;
  const totalEstimateINR = Number((seedSubtotalINR + deliveryChargeINR).toFixed(2));
  return { seedSubtotalINR, deliveryChargeINR, totalEstimateINR };
}

export function isExpiringSoon(expiryDate?: string, withinDays = 30): boolean {
  if (!expiryDate || !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) return false;
  const target = new Date(`${expiryDate}T23:59:59`).getTime();
  const diffDays = (target - Date.now()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= withinDays;
}

export function isExpired(expiryDate?: string): boolean {
  if (!expiryDate || !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) return false;
  const target = new Date(`${expiryDate}T23:59:59`).getTime();
  return target < Date.now();
}

export function timestampToMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    const s = Number((val as { seconds: unknown }).seconds);
    return Number.isFinite(s) ? s * 1000 : 0;
  }
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

// ---- Firestore CRUD: Listings ----

export async function listActiveSeeds(maxItems = 80): Promise<SeedListingRecord[]> {
  try {
    const q = query(collection(db, 'seedListings'), where('isActive', '==', true), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SeedListingRecord, 'id'>) }))
      .sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'seedListings');
  }
}

export async function listMySeeds(ownerId: string, maxItems = 60): Promise<SeedListingRecord[]> {
  try {
    const q = query(collection(db, 'seedListings'), where('ownerId', '==', ownerId), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SeedListingRecord, 'id'>) }))
      .sort((a, b) => timestampToMs(b.updatedAt || b.createdAt) - timestampToMs(a.updatedAt || a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'seedListings');
  }
}

export async function listSeedPhotos(listingId: string): Promise<SeedPhotoRecord[]> {
  try {
    const q = query(
      collection(db, 'seedListings', listingId, 'photos'),
      where('listingId', '==', listingId),
      limit(6)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SeedPhotoRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `seedListings/${listingId}/photos`);
  }
}

async function recordSeedPriceSnapshot(params: {
  listingId: string;
  ownerId: string;
  category: SeedCategory;
  cropName: string;
  variety: string;
  district: string;
  unit: SeedUnit;
  pricePerUnitINR: number;
}) {
  const logId = makeSeedId('sp');
  const today = new Date().toISOString().slice(0, 10);
  try {
    await setDoc(doc(db, 'seedPriceLogs', logId), {
      listingId: params.listingId,
      ownerId: params.ownerId,
      category: params.category,
      cropName: params.cropName.trim().slice(0, 80),
      variety: params.variety.trim().slice(0, 80),
      district: params.district.trim().slice(0, 80),
      unit: params.unit,
      pricePerUnitINR: params.pricePerUnitINR,
      recordedDate: today,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking price log; never fail listing save if log fails
  }
}

export type SeedListingInput = Omit<
  SeedListingRecord,
  'id' | 'ownerId' | 'sellerEmailVerified' | 'sellerVerified' | 'certificationVerified' | 'createdAt' | 'updatedAt'
>;

export async function createSeedListing(
  ownerId: string,
  sellerEmailVerified: boolean,
  payload: SeedListingInput,
  photos: string[]
): Promise<string> {
  const id = makeSeedId('sd');
  const clean: Record<string, unknown> = {
    ownerId,
    ownerName: payload.ownerName.trim().slice(0, 80) || 'Farmer',
    sellerEmailVerified,
    sellerVerified: false, // Never self-verified
    name: payload.name.trim().slice(0, 120),
    cropName: payload.cropName.trim().slice(0, 80),
    category: payload.category,
    variety: payload.variety.trim().slice(0, 80),
    seedType: payload.seedType,
    isOrganic: Boolean(payload.isOrganic),
    description: payload.description.trim().slice(0, 1500),
    availableQty: Math.max(0, Number(payload.availableQty) || 0),
    minOrderQty: Math.max(1, Number(payload.minOrderQty) || 1),
    unit: payload.unit,
    pricePerUnitINR: Number(Math.max(0.5, Number(payload.pricePerUnitINR) || 0).toFixed(2)),
    certificationClaimed: Boolean(payload.certificationClaimed),
    certificationVerified: false, // Never auto-verified from seller claim
    deliveryAvailable: Boolean(payload.deliveryAvailable),
    deliveryChargeINR: payload.deliveryAvailable ? Math.max(0, Number(payload.deliveryChargeINR) || 0) : 0,
    pickupAvailable: Boolean(payload.pickupAvailable),
    generalLocation: payload.generalLocation.trim().slice(0, 120),
    district: payload.district.trim().slice(0, 80),
    state: payload.state.trim().slice(0, 80) || 'Tamil Nadu',
    isActive: Boolean(payload.isActive),
    photoCount: Math.min(4, photos.length),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.packagingDetails?.trim()) clean.packagingDetails = payload.packagingDetails.trim().slice(0, 160);
  if (payload.harvestDate && /^\d{4}-\d{2}-\d{2}$/.test(payload.harvestDate)) clean.harvestDate = payload.harvestDate;
  if (payload.germinationPct !== undefined && payload.germinationPct >= 0 && payload.germinationPct <= 100) {
    clean.germinationPct = Number(payload.germinationPct);
  }
  if (payload.germinationTestDate && /^\d{4}-\d{2}-\d{2}$/.test(payload.germinationTestDate)) {
    clean.germinationTestDate = payload.germinationTestDate;
  }
  if (payload.storageInfo?.trim()) clean.storageInfo = payload.storageInfo.trim().slice(0, 240);
  if (payload.expiryDate && /^\d{4}-\d{2}-\d{2}$/.test(payload.expiryDate)) clean.expiryDate = payload.expiryDate;
  if (payload.seedTreatment?.trim()) clean.seedTreatment = payload.seedTreatment.trim().slice(0, 200);
  if (payload.certificationNumber?.trim()) clean.certificationNumber = payload.certificationNumber.trim().slice(0, 80);
  if (payload.issuingAuthority?.trim()) clean.issuingAuthority = payload.issuingAuthority.trim().slice(0, 120);
  if (payload.lotNumber?.trim()) clean.lotNumber = payload.lotNumber.trim().slice(0, 80);
  if (payload.village?.trim()) clean.village = payload.village.trim().slice(0, 80);
  if (payload.city?.trim()) clean.city = payload.city.trim().slice(0, 80);
  if (payload.pinCode?.trim()) clean.pinCode = payload.pinCode.trim().slice(0, 10);
  if (payload.thumbnailUrl?.trim()) clean.thumbnailUrl = payload.thumbnailUrl.slice(0, 34500);

  try {
    await setDoc(doc(db, 'seedListings', id), clean);
    for (const dataUrl of photos.slice(0, 4)) {
      const pid = makeSeedId('sph');
      await setDoc(doc(db, 'seedListings', id, 'photos', pid), {
        listingId: id,
        ownerId,
        dataUrl: dataUrl.slice(0, 74500),
        createdAt: serverTimestamp(),
      });
    }
    await recordSeedPriceSnapshot({
      listingId: id,
      ownerId,
      category: payload.category,
      cropName: payload.cropName,
      variety: payload.variety,
      district: payload.district,
      unit: payload.unit,
      pricePerUnitINR: Number(clean.pricePerUnitINR),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `seedListings/${id}`);
  }
}

export async function updateSeedListing(
  listingId: string,
  ownerId: string,
  updates: Partial<SeedListingInput>,
  previousPrice?: number,
  metaForPriceLog?: { category: SeedCategory; cropName: string; variety: string; district: string; unit: SeedUnit }
) {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.ownerName !== undefined) clean.ownerName = updates.ownerName.trim().slice(0, 80);
  if (updates.name !== undefined) clean.name = updates.name.trim().slice(0, 120);
  if (updates.cropName !== undefined) clean.cropName = updates.cropName.trim().slice(0, 80);
  if (updates.category !== undefined) clean.category = updates.category;
  if (updates.variety !== undefined) clean.variety = updates.variety.trim().slice(0, 80);
  if (updates.seedType !== undefined) clean.seedType = updates.seedType;
  if (updates.isOrganic !== undefined) clean.isOrganic = Boolean(updates.isOrganic);
  if (updates.description !== undefined) clean.description = updates.description.trim().slice(0, 1500);
  if (updates.availableQty !== undefined) clean.availableQty = Math.max(0, Number(updates.availableQty) || 0);
  if (updates.minOrderQty !== undefined) clean.minOrderQty = Math.max(1, Number(updates.minOrderQty) || 1);
  if (updates.unit !== undefined) clean.unit = updates.unit;
  if (updates.pricePerUnitINR !== undefined) {
    clean.pricePerUnitINR = Number(Math.max(0.5, Number(updates.pricePerUnitINR) || 0).toFixed(2));
  }
  if (updates.packagingDetails !== undefined && updates.packagingDetails.trim()) {
    clean.packagingDetails = updates.packagingDetails.trim().slice(0, 160);
  }
  if (updates.harvestDate && /^\d{4}-\d{2}-\d{2}$/.test(updates.harvestDate)) clean.harvestDate = updates.harvestDate;
  if (updates.germinationPct !== undefined && updates.germinationPct >= 0 && updates.germinationPct <= 100) {
    clean.germinationPct = Number(updates.germinationPct);
  }
  if (updates.germinationTestDate && /^\d{4}-\d{2}-\d{2}$/.test(updates.germinationTestDate)) {
    clean.germinationTestDate = updates.germinationTestDate;
  }
  if (updates.storageInfo !== undefined && updates.storageInfo.trim()) {
    clean.storageInfo = updates.storageInfo.trim().slice(0, 240);
  }
  if (updates.expiryDate && /^\d{4}-\d{2}-\d{2}$/.test(updates.expiryDate)) clean.expiryDate = updates.expiryDate;
  if (updates.seedTreatment !== undefined && updates.seedTreatment.trim()) {
    clean.seedTreatment = updates.seedTreatment.trim().slice(0, 200);
  }
  if (updates.certificationClaimed !== undefined) clean.certificationClaimed = Boolean(updates.certificationClaimed);
  if (updates.certificationNumber !== undefined && updates.certificationNumber.trim()) {
    clean.certificationNumber = updates.certificationNumber.trim().slice(0, 80);
  }
  if (updates.issuingAuthority !== undefined && updates.issuingAuthority.trim()) {
    clean.issuingAuthority = updates.issuingAuthority.trim().slice(0, 120);
  }
  if (updates.lotNumber !== undefined && updates.lotNumber.trim()) {
    clean.lotNumber = updates.lotNumber.trim().slice(0, 80);
  }
  if (updates.deliveryAvailable !== undefined) clean.deliveryAvailable = Boolean(updates.deliveryAvailable);
  if (updates.deliveryChargeINR !== undefined) clean.deliveryChargeINR = Math.max(0, Number(updates.deliveryChargeINR) || 0);
  if (updates.pickupAvailable !== undefined) clean.pickupAvailable = Boolean(updates.pickupAvailable);
  if (updates.generalLocation !== undefined) clean.generalLocation = updates.generalLocation.trim().slice(0, 120);
  if (updates.village !== undefined && updates.village.trim()) clean.village = updates.village.trim().slice(0, 80);
  if (updates.city !== undefined && updates.city.trim()) clean.city = updates.city.trim().slice(0, 80);
  if (updates.district !== undefined) clean.district = updates.district.trim().slice(0, 80);
  if (updates.state !== undefined) clean.state = updates.state.trim().slice(0, 80);
  if (updates.pinCode !== undefined && updates.pinCode.trim()) clean.pinCode = updates.pinCode.trim().slice(0, 10);
  if (updates.isActive !== undefined) clean.isActive = Boolean(updates.isActive);
  if (updates.thumbnailUrl !== undefined) clean.thumbnailUrl = updates.thumbnailUrl.slice(0, 34500);
  if (updates.photoCount !== undefined) clean.photoCount = Math.min(4, Math.max(0, updates.photoCount));

  try {
    await updateDoc(doc(db, 'seedListings', listingId), clean);
    if (
      updates.pricePerUnitINR !== undefined &&
      previousPrice !== undefined &&
      Math.abs(Number(updates.pricePerUnitINR) - previousPrice) > 0.01 &&
      metaForPriceLog
    ) {
      await recordSeedPriceSnapshot({
        listingId,
        ownerId,
        category: updates.category ?? metaForPriceLog.category,
        cropName: updates.cropName ?? metaForPriceLog.cropName,
        variety: updates.variety ?? metaForPriceLog.variety,
        district: updates.district ?? metaForPriceLog.district,
        unit: updates.unit ?? metaForPriceLog.unit,
        pricePerUnitINR: Number(clean.pricePerUnitINR),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `seedListings/${listingId}`);
  }
}

export async function addSeedPhoto(listingId: string, ownerId: string, dataUrl: string): Promise<string> {
  const pid = makeSeedId('sph');
  try {
    await setDoc(doc(db, 'seedListings', listingId, 'photos', pid), {
      listingId,
      ownerId,
      dataUrl: dataUrl.slice(0, 74500),
      createdAt: serverTimestamp(),
    });
    return pid;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `seedListings/${listingId}/photos/${pid}`);
  }
}

export async function deleteSeedPhoto(listingId: string, photoId: string) {
  try {
    await deleteDoc(doc(db, 'seedListings', listingId, 'photos', photoId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `seedListings/${listingId}/photos/${photoId}`);
  }
}

export async function deleteSeedListing(listingId: string) {
  try {
    await deleteDoc(doc(db, 'seedListings', listingId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `seedListings/${listingId}`);
  }
}

// ---- Saved Seeds ----

export async function listSavedSeeds(ownerId: string): Promise<SavedSeedRecord[]> {
  try {
    const q = query(collection(db, 'savedSeeds'), where('ownerId', '==', ownerId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedSeedRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'savedSeeds');
  }
}

export async function toggleSavedSeed(ownerId: string, listingId: string, currentlySaved: boolean) {
  const saveId = `${ownerId}_${listingId}`;
  try {
    if (currentlySaved) {
      await deleteDoc(doc(db, 'savedSeeds', saveId));
      return false;
    }
    await setDoc(doc(db, 'savedSeeds', saveId), {
      ownerId,
      listingId,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    handleFirestoreError(err, currentlySaved ? OperationType.DELETE : OperationType.CREATE, `savedSeeds/${saveId}`);
  }
}

// ---- Orders & Atomic Inventory Transactions ----

export async function listBuyerSeedOrders(buyerId: string, maxItems = 80): Promise<SeedOrderRecord[]> {
  try {
    const q = query(collection(db, 'seedOrders'), where('buyerId', '==', buyerId), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SeedOrderRecord, 'id'>) }))
      .sort((a, b) => timestampToMs(b.updatedAt || b.createdAt) - timestampToMs(a.updatedAt || a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'seedOrders');
  }
}

export async function listSellerSeedOrders(sellerId: string, maxItems = 80): Promise<SeedOrderRecord[]> {
  try {
    const q = query(collection(db, 'seedOrders'), where('sellerId', '==', sellerId), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SeedOrderRecord, 'id'>) }))
      .sort((a, b) => timestampToMs(b.updatedAt || b.createdAt) - timestampToMs(a.updatedAt || a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'seedOrders');
  }
}

export async function createSeedOrderRequest(params: {
  listing: SeedListingRecord;
  buyerId: string;
  buyerName: string;
  buyerLocation?: string;
  quantity: number;
  fulfillmentMode: SeedFulfillmentMode;
  paymentMethod: SeedPaymentMethod;
  buyerNote?: string;
}): Promise<string> {
  const { listing } = params;
  const qty = Number(params.quantity);
  if (!Number.isFinite(qty) || qty < listing.minOrderQty) {
    throw new Error(`Minimum order quantity is ${listing.minOrderQty} ${listing.unit}.`);
  }
  if (qty > listing.availableQty) {
    throw new Error(`Only ${listing.availableQty} ${listing.unit} currently in stock.`);
  }
  if (params.fulfillmentMode === 'delivery' && !listing.deliveryAvailable) {
    throw new Error('Delivery is not offered for this listing. Please choose pickup.');
  }
  if (params.fulfillmentMode === 'pickup' && !listing.pickupAvailable) {
    throw new Error('Pickup is not offered for this listing. Please choose delivery.');
  }

  const estimate = computeSeedOrderEstimate({
    unitPriceINR: listing.pricePerUnitINR,
    quantity: qty,
    fulfillmentMode: params.fulfillmentMode,
    deliveryChargeINR: listing.deliveryChargeINR,
  });

  const orderId = makeSeedId('sord');
  const data: Record<string, unknown> = {
    listingId: listing.id,
    listingName: listing.name.slice(0, 120),
    cropName: listing.cropName.slice(0, 80),
    variety: listing.variety.slice(0, 80),
    category: listing.category,
    sellerId: listing.ownerId,
    sellerName: listing.ownerName.slice(0, 80),
    sellerLocation: `${listing.generalLocation}, ${listing.district}`.slice(0, 120),
    buyerId: params.buyerId,
    buyerName: params.buyerName.trim().slice(0, 80) || 'Farmer',
    unit: listing.unit,
    unitPriceINR: listing.pricePerUnitINR,
    quantity: qty,
    fulfillmentMode: params.fulfillmentMode,
    seedSubtotalINR: estimate.seedSubtotalINR,
    deliveryChargeINR: estimate.deliveryChargeINR,
    totalEstimateINR: estimate.totalEstimateINR,
    paymentMethod: params.paymentMethod,
    paymentStatus: 'arrangement_pending',
    status: 'pending',
    stockDeducted: false,
    cancellationRequested: false,
    receiptConfirmedByBuyer: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (params.buyerLocation?.trim()) data.buyerLocation = params.buyerLocation.trim().slice(0, 120);
  if (params.buyerNote?.trim()) data.buyerNote = params.buyerNote.trim().slice(0, 500);

  try {
    await setDoc(doc(db, 'seedOrders', orderId), data);
    return orderId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `seedOrders/${orderId}`);
  }
}

/**
 * Seller transitions an order status atomically.
 * - Accepting deducts listing stock inside a Firestore transaction (prevents overselling).
 * - Cancelling an already-deducted order restores listing stock inside the same transaction.
 */
export async function sellerTransitionOrder(
  order: SeedOrderRecord,
  nextStatus: SeedOrderStatus,
  sellerNote?: string
) {
  const noteTrimmed = sellerNote?.trim().slice(0, 400);
  const orderRef = doc(db, 'seedOrders', order.id);
  const listingRef = doc(db, 'seedListings', order.listingId);

  try {
    await runTransaction(db, async (tx) => {
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists()) throw new Error('Order no longer exists.');
      const currentOrder = orderSnap.data() as SeedOrderRecord;

      const orderUpdate: Record<string, unknown> = {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      };
      if (noteTrimmed) orderUpdate.sellerNote = noteTrimmed;

      if (nextStatus === 'accepted' && currentOrder.status === 'pending') {
        const listingSnap = await tx.get(listingRef);
        if (!listingSnap.exists()) throw new Error('Seed listing no longer exists.');
        const currentStock = Number(listingSnap.data().availableQty || 0);
        if (currentStock < currentOrder.quantity) {
          throw new Error(
            `Insufficient stock to accept: only ${currentStock} ${currentOrder.unit} available, order needs ${currentOrder.quantity}.`
          );
        }
        const nextStock = Number((currentStock - currentOrder.quantity).toFixed(2));
        tx.update(listingRef, {
          availableQty: nextStock,
          updatedAt: serverTimestamp(),
        });
        orderUpdate.stockDeducted = true;
      } else if (nextStatus === 'cancelled' && currentOrder.stockDeducted) {
        const listingSnap = await tx.get(listingRef);
        if (listingSnap.exists()) {
          const currentStock = Number(listingSnap.data().availableQty || 0);
          tx.update(listingRef, {
            availableQty: Number((currentStock + currentOrder.quantity).toFixed(2)),
            updatedAt: serverTimestamp(),
          });
        }
        orderUpdate.stockDeducted = false;
        orderUpdate.cancellationRequested = false;
      } else if (nextStatus === 'rejected') {
        orderUpdate.stockDeducted = false;
      }

      tx.update(orderRef, orderUpdate);
    });
  } catch (err) {
    if (err instanceof Error && (err.message.includes('Insufficient stock') || err.message.includes('no longer exists'))) {
      throw err;
    }
    handleFirestoreError(err, OperationType.UPDATE, `seedOrders/${order.id}`);
  }
}

export async function buyerCancelPendingOrder(orderId: string) {
  try {
    await updateDoc(doc(db, 'seedOrders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `seedOrders/${orderId}`);
  }
}

export async function buyerRequestCancellation(orderId: string, reason?: string) {
  try {
    const update: Record<string, unknown> = {
      cancellationRequested: true,
      updatedAt: serverTimestamp(),
    };
    if (reason?.trim()) update.buyerNote = reason.trim().slice(0, 500);
    await updateDoc(doc(db, 'seedOrders', orderId), update);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `seedOrders/${orderId}`);
  }
}

export async function buyerConfirmReceipt(orderId: string) {
  try {
    await updateDoc(doc(db, 'seedOrders', orderId), {
      status: 'completed',
      receiptConfirmedByBuyer: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `seedOrders/${orderId}`);
  }
}

// ---- Private In-App Order Messages ----

export async function listSeedOrderMessages(orderId: string): Promise<SeedOrderMessageRecord[]> {
  try {
    const q = query(
      collection(db, 'seedOrders', orderId, 'messages'),
      where('orderId', '==', orderId),
      limit(80)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SeedOrderMessageRecord, 'id'>) }))
      .sort((a, b) => a.id.localeCompare(b.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `seedOrders/${orderId}/messages`);
  }
}

export async function sendSeedOrderMessage(orderId: string, senderId: string, senderName: string, text: string) {
  const id = makeSeedId('smsg');
  try {
    await setDoc(doc(db, 'seedOrders', orderId, 'messages', id), {
      orderId,
      senderId,
      senderName: senderName.trim().slice(0, 80) || 'Farmer',
      text: text.trim().slice(0, 600),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `seedOrders/${orderId}/messages/${id}`);
  }
}

// ---- Reports ----

export async function submitSeedReport(params: {
  listingId: string;
  listingName: string;
  reporterId: string;
  reason: SeedReportReason;
  details: string;
}) {
  const id = makeSeedId('srep');
  try {
    await setDoc(doc(db, 'seedReports', id), {
      listingId: params.listingId,
      listingName: params.listingName.slice(0, 120),
      reporterId: params.reporterId,
      reason: params.reason,
      details: params.details.trim().slice(0, 600),
      status: 'open',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `seedReports/${id}`);
  }
}

// ---- Price Logs ----

export async function listSeedPriceLogs(maxItems = 150): Promise<SeedPriceLogRecord[]> {
  try {
    const q = query(collection(db, 'seedPriceLogs'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SeedPriceLogRecord, 'id'>) }))
      .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'seedPriceLogs');
  }
}

// ---- AI Seed Recommendation ----

export async function fetchAiSeedRecommendations(params: {
  language: Language;
  location: string;
  soilType: string;
  soilTestSummary?: string;
  season: string;
  waterAvailability: string;
  cropPreference?: string;
}): Promise<SeedRecommendationResponse> {
  const resp = await fetch('/api/recommend-seeds', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await resp.json()) as SeedRecommendationResponse & { error?: string };
  if (!resp.ok) {
    throw new Error(data.error || 'Unable to generate seed recommendations right now.');
  }
  return data;
}
