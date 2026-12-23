import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  BookingMessageRecord,
  BookingStatus,
  EquipmentBlockRecord,
  EquipmentBookingRecord,
  EquipmentCategory,
  EquipmentCondition,
  EquipmentListingRecord,
  EquipmentPhotoRecord,
  EquipmentReviewRecord,
  Language,
  RentalRateUnit,
} from '../types';

export const EQUIPMENT_CATEGORIES: Array<{
  id: EquipmentCategory;
  label: Record<Language, string>;
}> = [
  { id: 'tractor', label: { ta: 'டிராக்டர்', en: 'Tractors', hi: 'ट्रैक्टर' } },
  { id: 'rotavator', label: { ta: 'ரோட்டாவேட்டர்', en: 'Rotavators', hi: 'रोटावेटर' } },
  {
    id: 'cultivator_plough',
    label: { ta: 'கலப்பை / கல்டிவேட்டர்', en: 'Cultivators & Ploughs', hi: 'कल्टीवेटर व हल' },
  },
  { id: 'harvester', label: { ta: 'அறுவடை இயந்திரம்', en: 'Harvesters', hi: 'हार्वेस्टर' } },
  { id: 'seeder', label: { ta: 'விதை விதைக்கும் இயந்திரம்', en: 'Seed Sowing Machines', hi: 'सीड ड्रिल / बुवाई मशीन' } },
  { id: 'sprayer', label: { ta: 'தெளிப்பான் (Sprayer)', en: 'Sprayers', hi: 'स्प्रेयर' } },
  { id: 'water_pump', label: { ta: 'நீர் பம்ப்', en: 'Water Pumps', hi: 'वॉटर पंप' } },
  {
    id: 'drip_irrigation',
    label: { ta: 'சொட்டு நீர்ப்பாசன கருவி', en: 'Drip Irrigation Equipment', hi: 'ड्रिप सिंचाई उपकरण' },
  },
  { id: 'drone', label: { ta: 'விவசாய ட்ரோன்', en: 'Agricultural Drones', hi: 'कृषि ड्रोन' } },
  { id: 'trailer', label: { ta: 'டிரெய்லர் / வண்டி', en: 'Trailers', hi: 'ट्रॉली / ट्रेलर' } },
  { id: 'thresher', label: { ta: 'கதிரடிக்கும் இயந்திரம்', en: 'Threshers', hi: 'थ्रेशर' } },
  { id: 'other', label: { ta: 'பிற விவசாய கருவிகள்', en: 'Other Farming Equipment', hi: 'अन्य कृषि उपकरण' } },
];

export const CATEGORY_MAP = Object.fromEntries(
  EQUIPMENT_CATEGORIES.map((c) => [c.id, c.label])
) as Record<EquipmentCategory, Record<Language, string>>;

export function getConditionLabel(cond: EquipmentCondition, lang: Language): string {
  const map: Record<EquipmentCondition, Record<Language, string>> = {
    excellent: { ta: 'மிகச் சிறந்தது', en: 'Excellent', hi: 'उत्कृष्ट' },
    good: { ta: 'நல்ல நிலை', en: 'Good', hi: 'अच्छी स्थिति' },
    fair: { ta: 'சாதாரண நிலை', en: 'Fair', hi: 'सामान्य स्थिति' },
  };
  return map[cond]?.[lang] || cond;
}

export function getBookingStatusLabel(status: BookingStatus, lang: Language): string {
  const map: Record<BookingStatus, Record<Language, string>> = {
    pending: { ta: 'காத்திருக்கிறது', en: 'Pending', hi: 'लंबित' },
    accepted: { ta: 'ஏற்கப்பட்டது', en: 'Accepted', hi: 'स्वीकृत' },
    rejected: { ta: 'நிராகரிக்கப்பட்டது', en: 'Rejected', hi: 'अस्वीकृत' },
    active: { ta: 'நடைபெறுகிறது', en: 'Active', hi: 'सक्रिय' },
    completed: { ta: 'முடிவடைந்தது', en: 'Completed', hi: 'पूर्ण' },
    cancelled: { ta: 'ரத்து செய்யப்பட்டது', en: 'Cancelled', hi: 'रद्द' },
  };
  return map[status]?.[lang] || status;
}

export function makeEqId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Compresses an uploaded image file to JPEG data URL via Canvas so Firestore stays fast & within size limits.
 */
