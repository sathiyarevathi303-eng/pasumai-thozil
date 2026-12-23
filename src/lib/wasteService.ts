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
  SavedWasteIdeaRecord,
  WasteActivityKind,
  WasteActivityRecord,
  WasteAnalysisResponse,
  WasteBusinessResponse,
  WasteBuyerCategory,
  WasteBuyerRecord,
  WasteCategory,
  WasteListingMode,
  WasteListingRecord,
  WasteMoisture,
  WasteOrderMessageRecord,
  WasteOrderRecord,
  WasteOrderStatus,
  WastePhotoRecord,
  WasteUnit,
} from '../types';
import { estimateKgFromUnit } from './wasteData';

export { compressImageToDataUrl };

export function makeWasteId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function tsToMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    const s = Number((val as { seconds: unknown }).seconds);
    return Number.isFinite(s) ? s * 1000 : 0;
  }
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const p = Date.parse(val);
    return Number.isFinite(p) ? p : 0;
  }
  return 0;
}

export function computeWasteOrderEstimate(params: {
  unitPriceINR: number;
  quantity: number;
  fulfillmentMode: 'pickup' | 'delivery';
  deliveryChargeINR: number;
}) {
  const safePrice = Math.max(0, Number(params.unitPriceINR) || 0);
  const safeQty = Math.max(0, Number(params.quantity) || 0);
  const subtotalINR = Number((safePrice * safeQty).toFixed(2));
  const deliveryChargeINR =
    params.fulfillmentMode === 'delivery' ? Math.max(0, Number(params.deliveryChargeINR) || 0) : 0;
  const totalEstimateINR = Number((subtotalINR + deliveryChargeINR).toFixed(2));
  return { subtotalINR, deliveryChargeINR, totalEstimateINR };
}

export function getWasteOrderStatusLabel(status: WasteOrderStatus, lang: Language): string {
  const map: Record<WasteOrderStatus, Record<Language, string>> = {
    pending: { ta: 'நிலுவையில்', en: 'Pending', hi: 'लंबित' },
    accepted: { ta: 'ஏற்கப்பட்டது', en: 'Accepted', hi: 'स्वीकृत' },
    rejected: { ta: 'நிராகரிக்கப்பட்டது', en: 'Rejected', hi: 'अस्वीकृत' },
    completed: { ta: 'முடிவடைந்தது', en: 'Completed', hi: 'पूर्ण' },
    cancelled: { ta: 'ரத்து செய்யப்பட்டது', en: 'Cancelled', hi: 'रद्द' },
  };
  return map[status]?.[lang] || status;
}

// ---- Listings CRUD ----

export async function listActiveWasteListings(maxItems = 80): Promise<WasteListingRecord[]> {
  try {
    const q = query(collection(db, 'wasteListings'), where('isActive', '==', true), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<WasteListingRecord, 'id'>) }))
      .sort((a, b) => tsToMs(b.createdAt) - tsToMs(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'wasteListings');
  }
}

export async function listMyWasteListings(ownerId: string, maxItems = 60): Promise<WasteListingRecord[]> {
  try {
    const q = query(collection(db, 'wasteListings'), where('ownerId', '==', ownerId), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<WasteListingRecord, 'id'>) }))
      .sort((a, b) => tsToMs(b.updatedAt || b.createdAt) - tsToMs(a.updatedAt || a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'wasteListings');
  }
}

export async function listWastePhotos(listingId: string): Promise<WastePhotoRecord[]> {
  try {
    const q = query(
      collection(db, 'wasteListings', listingId, 'photos'),
      where('listingId', '==', listingId),
      limit(4)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WastePhotoRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `wasteListings/${listingId}/photos`);
  }
}

