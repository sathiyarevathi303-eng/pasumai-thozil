export type CoreLanguage = 'ta' | 'en' | 'hi';
export type Language =
  | 'en'
  | 'ta'
  | 'hi'
  | 'te'
  | 'ml'
  | 'kn'
  | 'bn'
  | 'mr'
  | 'gu'
  | 'pa';

export type LocalizedText<T = string> = Record<CoreLanguage, T> & Partial<Record<Language, T>>;

export type NavTab = 'home' | 'doctor' | 'farms' | 'market' | 'assistant' | 'more';

export type MoreSection =
  | 'menu'
  | 'soil'
  | 'recommend'
  | 'finance'
  | 'schemes'
  | 'knowledge'
  | 'community'
  | 'diary'
  | 'news'
  | 'notifications'
  | 'reports'
  | 'equipment'
  | 'seeds'
  | 'waste'
  | 'profile'
  | 'about';

export interface WeatherAlertItem {
  level: 'high' | 'moderate' | 'info';
  code: string;
  title: string;
  advice: string;
}

export interface WeatherHourlyItem {
  time: string;
  temp: number;
  rainProb: number;
  precipitation: number;
  weatherCode: number;
  humidity: number;
}

export interface WeatherDailyItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  rainSum: number;
  rainProbMax: number;
  windSpeedMax?: number;
}

export interface WeatherResponse {
  source: string;
  fetchedAt: string;
  location: {
    lat: number;
    lon: number;
    placeName: string;
    timezone: string;
  };
  current: {
    temperature: number;
    apparentTemperature: number;
    humidity: number;
    precipitation: number;
    rain: number;
    weatherCode: number;
    windSpeed: number;
    windDirection: number;
    isDay: number;
  };
  today: {
    tempMax: number;
    tempMin: number;
    rainSum: number;
    rainProbMax: number;
    windSpeedMax: number;
    weatherCode: number;
  };
  hourly: WeatherHourlyItem[];
  daily: WeatherDailyItem[];
  alerts?: WeatherAlertItem[];
  isManualSelection?: boolean;
}

export interface MedicineRecommendation {
  name: string;
  brandExample: string;
  category: 'organic' | 'fungicide' | 'bactericide' | 'insecticide' | 'nutrient' | string;
  indicativePriceINR: number;
  packSize: string;
  recommendedDosage: string;
  applicationMethod: string;
  daysToUse: string;
  treatmentDuration: string;
  safetyPrecautions: string;
}

export interface PlantDiagnosis {
  isPlantImage: boolean;
  plantName: string;
  diseaseName: string;
  isHealthy: boolean;
  isUncertain: boolean;
  confidencePercent: number;
  severity: 'none' | 'low' | 'moderate' | 'high' | 'unknown' | string;
  description: string;
  symptoms: string[];
  expertAdvice: string;
  medicines: MedicineRecommendation[];
  alternativeTreatments: string[];
  modelUsed?: string;
  analyzedAt?: string;
  disclaimer?: string;
}

export interface PestDiagnosis {
  isUncertain: boolean;
  pestName: string;
  affectedCrop: string;
  severity: 'none' | 'low' | 'moderate' | 'high' | 'unknown' | string;
  confidencePercent: number;
  damageSymptoms: string[];
  ipmStrategies: string[];
  biologicalControls: string[];
  preventionTips: string[];
  safetyGuidance: string;
  description: string;
  modelUsed?: string;
  analyzedAt?: string;
  disclaimer?: string;
}

export interface SavedDiagnosisRecord {
  id: string;
  ownerId: string;
  kind: 'disease' | 'pest';
  plantName: string;
  conditionName: string;
  isHealthy: boolean;
  isUncertain: boolean;
  confidencePercent: number;
  severity: string;
  description: string;
  expertAdvice?: string;
  symptoms?: string[];
  alternatives?: string[];
  analyzedAt?: string;
  createdAt?: unknown;
}

export type CropKey =
  | 'paddy'
  | 'tomato'
  | 'chilli'
  | 'brinjal'
  | 'groundnut'
  | 'cotton'
  | 'onion'
  | 'turmeric'
  | 'banana'
  | 'sugarcane'
  | 'custom';

export interface CropRecord {
  id: string;
  farmId?: string;
  cropKey: CropKey;
  name: string;
  variety: string;
  sowingDate: string; // YYYY-MM-DD
  fieldLocation: string;
  fieldSize: string;
  fieldUnit: 'acre' | 'cent' | 'hectare';
  notes: string;
  status?: 'active' | 'harvested' | 'archived';
  harvestYieldKg?: number;
  imageUrl?: string;
  isDemoSample?: boolean;
  createdAt: string;
}