export async function compressImageToDataUrl(
  file: File,
  maxWidth = 640,
  quality = 0.62,
  maxChars = 72000
): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = dataUrl;
  });

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;
  if (width > maxWidth) {
    height = Math.round((height * maxWidth) / width);
    width = maxWidth;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable in browser.');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  let q = quality;
  let out = canvas.toDataURL('image/jpeg', q);
  while (out.length > maxChars && q > 0.28) {
    q -= 0.1;
    out = canvas.toDataURL('image/jpeg', q);
  }
  if (out.length > maxChars) {
    canvas.width = Math.max(1, Math.round(canvas.width * 0.72));
    canvas.height = Math.max(1, Math.round(canvas.height * 0.72));
    const ctx2 = canvas.getContext('2d');
    ctx2?.drawImage(img, 0, 0, canvas.width, canvas.height);
    out = canvas.toDataURL('image/jpeg', 0.45);
  }
  if (out.length > maxChars) {
    throw new Error('Image is still too large after compression. Please select a smaller photo.');
  }
  return out;
}

/**
 * Checks whether two inclusive YYYY-MM-DD date ranges overlap.
 */
export function dateRangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

export function computeRentalEstimate(params: {
  unitRateINR: number;
  duration: number;
  needsDelivery: boolean;
  deliveryChargeINR: number;
  refundableDepositINR: number;
}) {
  const safeRate = Math.max(0, Number(params.unitRateINR) || 0);
  const safeDur = Math.max(1, Math.floor(Number(params.duration) || 1));
  const rentalAmountINR = Number((safeRate * safeDur).toFixed(2));
  const deliveryChargeINR = params.needsDelivery ? Math.max(0, Number(params.deliveryChargeINR) || 0) : 0;
  const refundableDepositINR = Math.max(0, Number(params.refundableDepositINR) || 0);
  const estimatedTotalINR = Number((rentalAmountINR + deliveryChargeINR + refundableDepositINR).toFixed(2));
  return { rentalAmountINR, deliveryChargeINR, refundableDepositINR, estimatedTotalINR };
}

export function getRateForUnit(listing: EquipmentListingRecord, unit: RentalRateUnit): number {
  if (unit === 'hourly') return Number(listing.hourlyRateINR || 0);
  if (unit === 'daily') return Number(listing.dailyRateINR || 0);
  return Number(listing.weeklyRateINR || 0);
}

// ---- Firestore CRUD ----

export async function listActiveEquipment(maxItems = 60): Promise<EquipmentListingRecord[]> {
  try {
    const q = query(collection(db, 'equipmentListings'), where('isActive', '==', true), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EquipmentListingRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'equipmentListings');
  }
}

export async function listMyEquipment(ownerId: string, maxItems = 40): Promise<EquipmentListingRecord[]> {
  try {
    const q = query(collection(db, 'equipmentListings'), where('ownerId', '==', ownerId), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EquipmentListingRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'equipmentListings');
  }
}

export async function listListingPhotos(listingId: string): Promise<EquipmentPhotoRecord[]> {
  try {
    const q = query(
      collection(db, 'equipmentListings', listingId, 'photos'),
      where('listingId', '==', listingId),
      limit(6)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EquipmentPhotoRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `equipmentListings/${listingId}/photos`);
  }
}