export interface SaveWasteListingInput {
  id?: string;
  ownerId: string;
  ownerName: string;
  sellerEmailVerified: boolean;
  listingMode: WasteListingMode;
  title: string;
  wasteType: string;
  category: WasteCategory;
  description: string;
  availableQty: number;
  unit: WasteUnit;
  pricePerUnitINR: number;
  moistureCondition: WasteMoisture;
  storageMethod?: string;
  collectionDate?: string;
  pickupAvailable: boolean;
  deliveryAvailable: boolean;
  deliveryChargeINR: number;
  generalLocation: string;
  village?: string;
  city?: string;
  district: string;
  state: string;
  pinCode?: string;
  groupCollection: boolean;
  isActive: boolean;
  newPhotos?: string[];
  existingThumbnailUrl?: string;
  existingPhotoCount?: number;
}

export async function saveWasteListing(input: SaveWasteListingInput): Promise<string> {
  const isNew = !input.id;
  const listingId = input.id || makeWasteId('wst');
  const price = input.listingMode === 'share' ? 0 : Math.max(0, Number(input.pricePerUnitINR) || 0);
  const newPhotos = (input.newPhotos || []).slice(0, 4);
  const photoCount = Math.min(4, (input.existingPhotoCount || 0) + newPhotos.length);
  const thumb = newPhotos[0]
    ? newPhotos[0].length <= 35000
      ? newPhotos[0]
      : undefined
    : input.existingThumbnailUrl;

  const payload: Record<string, unknown> = {
    ownerName: input.ownerName.trim().slice(0, 80) || 'Farmer',
    listingMode: input.listingMode,
    title: input.title.trim().slice(0, 120),
    wasteType: input.wasteType.trim().slice(0, 80),
    category: input.category,
    description: input.description.trim().slice(0, 1500),
    availableQty: Math.max(0, Math.min(10000000, Number(input.availableQty) || 0)),
    unit: input.unit,
    pricePerUnitINR: Math.min(10000000, price),
    moistureCondition: input.moistureCondition,
    pickupAvailable: input.pickupAvailable || !input.deliveryAvailable,
    deliveryAvailable: input.deliveryAvailable,
    deliveryChargeINR: input.deliveryAvailable
      ? Math.max(0, Math.min(500000, Number(input.deliveryChargeINR) || 0))
      : 0,
    generalLocation: input.generalLocation.trim().slice(0, 120),
    district: input.district.trim().slice(0, 80),
    state: input.state.trim().slice(0, 80) || 'Tamil Nadu',
    groupCollection: input.groupCollection,
    isActive: input.isActive,
    photoCount,
    updatedAt: serverTimestamp(),
  };

  if (input.storageMethod?.trim()) payload.storageMethod = input.storageMethod.trim().slice(0, 120);
  if (input.collectionDate && /^\d{4}-\d{2}-\d{2}$/.test(input.collectionDate)) {
    payload.collectionDate = input.collectionDate;
  }
  if (input.village?.trim()) payload.village = input.village.trim().slice(0, 80);
  if (input.city?.trim()) payload.city = input.city.trim().slice(0, 80);
  if (input.pinCode?.trim()) payload.pinCode = input.pinCode.trim().slice(0, 10);
  if (thumb && thumb.length <= 35000) payload.thumbnailUrl = thumb;

  try {
    if (isNew) {
      await setDoc(doc(db, 'wasteListings', listingId), {
        ...payload,
        ownerId: input.ownerId,
        sellerEmailVerified: input.sellerEmailVerified,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'wasteListings', listingId), payload);
    }

    for (let i = 0; i < newPhotos.length; i += 1) {
      const dataUrl = newPhotos[i];
      if (!dataUrl || dataUrl.length > 75000) continue;
      const photoId = makeWasteId('wph');
      await setDoc(doc(db, 'wasteListings', listingId, 'photos', photoId), {
        listingId,
        ownerId: input.ownerId,
        dataUrl,
        caption: `Photo ${i + 1}`,
        createdAt: serverTimestamp(),
      });
    }

    return listingId;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `wasteListings/${listingId}`);
  }
}

export async function toggleWasteListingActive(listingId: string, isActive: boolean) {
  try {
    await updateDoc(doc(db, 'wasteListings', listingId), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `wasteListings/${listingId}`);
  }
}