export interface FarmRecord {
  id: string;
  ownerId: string;
  name: string;
  village?: string;
  district?: string;
  areaAcres: number;
  soilType?: string;
  irrigationType?: string;
  notes?: string;
}

export interface FieldPlotRecord {
  id: string;
  ownerId: string;
  farmId: string;
  name: string;
  areaAcres: number;
  soilType?: string;
  currentCrop?: string;
  locationNote?: string;
}

export interface FarmActivityRecord {
  id: string;
  ownerId: string;
  cropId?: string;
  farmId?: string;
  activityType: 'irrigation' | 'fertilizer' | 'spray' | 'weeding' | 'harvest' | 'soil' | 'observation' | 'other';
  title: string;
  amount?: string;
  unit?: string;
  date: string;
  notes?: string;
}

export interface SoilReportRecord {
  id: string;
  ownerId: string;
  fieldName: string;
  soilType: string;
  ph?: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  ec?: number;
  organicCarbon?: number;
  healthRating?: string;
  summary: string;
  recommendations?: string[];
  sourceType: 'manual_lab' | 'uploaded_report';
}

export interface FinanceEntryRecord {
  id: string;
  ownerId: string;
  entryType: 'expense' | 'income';
  category: string;
  amountINR: number;
  cropName?: string;
  areaAcres?: number;
  date: string;
  notes?: string;
}

export interface DiaryEntryRecord {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  location?: string;
  weatherNote?: string;
  weatherCondition?: string;
  weatherTempC?: number;
  weatherHumidityPct?: number;
  weatherRainMm?: number;
  weatherWindKmh?: number;
  weatherSource?: 'live' | 'historical' | 'manual';
  content: string;
  date: string;
}

export interface NotificationRecord {
  id: string;
  ownerId: string;
  title: string;
  body: string;
  category: 'weather' | 'crop' | 'disease' | 'irrigation' | 'market' | 'scheme' | 'system';
  read: boolean;
}

export interface CommunityPostRecord {
  id: string;
  authorId: string;
  authorName: string;
  district?: string;
  cropTag: string;
  title: string;
  content: string;
  likesCount: number;
  reportsCount: number;
  hiddenByAdmin: boolean;
}

export interface ConsultationRecord {
  id: string;
  ownerId: string;
  cropName: string;
  topic: string;
  question: string;
  status: 'open' | 'answered' | 'closed';
  response?: string;
  rating?: number;
}