export async function createEquipmentListing(
  ownerId: string,
  ownerVerified: boolean,
  payload: Omit<EquipmentListingRecord, 'id' | 'ownerId' | 'ownerVerified' | 'createdAt' | 'updatedAt'>,
  photos: string[]
): Promise<string> {
  const id = makeEqId('eq');
  const cleanPayload: Record<string, unknown> = {
    ownerId,
    ownerName: payload.ownerName.trim().slice(0, 80) || 'Farmer',
    ownerVerified,
    name: payload.name.trim().slice(0, 120),
    category: payload.category,
    condition: payload.condition,
    description: payload.description.trim().slice(0, 1200),
    deliveryAvailable: Boolean(payload.deliveryAvailable),
    generalLocation: payload.generalLocation.trim().slice(0, 120),
    district: payload.district.trim().slice(0, 80),
    state: payload.state.trim().slice(0, 80) || 'Tamil Nadu',
    isActive: Boolean(payload.isActive),
    photoCount: Math.min(4, photos.length),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.brand?.trim()) cleanPayload.brand = payload.brand.trim().slice(0, 80);
  if (payload.model?.trim()) cleanPayload.model = payload.model.trim().slice(0, 80);
  if (payload.manufacturingYear) cleanPayload.manufacturingYear = Math.round(payload.manufacturingYear);
  if (payload.hourlyRateINR !== undefined && payload.hourlyRateINR > 0) cleanPayload.hourlyRateINR = payload.hourlyRateINR;
  if (payload.dailyRateINR !== undefined && payload.dailyRateINR > 0) cleanPayload.dailyRateINR = payload.dailyRateINR;
  if (payload.weeklyRateINR !== undefined && payload.weeklyRateINR > 0) cleanPayload.weeklyRateINR = payload.weeklyRateINR;
  if (payload.depositINR !== undefined && payload.depositINR >= 0) cleanPayload.depositINR = payload.depositINR;
  if (payload.deliveryChargeINR !== undefined && payload.deliveryChargeINR >= 0) {
    cleanPayload.deliveryChargeINR = payload.deliveryChargeINR;
  }
  if (payload.serviceArea?.trim()) cleanPayload.serviceArea = payload.serviceArea.trim().slice(0, 160);
  if (payload.availabilityNote?.trim()) cleanPayload.availabilityNote = payload.availabilityNote.trim().slice(0, 240);
  if (payload.thumbnailUrl?.trim()) cleanPayload.thumbnailUrl = payload.thumbnailUrl.slice(0, 34500);

  try {
    await setDoc(doc(db, 'equipmentListings', id), cleanPayload);
    for (const dataUrl of photos.slice(0, 4)) {
      const pid = makeEqId('ph');
      await setDoc(doc(db, 'equipmentListings', id, 'photos', pid), {
        listingId: id,
        ownerId,
        dataUrl: dataUrl.slice(0, 74500),
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `equipmentListings/${id}`);
  }
}

export async function updateEquipmentListing(
  listingId: string,
  updates: Partial<Omit<EquipmentListingRecord, 'id' | 'ownerId' | 'ownerVerified' | 'createdAt' | 'updatedAt'>>
) {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.ownerName !== undefined) clean.ownerName = updates.ownerName.trim().slice(0, 80);
  if (updates.name !== undefined) clean.name = updates.name.trim().slice(0, 120);
  if (updates.category !== undefined) clean.category = updates.category;
  if (updates.brand !== undefined && updates.brand.trim()) clean.brand = updates.brand.trim().slice(0, 80);
  if (updates.model !== undefined && updates.model.trim()) clean.model = updates.model.trim().slice(0, 80);
  if (updates.manufacturingYear !== undefined && updates.manufacturingYear >= 1950) {
    clean.manufacturingYear = Math.round(updates.manufacturingYear);
  }
  if (updates.condition !== undefined) clean.condition = updates.condition;
  if (updates.description !== undefined) clean.description = updates.description.trim().slice(0, 1200);
  if (updates.hourlyRateINR !== undefined) clean.hourlyRateINR = Math.max(0, updates.hourlyRateINR);
  if (updates.dailyRateINR !== undefined) clean.dailyRateINR = Math.max(0, updates.dailyRateINR);
  if (updates.weeklyRateINR !== undefined) clean.weeklyRateINR = Math.max(0, updates.weeklyRateINR);
  if (updates.depositINR !== undefined) clean.depositINR = Math.max(0, updates.depositINR);
  if (updates.deliveryAvailable !== undefined) clean.deliveryAvailable = Boolean(updates.deliveryAvailable);
  if (updates.deliveryChargeINR !== undefined) clean.deliveryChargeINR = Math.max(0, updates.deliveryChargeINR);
  if (updates.generalLocation !== undefined) clean.generalLocation = updates.generalLocation.trim().slice(0, 120);
  if (updates.district !== undefined) clean.district = updates.district.trim().slice(0, 80);
  if (updates.state !== undefined) clean.state = updates.state.trim().slice(0, 80);
  if (updates.serviceArea !== undefined) clean.serviceArea = updates.serviceArea.trim().slice(0, 160);
  if (updates.isActive !== undefined) clean.isActive = Boolean(updates.isActive);
  if (updates.availabilityNote !== undefined) clean.availabilityNote = updates.availabilityNote.trim().slice(0, 240);
  if (updates.thumbnailUrl !== undefined) clean.thumbnailUrl = updates.thumbnailUrl.slice(0, 34500);
  if (updates.photoCount !== undefined) clean.photoCount = Math.min(4, Math.max(0, updates.photoCount));

  try {
    await updateDoc(doc(db, 'equipmentListings', listingId), clean);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `equipmentListings/${listingId}`);
  }
}