export async function deleteWasteListing(listingId: string) {
  try {
    await deleteDoc(doc(db, 'wasteListings', listingId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `wasteListings/${listingId}`);
  }
}

// ---- Orders & Atomic Stock Handling ----

export async function createWasteOrder(params: {
  listing: WasteListingRecord;
  buyerId: string;
  buyerName: string;
  buyerLocation?: string;
  quantity: number;
  fulfillmentMode: 'pickup' | 'delivery';
  buyerNote?: string;
}): Promise<string> {
  const orderId = makeWasteId('wo');
  const { subtotalINR, deliveryChargeINR, totalEstimateINR } = computeWasteOrderEstimate({
    unitPriceINR: params.listing.pricePerUnitINR,
    quantity: params.quantity,
    fulfillmentMode: params.fulfillmentMode,
    deliveryChargeINR: params.listing.deliveryChargeINR,
  });

  const payload: Record<string, unknown> = {
    listingId: params.listing.id,
    listingTitle: params.listing.title.slice(0, 120),
    wasteType: params.listing.wasteType.slice(0, 80),
    category: params.listing.category,
    listingMode: params.listing.listingMode,
    sellerId: params.listing.ownerId,
    sellerName: params.listing.ownerName.slice(0, 80),
    sellerLocation: `${params.listing.generalLocation}, ${params.listing.district}`.slice(0, 120),
    buyerId: params.buyerId,
    buyerName: params.buyerName.trim().slice(0, 80) || 'Farmer',
    unit: params.listing.unit,
    unitPriceINR: params.listing.pricePerUnitINR,
    quantity: params.quantity,
    fulfillmentMode: params.fulfillmentMode,
    subtotalINR,
    deliveryChargeINR,
    totalEstimateINR,
    status: 'pending',
    stockDeducted: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (params.buyerLocation?.trim()) payload.buyerLocation = params.buyerLocation.trim().slice(0, 120);
  if (params.buyerNote?.trim()) payload.buyerNote = params.buyerNote.trim().slice(0, 500);

  try {
    await setDoc(doc(db, 'wasteOrders', orderId), payload);
    return orderId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `wasteOrders/${orderId}`);
  }
}

export async function listWasteOrdersByRole(
  role: 'buyer' | 'seller',
  uid: string,
  maxItems = 60
): Promise<WasteOrderRecord[]> {
  const field = role === 'buyer' ? 'buyerId' : 'sellerId';
  try {
    const q = query(collection(db, 'wasteOrders'), where(field, '==', uid), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<WasteOrderRecord, 'id'>) }))
      .sort((a, b) => tsToMs(b.updatedAt || b.createdAt) - tsToMs(a.updatedAt || a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'wasteOrders');
  }
}

export async function updateWasteOrderStatusAtomic(params: {
  order: WasteOrderRecord;
  nextStatus: WasteOrderStatus;
  sellerNote?: string;
}) {
  const orderRef = doc(db, 'wasteOrders', params.order.id);
  const listingRef = doc(db, 'wasteListings', params.order.listingId);

  try {
    await runTransaction(db, async (tx) => {
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists()) throw new Error('Order not found.');
      const curOrder = orderSnap.data() as WasteOrderRecord;

      const updateData: Record<string, unknown> = {
        status: params.nextStatus,
        updatedAt: serverTimestamp(),
      };
      if (params.sellerNote?.trim()) {
        updateData.sellerNote = params.sellerNote.trim().slice(0, 400);
      }

      if (curOrder.status === 'pending' && params.nextStatus === 'accepted' && !curOrder.stockDeducted) {
        const listSnap = await tx.get(listingRef);
        if (!listSnap.exists()) throw new Error('Listing no longer exists.');
        const curQty = Number(listSnap.data().availableQty) || 0;
        if (curQty < curOrder.quantity) {
          throw new Error('Insufficient stock remaining for this request.');
        }
        tx.update(listingRef, {
          availableQty: Number((curQty - curOrder.quantity).toFixed(3)),
          updatedAt: serverTimestamp(),
        });
        updateData.stockDeducted = true;
      } else if (
        curOrder.status === 'accepted' &&
        params.nextStatus === 'cancelled' &&
        curOrder.stockDeducted
      ) {
        const listSnap = await tx.get(listingRef);
        if (listSnap.exists()) {
          const curQty = Number(listSnap.data().availableQty) || 0;
          tx.update(listingRef, {
            availableQty: Number((curQty + curOrder.quantity).toFixed(3)),
            updatedAt: serverTimestamp(),
          });
        }
      }

      tx.update(orderRef, updateData);
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `wasteOrders/${params.order.id}`);
  }
}