export interface MarketPriceRecord {
  commodity: string;
  variety?: string;
  grade?: string;
  market: string;
  district?: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  arrivalDate: string;
  trend: 'up' | 'down' | 'stable' | string;
  history?: Array<{ date: string; minPrice: number; maxPrice: number; modalPrice: number }>;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  email?: string;
  phone?: string;
  village?: string;
  district?: string;
  state?: string;
  preferredLanguage: Language;
  landOwnership?: 'owned' | 'leased' | 'shared' | 'other';
  totalAreaAcres?: number;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export type EquipmentCategory =
  | 'tractor'
  | 'rotavator'
  | 'cultivator_plough'
  | 'harvester'
  | 'seeder'
  | 'sprayer'
  | 'water_pump'
  | 'drip_irrigation'
  | 'drone'
  | 'trailer'
  | 'thresher'
  | 'other';

export type EquipmentCondition = 'excellent' | 'good' | 'fair';
export type RentalRateUnit = 'hourly' | 'daily' | 'weekly';
export type BookingStatus = 'pending' | 'accepted' | 'rejected' | 'active' | 'completed' | 'cancelled';

export interface EquipmentListingRecord {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerVerified: boolean;
  name: string;
  category: EquipmentCategory;
  brand?: string;
  model?: string;
  manufacturingYear?: number;
  condition: EquipmentCondition;
  description: string;
  hourlyRateINR?: number;
  dailyRateINR?: number;
  weeklyRateINR?: number;
  depositINR?: number;
  deliveryAvailable: boolean;
  deliveryChargeINR?: number;
  generalLocation: string;
  district: string;
  state: string;
  serviceArea?: string;
  isActive: boolean;
  availabilityNote?: string;
  thumbnailUrl?: string;
  photoCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EquipmentPhotoRecord {
  id: string;
  listingId: string;
  ownerId: string;
  dataUrl: string;
  caption?: string;
}

export interface EquipmentBlockRecord {
  id: string;
  listingId: string;
  ownerId: string;
  bookingId: string;
  startDate: string;
  endDate: string;
  status: 'confirmed' | 'completed' | 'cancelled';
}

export interface EquipmentBookingRecord {
  id: string;
  listingId: string;
  listingName: string;
  listingCategory?: string;
  ownerId: string;
  ownerName: string;
  renterId: string;
  renterName: string;
  renterLocation?: string;
  rateUnit: RentalRateUnit;
  unitRateINR: number;
  duration: number;
  startDate: string;
  endDate: string;
  needsDelivery: boolean;
  rentalAmountINR: number;
  deliveryChargeINR: number;
  refundableDepositINR: number;
  estimatedTotalINR: number;
  purposeNote?: string;
  ownerNote?: string;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingMessageRecord {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt?: unknown;
}

export interface EquipmentReviewRecord {
  id: string;
  listingId: string;
  bookingId: string;
  ownerId: string;
  reviewerId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
}

export type SeedCategory =
  | 'paddy'
  | 'wheat'
  | 'maize'
  | 'millet'
  | 'groundnut'
  | 'cotton'
  | 'vegetable'
  | 'fruit'
  | 'pulses'
  | 'oilseed'
  | 'organic'
  | 'other';

export type SeedType = 'open_pollinated' | 'hybrid' | 'heirloom' | 'certified' | 'farm_saved' | 'other';
export type SeedUnit = 'kg' | 'g' | 'packet';
export type SeedFulfillmentMode = 'delivery' | 'pickup';
export type SeedPaymentMethod = 'arrange_with_seller' | 'cash_on_pickup' | 'cash_on_delivery';
export type SeedPaymentStatus = 'arrangement_pending' | 'paid_verified_by_provider';
export type SeedOrderStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'processing'
  | 'ready_for_pickup'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export type SeedReportReason =
  | 'misleading_info'
  | 'expired_seed'
  | 'fake_certification'
  | 'incorrect_price'
  | 'spam_other';

export interface SeedListingRecord {
  id: string;
  ownerId: string;
  ownerName: string;
  sellerEmailVerified: boolean;
  sellerVerified: boolean;
  name: string;
  cropName: string;
  category: SeedCategory;
  variety: string;
  seedType: SeedType;
  isOrganic: boolean;
  description: string;
  availableQty: number;
  minOrderQty: number;
  unit: SeedUnit;
  pricePerUnitINR: number;
  packagingDetails?: string;
  harvestDate?: string;
  germinationPct?: number;
  germinationTestDate?: string;
  storageInfo?: string;
  expiryDate?: string;
  seedTreatment?: string;
  certificationClaimed: boolean;
  certificationNumber?: string;
  issuingAuthority?: string;
  lotNumber?: string;
  certificationVerified: boolean;
  deliveryAvailable: boolean;
  deliveryChargeINR: number;
  pickupAvailable: boolean;
  generalLocation: string;
  village?: string;
  city?: string;
  district: string;
  state: string;
  pinCode?: string;
  isActive: boolean;
  thumbnailUrl?: string;
  photoCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SeedPhotoRecord {
  id: string;
  listingId: string;
  ownerId: string;
  dataUrl: string;
  caption?: string;
}

export interface SeedOrderRecord {
  id: string;
  listingId: string;
  listingName: string;
  cropName: string;
  variety: string;
  category?: string;
  sellerId: string;
  sellerName: string;
  sellerLocation?: string;
  buyerId: string;
  buyerName: string;
  buyerLocation?: string;
  unit: SeedUnit;
  unitPriceINR: number;
  quantity: number;
  fulfillmentMode: SeedFulfillmentMode;
  seedSubtotalINR: number;
  deliveryChargeINR: number;
  totalEstimateINR: number;
  paymentMethod: SeedPaymentMethod;
  paymentStatus: SeedPaymentStatus;
  buyerNote?: string;
  sellerNote?: string;
  status: SeedOrderStatus;
  stockDeducted: boolean;
  cancellationRequested: boolean;
  receiptConfirmedByBuyer: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SeedOrderMessageRecord {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt?: unknown;
}

export interface SavedSeedRecord {
  id: string;
  ownerId: string;
  listingId: string;
  createdAt?: unknown;
}

export interface SeedReportRecord {
  id: string;
  listingId: string;
  listingName: string;
  reporterId: string;
  reason: SeedReportReason;
  details: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt?: unknown;
}

export interface SeedPriceLogRecord {
  id: string;
  listingId: string;
  ownerId: string;
  category: SeedCategory;
  cropName: string;
  variety: string;
  district: string;
  unit: SeedUnit;
  pricePerUnitINR: number;
  recordedDate: string;
  createdAt?: unknown;
}

export interface SeedRecommendationItem {
  cropName: string;
  variety: string;
  matchCategory: SeedCategory;
  suitableSeason: string;
  soilCompatibility: string;
  waterRequirement: string;
  climateConsiderations: string;
  durationNote: string;
  cautionNote: string;
}

export interface SeedRecommendationResponse {
  recommendations: SeedRecommendationItem[];
  generalAdvice: string;
  modelUsed?: string;
  generatedAt?: string;
  disclaimer?: string;
}

export type WasteCategory =
  | 'crop_residue'
  | 'coconut_waste'
  | 'animal_manure'
  | 'organic_material'
  | 'biomass'
  | 'reusable_material'
  | 'other';

export type WasteUnit = 'kg' | 'tonne' | 'bag';
export type WasteMoisture = 'dry' | 'semi_moist' | 'wet' | 'unknown';
export type WasteListingMode = 'sale' | 'share';
export type WasteOrderStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
export type WasteActivityKind =
  | 'recorded'
  | 'composted'
  | 'reused'
  | 'recycled'
  | 'sold'
  | 'biomass_supplied'
  | 'biogas_fed';

export type WasteBuyerCategory =
  | 'compost_maker'
  | 'organic_fertilizer'
  | 'mushroom_grower'
  | 'animal_feed'
  | 'coir_maker'
  | 'biomass_processor'
  | 'recycler'
  | 'agri_input';

export interface WasteListingRecord {
  id: string;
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
  thumbnailUrl?: string;
  photoCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WastePhotoRecord {
  id: string;
  listingId: string;
  ownerId: string;
  dataUrl: string;
  caption?: string;
}

export interface WasteOrderRecord {
  id: string;
  listingId: string;
  listingTitle: string;
  wasteType: string;
  category?: string;
  listingMode: WasteListingMode;
  sellerId: string;
  sellerName: string;
  sellerLocation?: string;
  buyerId: string;
  buyerName: string;
  buyerLocation?: string;
  unit: WasteUnit;
  unitPriceINR: number;
  quantity: number;
  fulfillmentMode: 'pickup' | 'delivery';
  subtotalINR: number;
  deliveryChargeINR: number;
  totalEstimateINR: number;
  buyerNote?: string;
  sellerNote?: string;
  status: WasteOrderStatus;
  stockDeducted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WasteOrderMessageRecord {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt?: unknown;
}

export interface WasteActivityRecord {
  id: string;
  ownerId: string;
  wasteType: string;
  category: WasteCategory;
  activityKind: WasteActivityKind;
  quantity: number;
  unit: WasteUnit;
  quantityKgEstimate: number;
  moistureCondition?: WasteMoisture;
  storageMethod?: string;
  location?: string;
  estimatedSavingsINR: number;
  estimatedIncomeINR: number;
  date: string;
  notes?: string;
  createdAt?: unknown;
}

export interface WasteBuyerRecord {
  id: string;
  submittedBy: string;
  businessName: string;
  buyerCategory: WasteBuyerCategory;
  acceptedMaterials: string;
  village?: string;
  city?: string;
  district: string;
  pinCode?: string;
  contactNote?: string;
  isVerified: boolean;
  createdAt?: unknown;
}

export interface SavedWasteIdeaRecord {
  id: string;
  ownerId: string;
  ideaKey: string;
  ideaTitle: string;
  createdAt?: unknown;
}

export interface WasteUtilizationIdea {
  title: string;
  productType: string;
  processingMethod: string;
  equipmentNeeded: string;
  potentialMarketUse: string;
  safetyNote: string;
}

export interface WasteAnalysisResponse {
  isUncertain: boolean;
  confidencePercent: number;
  possibleWasteType: string;
  suggestedCategory: WasteCategory;
  materialDescription: string;
  storageConsiderations: string;
  marketValueNote: string;
  uncertaintyNote: string;
  utilizationIdeas: WasteUtilizationIdea[];
  modelUsed?: string;
  analyzedAt?: string;
  disclaimer?: string;
}

export interface WasteBusinessOpportunity {
  productIdea: string;
  difficultyLevel: 'low' | 'medium' | 'high';
  rawMaterials: string;
  equipmentNeeded: string;
  customerCategories: string;
  costBreakdownNote: string;
  priceNote: string;
  operatingChallenges: string;
  nextSteps: string[];
  safetyNote: string;
}

export interface WasteBusinessResponse {
  opportunities: WasteBusinessOpportunity[];
  generalAdvice: string;
  modelUsed?: string;
  generatedAt?: string;
  disclaimer?: string;
}