export async function addListingPhoto(listingId: string, ownerId: string, dataUrl: string): Promise<string> {
  const pid = makeEqId('ph');
  try {
    await setDoc(doc(db, 'equipmentListings', listingId, 'photos', pid), {
      listingId,
      ownerId,
      dataUrl: dataUrl.slice(0, 74500),
      createdAt: serverTimestamp(),
    });
    return pid;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `equipmentListings/${listingId}/photos/${pid}`);
  }
}

export async function deleteListingPhoto(listingId: string, photoId: string) {
  try {
    await deleteDoc(doc(db, 'equipmentListings', listingId, 'photos', photoId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `equipmentListings/${listingId}/photos/${photoId}`);
  }
}

export async function deleteEquipmentListing(listingId: string) {
  try {
    await deleteDoc(doc(db, 'equipmentListings', listingId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `equipmentListings/${listingId}`);
  }
}

// ---- Availability Blocks ----

export async function listAllActiveBlocks(maxItems = 120): Promise<EquipmentBlockRecord[]> {
  try {
    const q = query(collection(db, 'equipmentBlocks'), where('status', '==', 'confirmed'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EquipmentBlockRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'equipmentBlocks');
  }
}

export async function listListingBlocks(listingId: string): Promise<EquipmentBlockRecord[]> {
  try {
    const q = query(
      collection(db, 'equipmentBlocks'),
      where('listingId', '==', listingId),
      where('status', '==', 'confirmed'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EquipmentBlockRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'equipmentBlocks');
  }
}

// ---- Bookings ----

export async function listOwnerBookings(ownerId: string, maxItems = 60): Promise<EquipmentBookingRecord[]> {
  try {
    const q = query(collection(db, 'equipmentBookings'), where('ownerId', '==', ownerId), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EquipmentBookingRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'equipmentBookings');
  }
}

export async function listRenterBookings(renterId: string, maxItems = 60): Promise<EquipmentBookingRecord[]> {
  try {
    const q = query(collection(db, 'equipmentBookings'), where('renterId', '==', renterId), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EquipmentBookingRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'equipmentBookings');
  }
}

export async function createRentalRequest(
  payload: Omit<EquipmentBookingRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  // Check live confirmed blocks before submitting
  const existingBlocks = await listListingBlocks(payload.listingId);
  const conflict = existingBlocks.find((b) =>
    dateRangesOverlap(payload.startDate, payload.endDate, b.startDate, b.endDate)
  );
  if (conflict) {
    throw new Error(`Selected dates conflict with a confirmed rental (${conflict.startDate} to ${conflict.endDate}).`);
  }

  const id = makeEqId('bk');
  const data: Record<string, unknown> = {
    listingId: payload.listingId,
    listingName: payload.listingName.trim().slice(0, 120),
    listingCategory: (payload.listingCategory || 'other').slice(0, 40),
    ownerId: payload.ownerId,
    ownerName: payload.ownerName.trim().slice(0, 80) || 'Farmer',
    renterId: payload.renterId,
    renterName: payload.renterName.trim().slice(0, 80) || 'Farmer',
    rateUnit: payload.rateUnit,
    unitRateINR: payload.unitRateINR,
    duration: Math.max(1, Math.floor(payload.duration)),
    startDate: payload.startDate,
    endDate: payload.endDate,
    needsDelivery: Boolean(payload.needsDelivery),
    rentalAmountINR: payload.rentalAmountINR,
    deliveryChargeINR: payload.deliveryChargeINR,
    refundableDepositINR: payload.refundableDepositINR,
    estimatedTotalINR: payload.estimatedTotalINR,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (payload.renterLocation?.trim()) data.renterLocation = payload.renterLocation.trim().slice(0, 120);
  if (payload.purposeNote?.trim()) data.purposeNote = payload.purposeNote.trim().slice(0, 500);

  try {
    await setDoc(doc(db, 'equipmentBookings', id), data);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `equipmentBookings/${id}`);
  }
}

export async function ownerRespondToBooking(
  booking: EquipmentBookingRecord,
  nextStatus: 'accepted' | 'rejected' | 'active' | 'completed' | 'cancelled',
  ownerNote?: string
) {
  const noteTrimmed = ownerNote?.trim().slice(0, 400);

  if (nextStatus === 'accepted') {
    // Re-check live confirmed blocks before accepting to prevent overlapping bookings
    const existingBlocks = await listListingBlocks(booking.listingId);
    const conflict = existingBlocks.find(
      (b) => b.bookingId !== booking.id && dateRangesOverlap(booking.startDate, booking.endDate, b.startDate, b.endDate)
    );
    if (conflict) {
      throw new Error(
        `Cannot accept: dates overlap an existing confirmed booking (${conflict.startDate} to ${conflict.endDate}).`
      );
    }

    const batch = writeBatch(db);
    const bookingUpdate: Record<string, unknown> = { status: 'accepted', updatedAt: serverTimestamp() };
    if (noteTrimmed) bookingUpdate.ownerNote = noteTrimmed;
    batch.update(doc(db, 'equipmentBookings', booking.id), bookingUpdate);
    batch.set(doc(db, 'equipmentBlocks', `blk_${booking.id}`), {
      listingId: booking.listingId,
      ownerId: booking.ownerId,
      bookingId: booking.id,
      startDate: booking.startDate,
      endDate: booking.endDate,
      status: 'confirmed',
      createdAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `equipmentBookings/${booking.id}`);
    }
  }

  try {
    const batch = writeBatch(db);
    const bookingUpdate: Record<string, unknown> = { status: nextStatus, updatedAt: serverTimestamp() };
    if (noteTrimmed) bookingUpdate.ownerNote = noteTrimmed;
    batch.update(doc(db, 'equipmentBookings', booking.id), bookingUpdate);
    if (nextStatus === 'completed' || nextStatus === 'cancelled') {
      if (booking.status === 'accepted' || booking.status === 'active') {
        batch.update(doc(db, 'equipmentBlocks', `blk_${booking.id}`), { status: nextStatus });
      }
    }
    await batch.commit();
  } catch (err) {
    // Fallback if block doc wasn't created yet
    try {
      const bookingUpdate: Record<string, unknown> = { status: nextStatus, updatedAt: serverTimestamp() };
      if (noteTrimmed) bookingUpdate.ownerNote = noteTrimmed;
      await updateDoc(doc(db, 'equipmentBookings', booking.id), bookingUpdate);
    } catch (err2) {
      handleFirestoreError(err2, OperationType.UPDATE, `equipmentBookings/${booking.id}`);
    }
  }
}

export async function renterCancelBooking(booking: EquipmentBookingRecord) {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'equipmentBookings', booking.id), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
    if (booking.status === 'accepted') {
      batch.update(doc(db, 'equipmentBlocks', `blk_${booking.id}`), { status: 'cancelled' });
    }
    await batch.commit();
  } catch (err) {
    try {
      await updateDoc(doc(db, 'equipmentBookings', booking.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (err2) {
      handleFirestoreError(err2, OperationType.UPDATE, `equipmentBookings/${booking.id}`);
    }
  }
}

// ---- Private In-App Booking Messages ----

export async function listBookingMessages(bookingId: string): Promise<BookingMessageRecord[]> {
  try {
    const q = query(
      collection(db, 'equipmentBookings', bookingId, 'messages'),
      where('bookingId', '==', bookingId),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<BookingMessageRecord, 'id'>) }))
      .sort((a, b) => a.id.localeCompare(b.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `equipmentBookings/${bookingId}/messages`);
  }
}

export async function sendBookingMessage(bookingId: string, senderId: string, senderName: string, text: string) {
  const id = makeEqId('msg');
  try {
    await setDoc(doc(db, 'equipmentBookings', bookingId, 'messages', id), {
      bookingId,
      senderId,
      senderName: senderName.trim().slice(0, 80) || 'Farmer',
      text: text.trim().slice(0, 600),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `equipmentBookings/${bookingId}/messages/${id}`);
  }
}

// ---- Verified Reviews (Strictly After Completed Rental) ----

export async function listAllEquipmentReviews(maxItems = 120): Promise<EquipmentReviewRecord[]> {
  try {
    const q = query(collection(db, 'equipmentReviews'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EquipmentReviewRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'equipmentReviews');
  }
}

export async function submitEquipmentReview(payload: {
  booking: EquipmentBookingRecord;
  reviewerId: string;
  reviewerName: string;
  rating: number;
  comment: string;
}): Promise<string> {
  const reviewId = `rev_${payload.booking.id}`;
  try {
    await setDoc(doc(db, 'equipmentReviews', reviewId), {
      listingId: payload.booking.listingId,
      bookingId: payload.booking.id,
      ownerId: payload.booking.ownerId,
      reviewerId: payload.reviewerId,
      reviewerName: payload.reviewerName.trim().slice(0, 80) || 'Farmer',
      rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
      comment: payload.comment.trim().slice(0, 600),
      createdAt: serverTimestamp(),
    });
    return reviewId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `equipmentReviews/${reviewId}`);
  }
}