export async function listWasteOrderMessages(orderId: string): Promise<WasteOrderMessageRecord[]> {
  try {
    const q = query(
      collection(db, 'wasteOrders', orderId, 'messages'),
      where('orderId', '==', orderId),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<WasteOrderMessageRecord, 'id'>) }))
      .sort((a, b) => tsToMs(a.createdAt) - tsToMs(b.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `wasteOrders/${orderId}/messages`);
  }
}

export async function sendWasteOrderMessage(params: {
  orderId: string;
  senderId: string;
  senderName: string;
  text: string;
}) {
  const msgId = makeWasteId('wm');
  try {
    await setDoc(doc(db, 'wasteOrders', params.orderId, 'messages', msgId), {
      orderId: params.orderId,
      senderId: params.senderId,
      senderName: params.senderName.trim().slice(0, 80) || 'Farmer',
      text: params.text.trim().slice(0, 600),
      createdAt: serverTimestamp(),
    });
    return msgId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `wasteOrders/${params.orderId}/messages/${msgId}`);
  }
}

// ---- Activities / Sustainability Tracker ----

export async function listMyWasteActivities(ownerId: string, maxItems = 100): Promise<WasteActivityRecord[]> {
  try {
    const q = query(collection(db, 'wasteActivities'), where('ownerId', '==', ownerId), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<WasteActivityRecord, 'id'>) }))
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || tsToMs(b.createdAt) - tsToMs(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'wasteActivities');
  }
}

export async function addWasteActivity(params: {
  ownerId: string;
  wasteType: string;
  category: WasteCategory;
  activityKind: WasteActivityKind;
  quantity: number;
  unit: WasteUnit;
  moistureCondition?: WasteMoisture;
  storageMethod?: string;
  location?: string;
  estimatedSavingsINR?: number;
  estimatedIncomeINR?: number;
  date: string;
  notes?: string;
}): Promise<string> {
  const id = makeWasteId('wa');
  const quantityKgEstimate = estimateKgFromUnit(params.quantity, params.unit);
  const payload: Record<string, unknown> = {
    ownerId: params.ownerId,
    wasteType: params.wasteType.trim().slice(0, 80),
    category: params.category,
    activityKind: params.activityKind,
    quantity: Math.max(0.01, Number(params.quantity) || 1),
    unit: params.unit,
    quantityKgEstimate: Math.max(0.01, quantityKgEstimate),
    estimatedSavingsINR: Math.max(0, Number(params.estimatedSavingsINR) || 0),
    estimatedIncomeINR: Math.max(0, Number(params.estimatedIncomeINR) || 0),
    date: /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : new Date().toISOString().slice(0, 10),
    createdAt: serverTimestamp(),
  };
  if (params.moistureCondition) payload.moistureCondition = params.moistureCondition;
  if (params.storageMethod?.trim()) payload.storageMethod = params.storageMethod.trim().slice(0, 120);
  if (params.location?.trim()) payload.location = params.location.trim().slice(0, 120);
  if (params.notes?.trim()) payload.notes = params.notes.trim().slice(0, 600);

  try {
    await setDoc(doc(db, 'wasteActivities', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `wasteActivities/${id}`);
  }
}

export async function deleteWasteActivity(id: string) {
  try {
    await deleteDoc(doc(db, 'wasteActivities', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `wasteActivities/${id}`);
  }
}

// ---- Local Buyers Directory ----

export async function listWasteBuyers(maxItems = 80): Promise<WasteBuyerRecord[]> {
  try {
    const q = query(collection(db, 'wasteBuyers'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<WasteBuyerRecord, 'id'>) }))
      .sort((a, b) => Number(b.isVerified) - Number(a.isVerified) || tsToMs(b.createdAt) - tsToMs(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'wasteBuyers');
  }
}

export async function submitWasteBuyer(params: {
  submittedBy: string;
  businessName: string;
  buyerCategory: WasteBuyerCategory;
  acceptedMaterials: string;
  village?: string;
  city?: string;
  district: string;
  pinCode?: string;
  contactNote?: string;
}): Promise<string> {
  const id = makeWasteId('wb');
  const payload: Record<string, unknown> = {
    submittedBy: params.submittedBy,
    businessName: params.businessName.trim().slice(0, 120),
    buyerCategory: params.buyerCategory,
    acceptedMaterials: params.acceptedMaterials.trim().slice(0, 240),
    district: params.district.trim().slice(0, 80),
    isVerified: false, // Always false on user submission — verified only by admin
    createdAt: serverTimestamp(),
  };
  if (params.village?.trim()) payload.village = params.village.trim().slice(0, 80);
  if (params.city?.trim()) payload.city = params.city.trim().slice(0, 80);
  if (params.pinCode?.trim()) payload.pinCode = params.pinCode.trim().slice(0, 10);
  if (params.contactNote?.trim()) payload.contactNote = params.contactNote.trim().slice(0, 240);

  try {
    await setDoc(doc(db, 'wasteBuyers', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `wasteBuyers/${id}`);
  }
}

export async function deleteWasteBuyer(id: string) {
  try {
    await deleteDoc(doc(db, 'wasteBuyers', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `wasteBuyers/${id}`);
  }
}

// ---- Saved Business Opportunities ----

export async function listSavedWasteIdeas(ownerId: string): Promise<SavedWasteIdeaRecord[]> {
  try {
    const q = query(collection(db, 'savedWasteIdeas'), where('ownerId', '==', ownerId), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedWasteIdeaRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'savedWasteIdeas');
  }
}

export async function toggleSavedWasteIdea(
  ownerId: string,
  ideaKey: string,
  ideaTitle: string,
  currentlySaved: boolean
) {
  const safeKey = ideaKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
  const saveId = `${ownerId}_${safeKey}`;
  try {
    if (currentlySaved) {
      await deleteDoc(doc(db, 'savedWasteIdeas', saveId));
      return false;
    }
    await setDoc(doc(db, 'savedWasteIdeas', saveId), {
      ownerId,
      ideaKey: safeKey,
      ideaTitle: ideaTitle.trim().slice(0, 140),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    handleFirestoreError(err, currentlySaved ? OperationType.DELETE : OperationType.CREATE, `savedWasteIdeas/${saveId}`);
  }
}

// ---- AI Client Endpoints ----

export async function analyzeWasteWithAI(payload: {
  imageBase64?: string;
  mimeType?: string;
  wasteTypeHint?: string;
  notes?: string;
  language: Language;
}): Promise<WasteAnalysisResponse> {
  const resp = await fetch('/api/analyze-waste', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(data.error || 'Unable to analyze waste right now.');
  return data as WasteAnalysisResponse;
}

export async function findWasteBusinessOpportunities(payload: {
  wasteType: string;
  quantity: number;
  unit: WasteUnit;
  location?: string;
  availableEquipment?: string;
  workingSpace?: string;
  budgetRange?: string;
  preferredCategory?: string;
  language: Language;
}): Promise<WasteBusinessResponse> {
  const resp = await fetch('/api/waste-business-finder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(data.error || 'Unable to generate business opportunities right now.');
  return data as WasteBusinessResponse;
}
