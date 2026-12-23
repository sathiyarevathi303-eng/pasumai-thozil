import {
  Language,
  WasteActivityKind,
  WasteBuyerCategory,
  WasteCategory,
  WasteMoisture,
  WasteUnit,
} from '../types';

export const WASTE_CATEGORIES: Array<{
  id: WasteCategory;
  label: Record<Language, string>;
}> = [
  { id: 'crop_residue', label: { ta: 'பயிர் எச்சங்கள்', en: 'Crop Residues', hi: 'फसल अवशेष' } },
  { id: 'coconut_waste', label: { ta: 'தேங்காய் கழிவுகள்', en: 'Coconut Waste', hi: 'नारियल अपशिष्ट' } },
  { id: 'animal_manure', label: { ta: 'கால்நடை எரு', en: 'Animal Manure', hi: 'पशु गोबर / खाद' } },
  { id: 'organic_material', label: { ta: 'இயற்கை / கரிமப் பொருட்கள்', en: 'Organic Materials', hi: 'जैविक सामग्री' } },
  { id: 'biomass', label: { ta: 'உயிரி எரிபொருள் (Biomass)', en: 'Biomass Materials', hi: 'बायोमास सामग्री' } },
  { id: 'reusable_material', label: { ta: 'மீண்டும் பயன்படுத்தக்கூடியவை', en: 'Reusable Farm Materials', hi: 'पुन: उपयोगी सामग्री' } },
  { id: 'other', label: { ta: 'பிற பண்ணைக் கழிவுகள்', en: 'Other Farm Waste', hi: 'अन्य कृषि अपशिष्ट' } },
];

export const WASTE_MATERIAL_OPTIONS: Array<{
  key: string;
  group: 'crop' | 'livestock' | 'other';
  category: WasteCategory;
  label: Record<Language, string>;
}> = [
  // Crop residues
  { key: 'paddy_straw', group: 'crop', category: 'crop_residue', label: { ta: 'நெல் வைக்கோல்', en: 'Paddy straw', hi: 'धान का पुआल' } },
  { key: 'wheat_straw', group: 'crop', category: 'crop_residue', label: { ta: 'கோதுமை வைக்கோல்', en: 'Wheat straw', hi: 'गेहूं का भूसा' } },
  { key: 'maize_stalks', group: 'crop', category: 'crop_residue', label: { ta: 'மக்காச்சோள தண்டுகள்', en: 'Maize stalks', hi: 'मक्का के डंठल' } },
  { key: 'sugarcane_leaves', group: 'crop', category: 'crop_residue', label: { ta: 'கரும்பு தோகை', en: 'Sugarcane leaves', hi: 'गन्ने की पत्तियां' } },
  { key: 'sugarcane_bagasse', group: 'crop', category: 'biomass', label: { ta: 'கரும்பு சக்கை (Bagasse)', en: 'Sugarcane bagasse', hi: 'गन्ने की खोई' } },
  { key: 'groundnut_shells', group: 'crop', category: 'biomass', label: { ta: 'நிலக்கடலை ஓடு', en: 'Groundnut shells', hi: 'मूंगफली के छिलके' } },
  { key: 'coconut_husks', group: 'crop', category: 'coconut_waste', label: { ta: 'தேங்காய் மட்டை / நார்', en: 'Coconut husks', hi: 'नारियल की भूसी' } },
  { key: 'banana_stems', group: 'crop', category: 'organic_material', label: { ta: 'வாழைத் தண்டு & இலைகள்', en: 'Banana stems and leaves', hi: 'केले का तना व पत्तियां' } },
  { key: 'cotton_stalks', group: 'crop', category: 'biomass', label: { ta: 'பருத்தி தண்டுகள்', en: 'Cotton stalks', hi: 'कपास के डंठल' } },
  { key: 'vegetable_residues', group: 'crop', category: 'organic_material', label: { ta: 'காய்கறி பயிர் எச்சங்கள்', en: 'Vegetable crop residues', hi: 'सब्जी फसल अवशेष' } },
  { key: 'fruit_peels', group: 'crop', category: 'organic_material', label: { ta: 'பழத் தோல்கள்', en: 'Fruit peels', hi: 'फलों के छिलके' } },
  // Livestock waste
  { key: 'cow_dung', group: 'livestock', category: 'animal_manure', label: { ta: 'மாட்டுச் சாணம்', en: 'Cow dung', hi: 'गाय का गोबर' } },
  { key: 'goat_manure', group: 'livestock', category: 'animal_manure', label: { ta: 'ஆட்டு எரு', en: 'Goat manure', hi: 'बकरी की खाद' } },
  { key: 'poultry_litter', group: 'livestock', category: 'animal_manure', label: { ta: 'கோழி எரு', en: 'Poultry litter', hi: 'मुर्गी खाद' } },
  { key: 'other_manure', group: 'livestock', category: 'animal_manure', label: { ta: 'பிற கால்நடை எரு', en: 'Other livestock manure', hi: 'अन्य पशु खाद' } },
  // Other farm materials
  { key: 'coconut_shells', group: 'other', category: 'coconut_waste', label: { ta: 'கொட்டாங்கச்சி (தேங்காய் ஓடு)', en: 'Coconut shells', hi: 'नारियल के खोल' } },
  { key: 'fallen_leaves', group: 'other', category: 'organic_material', label: { ta: 'உதிர்ந்த இலைகள்', en: 'Fallen leaves', hi: 'सूखी गिरी पत्तियां' } },
  { key: 'dry_branches', group: 'other', category: 'biomass', label: { ta: 'உலர் கிளைகள்', en: 'Dry branches', hi: 'सूखी टहनियां' } },
  { key: 'sawdust', group: 'other', category: 'biomass', label: { ta: 'மரத்தூள் (Sawdust)', en: 'Sawdust', hi: 'लकड़ी का बुरादा' } },
  { key: 'agri_packaging', group: 'other', category: 'reusable_material', label: { ta: 'வேளாண் பொதியிடல் / சாக்குகள்', en: 'Agricultural packaging materials', hi: 'कृषि पैकेजिंग सामग्री' } },
  { key: 'reusable_materials', group: 'other', category: 'reusable_material', label: { ta: 'மீண்டும் பயன்படும் பண்ணைப் பொருட்கள்', en: 'Reusable farm materials', hi: 'पुन: उपयोगी खेत सामग्री' } },
];

export const WASTE_BUYER_CATEGORIES: Array<{
  id: WasteBuyerCategory;
  label: Record<Language, string>;
}> = [
  { id: 'compost_maker', label: { ta: 'மக்கும் உர தயாரிப்பாளர்கள்', en: 'Compost manufacturers', hi: 'कम्पोस्ट निर्माता' } },
  { id: 'organic_fertilizer', label: { ta: 'இயற்கை உர நிறுவனங்கள்', en: 'Organic fertilizer producers', hi: 'जैविक खाद उत्पादक' } },
  { id: 'mushroom_grower', label: { ta: 'காளான் வளர்ப்பாளர்கள்', en: 'Mushroom growers', hi: 'मशरूम उत्पादक' } },
  { id: 'animal_feed', label: { ta: 'கால்நடை தீவன தயாரிப்பாளர்கள்', en: 'Animal feed manufacturers', hi: 'पशु आहार निर्माता' } },
  { id: 'coir_maker', label: { ta: 'தென்னை நார் தொழிற்சாலைகள்', en: 'Coir product manufacturers', hi: 'कॉयर उत्पाद निर्माता' } },
  { id: 'biomass_processor', label: { ta: 'பயோமாஸ் ஆலைகள்', en: 'Biomass processing businesses', hi: 'बायोमास प्रसंस्करण इकाई' } },
  { id: 'recycler', label: { ta: 'மறுசுழற்சி நிறுவனங்கள்', en: 'Recycling companies', hi: 'रीसाइक्लिंग कंपनियां' } },
  { id: 'agri_input', label: { ta: 'வேளாண் உள்ளீட்டு வணிகர்கள்', en: 'Agricultural input businesses', hi: 'कृषि इनपुट व्यवसाय' } },
];

export const WASTE_ACTIVITY_LABELS: Record<WasteActivityKind, Record<Language, string>> = {
  recorded: { ta: 'பதிவு செய்யப்பட்டது', en: 'Recorded', hi: 'दर्ज' },
  composted: { ta: 'உரமாக மாற்றப்பட்டது', en: 'Composted', hi: 'कम्पोस्ट बनाया' },
  reused: { ta: 'மீண்டும் பயன்படுத்தப்பட்டது', en: 'Reused', hi: 'पुन: उपयोग' },
  recycled: { ta: 'மறுசுழற்சி செய்யப்பட்டது', en: 'Recycled', hi: 'रीसाइकिल' },
  sold: { ta: 'விற்பனை செய்யப்பட்டது', en: 'Sold', hi: 'बेचा गया' },
  biomass_supplied: { ta: 'பயோமாஸ் வழங்கல்', en: 'Biomass Supplied', hi: 'बायोमास आपूर्ति' },
  biogas_fed: { ta: 'பயோகாஸ் உள்ளீடு', en: 'Biogas Feedstock', hi: 'बायोगैस फीड' },
};

export const WASTE_UNIT_LABELS: Record<WasteUnit, Record<Language, string>> = {
  kg: { ta: 'கிலோ', en: 'kg', hi: 'किग्रा' },
  tonne: { ta: 'டன்', en: 'tonne', hi: 'टन' },
  bag: { ta: 'மூட்டை', en: 'bag', hi: 'बोरी' },
};

export const WASTE_MOISTURE_LABELS: Record<WasteMoisture, Record<Language, string>> = {
  dry: { ta: 'உலர்ந்தது', en: 'Dry', hi: 'सूखा' },
  semi_moist: { ta: 'மித ஈரம்', en: 'Semi-moist', hi: 'हल्की नमी' },
  wet: { ta: 'ஈரமானது', en: 'Wet', hi: 'गीला' },
  unknown: { ta: 'தெரியவில்லை', en: 'Unknown', hi: 'अज्ञात' },
};

export function getWasteCategoryLabel(id: WasteCategory, lang: Language): string {
  return WASTE_CATEGORIES.find((c) => c.id === id)?.label[lang] || id;
}

export function getBuyerCategoryLabel(id: WasteBuyerCategory, lang: Language): string {
  return WASTE_BUYER_CATEGORIES.find((c) => c.id === id)?.label[lang] || id;
}

/**
 * Rough conversion to kg strictly for aggregating farmer-recorded activities on the dashboard.
 * Assumes 1 tonne = 1000 kg, 1 standard agricultural bag ≈ 25 kg (estimate).
 */
export function estimateKgFromUnit(qty: number, unit: WasteUnit): number {
  const safe = Math.max(0, Number(qty) || 0);
  if (unit === 'tonne') return Number((safe * 1000).toFixed(2));
  if (unit === 'bag') return Number((safe * 25).toFixed(2));
  return Number(safe.toFixed(2));
}

export interface WasteIdeaMapping {
  key: string;
  rawMaterialKey: string;
  rawMaterial: Record<Language, string>;
  products: Record<Language, string>;
  processingCategory: Record<Language, string>;
  equipment: Record<Language, string>;
  customers: Record<Language, string>;
  costAssumptionNote: Record<Language, string>;
  safety: Record<Language, string>;
  difficulty: 'low' | 'medium' | 'high';
}

export const WASTE_TO_PRODUCT_MAP: WasteIdeaMapping[] = [
  {
    key: 'paddy_straw_ideas',
    rawMaterialKey: 'paddy_straw',
    rawMaterial: { ta: 'நெல் வைக்கோல்', en: 'Paddy straw', hi: 'धान का पुआल' },
    products: { ta: 'உரம், காளான் வளர்ப்பு ஊடகம், மூடாக்கு (Mulch)', en: 'Compost, mushroom cultivation substrate, mulch', hi: 'कम्पोस्ट, मशरूम सब्सट्रेट, मल्च' },
    processingCategory: { ta: 'உயிரியல் / வேளாண் செயலாக்கம்', en: 'Biological & on-farm mulching', hi: 'जैविक व मल्चिंग प्रसंस्करण' },
    equipment: { ta: 'சாஃப் கட்டர், பேலர், சிப்பம் கட்டும் கருவி', en: 'Chaff cutter, residue baler, soaking drum', hi: 'चारा कटर, बेलर, भिगोने का ड्रम' },
    customers: { ta: 'காளான் பண்ணைகள், கால்நடை பண்ணைகள், நர்சரிகள்', en: 'Mushroom growers, dairy farms, nurseries', hi: 'मशरूम उत्पादक, डेयरी फार्म, नर्सरी' },
    costAssumptionNote: {
      ta: 'உள்ளூர் தொழிலாளர் மற்றும் போக்குவரத்துச் செலவுக்கேற்ப மாறுபடும். காளான் ஊடகத்திற்கு சுத்தமான உலர் வைக்கோல் தேவை (உத்தரவாத வருமானம் இல்லை).',
      en: 'Costs depend on local labor and transport; clean dry straw is needed for mushroom substrate. Check buyer quotes before scaling.',
      hi: 'लागत स्थानीय श्रम व परिवहन पर निर्भर करती है; बिक्री से पहले खरीदार का भाव जांचें।',
    },
    safety: { ta: 'தூசி ஒவ்வாமை தவிர்க்க முகக்கவசம் அணியவும்; தீப்பிடிப்பதைத் தடுக்க உலர் சேமிப்பில் கவனம் தேவை.', en: 'Wear a dust mask during chopping and keep dry straw away from open flames.', hi: 'काटते समय मास्क पहनें और सूखे पुआल को आग से दूर रखें।' },
    difficulty: 'low',
  },
  {
    key: 'coconut_husk_ideas',
    rawMaterialKey: 'coconut_husks',
    rawMaterial: { ta: 'தேங்காய் மட்டை / நார்', en: 'Coconut husk', hi: 'नारियल की भूसी' },
    products: { ta: 'தென்னை நார் பொருட்கள், கோகோபீட் வளர்ப்பு ஊடகம்', en: 'Coir products, growing media (coir pith)', hi: 'कॉयर उत्पाद, कोकोपीट मीडिया' },
    processingCategory: { ta: 'நார் பிரித்தல் & கழுவுதல்', en: 'Defibering & washed media prep', hi: 'रेशा पृथक्करण व धुलाई' },
    equipment: { ta: 'மட்டை நார் பிரிக்கும் இயந்திரம், சல்லடை', en: 'Defibering unit (via coir unit), compost sieve', hi: 'डिफाइब्रिंग मशीन, छलनी' },
    customers: { ta: 'தென்னை நார் தொழிற்சாலைகள், நர்சரிகள், வீட்டுத் தோட்டங்கள்', en: 'Coir mills, nurseries, urban gardeners', hi: 'कॉयर मिल, नर्सरी, होम गार्डन' },
    costAssumptionNote: {
      ta: 'கோகோபீட் உற்பத்தியில் உப்புத்தன்மை (EC) நீக்க கழுவும் நீர் செலவு முக்கியம்; மதிப்பீடுகளை வருமானக் கணிப்பானில் திருத்திப் பார்க்கலாம்.',
      en: 'Washing low-EC coir pith requires water and drying space; selling raw husks directly avoids machine investment.',
      hi: 'कम EC वाला कोकोपीट धोने के लिए पानी व सुखाने की जगह आवश्यक है।',
    },
    safety: { ta: 'கூர்மையான நார்களிலிருந்து கைகளைக் காக்க கையுறை அணியவும்.', en: 'Use gloves when handling husks and keep rotating machinery guarded.', hi: 'भूसी संभालते समय दस्ताने पहनें।' },
    difficulty: 'medium',
  },
  {
    key: 'coconut_shell_ideas',
    rawMaterialKey: 'coconut_shells',
    rawMaterial: { ta: 'கொட்டாங்கச்சி (தேங்காய் ஓடு)', en: 'Coconut shells', hi: 'नारियल के खोल' },
    products: { ta: 'தொழில்துறை செயல்படுத்தப்பட்ட கரி (Activated Carbon), கைவினைப் பொருட்கள்', en: 'Activated carbon (industrial processing), handicrafts', hi: 'एक्टिवेटेड कार्बन (औद्योगिक), हस्तशिल्प' },
    processingCategory: { ta: 'விற்பனை / கைவினை / தொழில்துறை', en: 'Direct supply, craftwork, or industrial pyrolysis', hi: 'सीधी आपूर्ति, शिल्प व औद्योगिक' },
    equipment: { ta: 'அடிப்படை கைவினைக் கருவிகள் (தொழில்துறை கரிக்கு அங்கீகரிக்கப்பட்ட ஆலை தேவை)', en: 'Basic craft/polishing tools (industrial kilns require approved units)', hi: 'शिल्प औजार (औद्योगिक भट्ठी हेतु लाइसेंस आवश्यक)' },
    customers: { ta: 'கரி ஆலைகள், கைவினைப் பொருள் விற்பனையாளர்கள்', en: 'Activated carbon units, craft cooperatives', hi: 'कार्बन इकाइयां, हस्तशिल्प समूह' },
    costAssumptionNote: {
      ta: 'சிறிய விவசாயிகளுக்கு உலர்ந்த ஓடுகளைச் சேகரித்து ஆலைகளுக்கு விற்பனை செய்வதே குறைந்த முதலீட்டு வழி.',
      en: 'For small farms, aggregating clean dry shells for licensed processors is lower risk than setting up kilns.',
      hi: 'छोटे किसानों के लिए सूखे खोल इकट्ठा कर लाइसेंस प्राप्त इकाइयों को बेचना सुरक्षित है।',
    },
    safety: { ta: 'வீட்டுப் பகுதியில் திறந்த நிலையில் எரிப்பது மாசுபாட்டுக்கு வழிவகுக்கும்; தவிர்க்கவும்.', en: 'Avoid open-air burning or unauthorized charring due to smoke and local pollution rules.', hi: 'खुले में जलाने या बिना अनुमति चारकोल बनाने से बचें।' },
    difficulty: 'medium',
  },
  {
    key: 'sugarcane_bagasse_ideas',
    rawMaterialKey: 'sugarcane_bagasse',
    rawMaterial: { ta: 'கரும்பு சக்கை (Bagasse)', en: 'Sugarcane bagasse', hi: 'गन्ने की खोई' },
    products: { ta: 'இயற்கை உரம், காகித & தொழில்துறை உயிரி எரிபொருள்', en: 'Compost, paper and industrial biomass', hi: 'कम्पोस्ट, कागज व औद्योगिक बायोमास' },
    processingCategory: { ta: 'உலர்த்துதல், மூட்டை கட்டுதல் & உரமாக்கல்', en: 'Drying, baling & composting', hi: 'सुखाना, बेलिंग व कम्पोस्टिंग' },
    equipment: { ta: 'பேலர், உலர் சேமிப்பு கூடாரம், போக்குவரத்து', en: 'Residue baler, covered storage, trailer transport', hi: 'बेलर, ढका हुआ गोदाम, ट्रॉली' },
    customers: { ta: 'பயோமாஸ் மின் நிலையங்கள், காகித ஆலைகள், உர தயாரிப்பாளர்கள்', en: 'Biomass plants, paper mills, compost makers', hi: 'बायोमास प्लांट, कागज मिल, कम्पोस्ट निर्माता' },
    costAssumptionNote: {
      ta: 'ஈரப்பதம் குறைவாக உள்ளபோது போக்குவரத்துச் செலவு குறையும். விலை உள்ளூர் ஆலை தேவையைப் பொறுத்தது.',
      en: 'Lower moisture reduces hauling cost per tonne of usable biomass. Confirm moisture limits with buyers.',
      hi: 'कम नमी होने पर परिवहन लागत घटती है; खरीदार से नमी सीमा की पुष्टि करें।',
    },
    safety: { ta: 'நொதிப்பு மற்றும் பூஞ்சை உருவாவதைத் தடுக்க காற்றோட்டத்துடன் சேமிக்கவும்.', en: 'Ensure ventilated storage to prevent spontaneous heating and fungal dust.', hi: 'हवादार स्थान पर रखें ताकि गर्मी और फफूंद न बढ़े।' },
    difficulty: 'medium',
  },
  {
    key: 'banana_stem_ideas',
    rawMaterialKey: 'banana_stems',
    rawMaterial: { ta: 'வாழைத் தண்டு & இலைகள்', en: 'Banana stems and leaves', hi: 'केले का तना व पत्तियां' },
    products: { ta: 'வாழை நார் பொருட்கள், இயற்கை உரம்', en: 'Fibre products, compost', hi: 'केला रेशा उत्पाद, कम्पोस्ट' },
    processingCategory: { ta: 'நார் பிரித்தல் & மக்கும் உரம்', en: 'Fibre extraction & composting', hi: 'रेशा निकासी व कम्पोस्ट' },
    equipment: { ta: 'நார் பிரிக்கும் இயந்திரம், துண்டாக்கும் கருவி', en: 'Fibre extractor, shredder for composting', hi: 'फाइबर एक्सट्रैक्टर, श्रेडर' },
    customers: { ta: 'நெசவு/கைவினைக் குழுக்கள், சுய உதவிக்குழுக்கள், உரப் பயன்பாடு', en: 'Handicraft groups, SHGs, local farms', hi: 'हस्तशिल्प समूह, स्वयं सहायता समूह, स्थानीय खेत' },
    costAssumptionNote: {
      ta: 'புதிய வாழைத் தண்டுகளில் நீர்ச்சத்து அதிகம்; நார் உலர்த்தலுக்கு வெயில் மற்றும் இடம் தேவை.',
      en: 'Fresh stems hold high moisture; fibre extraction yields vary by variety and drying space.',
      hi: 'ताजे तने में नमी अधिक होती है; रेशा सुखाने के लिए धूप वाली जगह चाहिए।',
    },
    safety: { ta: 'ஈரமான இயந்திரப் பகுதிகளில் மின்சார பாதுகாப்பு அவசியம்.', en: 'Follow electrical safety guards around wet fibre extraction machines.', hi: 'गीले काम के दौरान बिजली सुरक्षा का पालन करें।' },
    difficulty: 'medium',
  },
  {
    key: 'groundnut_shell_ideas',
    rawMaterialKey: 'groundnut_shells',
    rawMaterial: { ta: 'நிலக்கடலை ஓடு', en: 'Groundnut shells', hi: 'मूंगफली के छिलके' },
    products: { ta: 'இயற்கை உரம், பயோமாஸ் எரிபொருள் பயன்பாடு', en: 'Compost, biomass applications', hi: 'कम्पोस्ट, बायोमास उपयोग' },
    processingCategory: { ta: 'பொடித்தல், உரமாக்கல், பயோமாஸ் வழங்கல்', en: 'Shredding, composting & biomass supply', hi: 'पिसाई, कम्पोस्ट व बायोमास' },
    equipment: { ta: 'பொடிக்கும் இயந்திரம் (Shredder), சல்லடை', en: 'Compost shredder, sieve, packing bags', hi: 'श्रेडर, छलनी, बोरियां' },
    customers: { ta: 'செங்கல்/பயோமாஸ் ஆலைகள், தோட்டக்கலை நர்சரிகள்', en: 'Biomass processors, nurseries, poultry farms (dry bedding where suitable)', hi: 'बायोमास इकाई, नर्सरी' },
    costAssumptionNote: {
      ta: 'ஓடுகளை உடைத்து சாணத்துடன் கலப்பதால் மக்கும் வேகம் அதிகரிக்கும்.',
      en: 'Coarse shells compost slowly unless shredded and blended with green/manure materials.',
      hi: 'मोटे छिलके धीरे सड़ते हैं; गोबर/हरी पत्तियों के साथ मिलाकर कम्पोस्ट बनाएं।',
    },
    safety: { ta: 'உலர்ந்த தூசியைத் தவிர்க்க கையுறை & முகக்கவசம் அணியவும்.', en: 'Use dust protection when loading or shredding dry shells.', hi: 'सूखे छिलके छानते समय मास्क पहनें।' },
    difficulty: 'low',
  },
  {
    key: 'cow_dung_ideas',
    rawMaterialKey: 'cow_dung',
    rawMaterial: { ta: 'மாட்டுச் சாணம்', en: 'Cow dung', hi: 'गाय का गोबर' },
    products: { ta: 'இயற்கை தொழு உரம், மண்புழு உரம், பயோகாஸ் உள்ளீடு', en: 'Organic manure, vermicompost, biogas feedstock', hi: 'जैविक खाद, वर्मीकम्पोस्ट, बायोगैस' },
    processingCategory: { ta: 'உரமாக்கல் & காற்றில்லா செரிமானம் (Biogas)', en: 'Aerobic composting & anaerobic digestion', hi: 'कम्पोस्टिंग व बायोगैस पाचन' },
    equipment: { ta: 'நிழல் கூடாரம், மண்புழு படுக்கை / பயோகாஸ் தொட்டி', en: 'Shaded vermibed, sieve, biogas digester', hi: 'छायादार वर्मीबेड, छलनी, बायोगैस संयंत्र' },
    customers: { ta: 'அருகிலுள்ள விவசாயிகள், வீட்டுத் தோட்டங்கள், நர்சரிகள்', en: 'Nearby farmers, nurseries, terrace gardeners', hi: 'स्थानीय किसान, नर्सरी, छत बागवानी' },
    costAssumptionNote: {
      ta: 'சொந்தப் பண்ணை சாணத்தைப் பயன்படுத்தினால் மூலப்பொருள் செலவு குறையும். ஊட்டச்சத்து அளவிற்கு ஆய்வகப் பரிசோதனை அவசியம்.',
      en: 'Using farm-generated dung lowers collection cost; test finished compost in a lab if claiming nutrient ratios.',
      hi: 'अपने खेत का गोबर उपयोग करने से लागत घटती है; पोषक तत्व जानने हेतु लैब टेस्ट कराएं।',
    },
    safety: { ta: 'கையாண்ட பின் கைகளைக் கழுவவும்; பயோகாஸ் வாயுக் குழாய் கசிவுகளைத் தவிர்க்கவும்.', en: 'Wash hands after handling raw manure and ensure gas lines are properly inspected for biogas units.', hi: 'गोबर संभालने के बाद हाथ धोएं और बायोगैस पाइप की जांच करें।' },
    difficulty: 'low',
  },
  {
    key: 'vegetable_waste_ideas',
    rawMaterialKey: 'vegetable_residues',
    rawMaterial: { ta: 'காய்கறி கழிவுகள்', en: 'Vegetable waste', hi: 'सब्जी अपशिष्ट' },
    products: { ta: 'கம்போஸ்ட் & மண்புழு உரம்', en: 'Compost and vermicompost', hi: 'कम्पोस्ट व वर्मीकम्पोस्ट' },
    processingCategory: { ta: 'பிரித்தல் & உரமாக்கல்', en: 'Segregation & composting', hi: 'छंटाई व कम्पोस्टिंग' },
    equipment: { ta: 'உரக் குழி / தொட்டி, சல்லடை', en: 'Compost pit/bin, moisture cover, sieve', hi: 'कम्पोस्ट गड्ढा/बिन, छलनी' },
    customers: { ta: 'நர்சரிகள், நகர்ப்புறத் தோட்டக்கலை, சொந்த வயல்', en: 'Local nurseries, home gardens, own farm', hi: 'स्थानीय नर्सरी, होम गार्डन, अपना खेत' },
    costAssumptionNote: {
      ta: 'பிளாஸ்டிக் மற்றும் பூச்சிமருந்து கலந்த கழிவுகளைப் பிரிப்பது மிக முக்கியம்.',
      en: 'Clean source segregation (removing plastics/metals) keeps finished compost safe and marketable.',
      hi: 'प्लास्टिक आदि अलग करने से तैयार खाद सुरक्षित और उपयोगी बनती है।',
    },
    safety: { ta: 'துர்நாற்றம் மற்றும் ஈக்களைத் தவிர்க்க உலர் இலைகளால் மூடி வைக்கவும்.', en: 'Cover fresh wet waste with dry carbon layers (leaves/straw) to avoid odor and flies.', hi: 'बदबू और मक्खियों से बचने के लिए सूखी पत्तियों से ढकें।' },
    difficulty: 'low',
  },
  {
    key: 'dry_leaves_ideas',
    rawMaterialKey: 'fallen_leaves',
    rawMaterial: { ta: 'உலர் இலைகள்', en: 'Dry leaves', hi: 'सूखी पत्तियां' },
    products: { ta: 'இலை மக்கும் உரம் (Leaf compost) & மூடாக்கு (Mulch)', en: 'Leaf compost and mulch', hi: 'लीफ कम्पोस्ट व मल्च' },
    processingCategory: { ta: 'இயற்கை மக்க வைத்தல்', en: 'Passive leaf-mould composting', hi: 'प्राकृतिक पत्तियों का कम्पोस्ट' },
    equipment: { ta: 'கம்பி வலைத் தொட்டி, நீர்ப் பூவாளி', en: 'Wire mesh cage/bin, shredder (optional), watering can', hi: 'जाली का बिन, श्रेडर (वैकल्पिक)' },
    customers: { ta: 'நர்சரிகள், பூங்காக்கள், மாடித் தோட்டங்கள்', en: 'Nurseries, landscapers, own orchards', hi: 'नर्सरी, बगीचे, अपने फलों के पेड़' },
    costAssumptionNote: {
      ta: 'மிகக் குறைந்த செலவில் தயாரிக்கலாம்; சாணம்/தண்ணீர் சேர்த்தால் விரைவில் மக்கும்.',
      en: 'Low-cost input ideal for on-farm moisture conservation; slow unless moistened and turned.',
      hi: 'बहुत कम लागत वाला उपाय; नमी व हवा देने से तेजी से खाद बनती है।',
    },
    safety: { ta: 'இலைகளை எரிப்பதைத் தவிர்த்து உரமாக மாற்றவும்; தீ அபாயம் தவிர்க்கவும்.', en: 'Do not burn dry leaves; compost safely away from electrical panels.', hi: 'सूखी पत्तियों को जलाएं नहीं, सुरक्षित कम्पोस्ट बनाएं।' },
    difficulty: 'low',
  },
  {
    key: 'maize_stalk_ideas',
    rawMaterialKey: 'maize_stalks',
    rawMaterial: { ta: 'மக்காச்சோள தண்டுகள்', en: 'Maize stalks', hi: 'मक्का के डंठल' },
    products: { ta: 'மூடாக்கு, உரம் & உயிரி எரிபொருள் (Biomass)', en: 'Mulch, compost and suitable biomass applications', hi: 'मल्च, कम्पोस्ट व बायोमास' },
    processingCategory: { ta: 'நறுக்குதல், உரமாக்கல் & உலர் வழங்கல்', en: 'Shredding, composting & dry supply', hi: 'कटाई, कम्पोस्ट व सूखी आपूर्ति' },
    equipment: { ta: 'சாஃப் கட்டர், ஷ்ரெட்டர், பேலர்', en: 'Chaff cutter, shredder, baler', hi: 'चारा कटर, श्रेडर, बेलर' },
    customers: { ta: 'பயோமாஸ் ஆலைகள், கம்போஸ்ட் தயாரிப்பாளர்கள்', en: 'Biomass buyers, compost producers, own soil cover', hi: 'बायोमास खरीदार, कम्पोस्ट उत्पादक' },
    costAssumptionNote: {
      ta: 'தண்டுகளைப் பொடியாக வெட்டுவதால் சேமிப்பதும், மக்குவதும் எளிதாகும்.',
      en: 'Chopping stalks reduces storage bulk and speeds soil incorporation or composting.',
      hi: 'डंठलों को काटने से भंडारण आसान होता है और वे जल्दी सड़ते हैं।',
    },
    safety: { ta: 'நோய் தாக்கிய பயிர் தண்டுகளை நேரடியாக உரமாக இடும் முன் நன்கு வெப்ப மக்குதல் அவசியம்.', en: 'Hot-compost diseased stalks carefully or keep separate from clean livestock feed.', hi: 'रोगग्रस्त डंठलों को अलग रखें और अच्छी तरह कम्पोस्ट करें।' },
    difficulty: 'low',
  },
];

export interface BusinessIdeaItem {
  key: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  materials: Record<Language, string>;
  equipment: Record<Language, string>;
  process: Record<Language, string>;
  investmentRange: Record<Language, string>;
  customers: Record<Language, string>;
  risks: Record<Language, string>;
  envBenefit: Record<Language, string>;
  safetyRegulation: Record<Language, string>;
  difficulty: 'low' | 'medium' | 'high';
}

export const BUSINESS_IDEA_LIBRARY: BusinessIdeaItem[] = [
  {
    key: 'vermicompost_biz',
    title: { ta: '1. மண்புழு உரம் உற்பத்தி', en: '1. Vermicompost production', hi: '1. वर्मीकम्पोस्ट उत्पादन' },
    description: { ta: 'சாணம் மற்றும் மக்கும் பயிர் எச்சங்களை மண்புழுக்கள் மூலம் தரமான இயற்கை உரமாக மாற்றும் சிறு தொழில்.', en: 'Convert livestock manure and crop/leaf waste into humus-rich vermicompost using earthworms.', hi: 'गोबर व फसल कचरे को केंचुओं से जैविक खाद में बदलने का लघु व्यवसाय।' },
    materials: { ta: 'சாணம், காய்கறி கழிவு, இலைகள், மண்புழுக்கள்', en: 'Pre-composted cow dung, vegetable/leaf residues, composting earthworms', hi: 'गोबर, सब्जी/पत्ती कचरा, केंचुए' },
    equipment: { ta: 'நிழல் படுக்கை/தொட்டி, சல்லடை, தார்ப்பாய், எடை இயந்திரம்', en: 'Shaded vermibeds, sieve, weighing scale, stitching/packing bags', hi: 'छायादार बेड, छलनी, वजन मशीन, पैकिंग बैग' },
    process: { ta: 'முன்-மக்குதல் → படுக்கை அமைப்பு → ஈரப்பதம் பராமரிப்பு → சலித்தல் → பொதியிடல்', en: 'Pre-digest dung (2–3 wks) → bed layering → moisture control → sieving → bagging', hi: 'प्रारंभिक सड़न → बेड परत → नमी देखभाल → छनाई → पैकिंग' },
    investmentRange: { ta: 'மாதிரி மதிப்பீடு: ₹15,000 – ₹75,000 (அளவிற்கு ஏற்ப மாறுபடும்)', en: 'Illustrative estimate: ₹15,000 – ₹75,000 (varies widely by shed size)', hi: 'अनुमानित: ₹15,000 – ₹75,000 (आकार के अनुसार)' },
    customers: { ta: 'நர்சரிகள், இயற்கை விவசாயிகள், வீட்டுத் தோட்டங்கள்', en: 'Nurseries, organic farms, home/terrace gardens', hi: 'नर्सरी, जैविक किसान, होम गार्डन' },
    risks: { ta: 'எறும்பு/எலி தொல்லை, அதிக வெப்பம், சந்தை விலை ஏற்ற இறக்கம்', en: 'Ant/rodent damage, heat stress, seasonal demand swings', hi: 'चींटी/चूहों से नुकसान, गर्मी व मौसमी मांग बदलाव' },
    envBenefit: { ta: 'கழிவு நிலப்பரப்பில் வீணாவதைக் குறைத்து மண் உயிரி வளத்தை ஆதரிக்கிறது.', en: 'Diverts biodegradable waste and supports soil organic matter.', hi: 'जैविक कचरा बचाता है और मिट्टी की उर्वरा शक्ति में सहायक है।' },
    safetyRegulation: { ta: 'உர வணிக விற்பனைக்கு உள்ளூர் வேளாண் துறை / FCO விதிகளைச் சரிபார்க்கவும்.', en: 'Check local Agriculture Department / FCO guidance before commercial fertilizer labeling.', hi: 'व्यावसायिक बिक्री से पहले स्थानीय कृषि विभाग के नियम जांचें।' },
    difficulty: 'low',
  },
  {
    key: 'organic_compost_biz',
    title: { ta: '2. இயற்கை கம்போஸ்ட் தயாரிப்பு', en: '2. Organic compost production', hi: '2. जैविक कम्पोस्ट उत्पादन' },
    description: { ta: 'பயிர் எச்சங்கள் மற்றும் சாணத்தை அறிவியல் முறையில் அடுக்கி மக்கும் உரம் தயாரித்தல்.', en: 'Aerobic windrow or pit composting of blended crop residues and manure.', hi: 'फसल अवशेष और गोबर से एरोबिक कम्पोस्ट बनाना।' },
    materials: { ta: 'வைக்கோல், இலைகள், சாணம், நீர்', en: 'Straw, dry leaves, manure, water', hi: 'पुआल, सूखी पत्तियां, गोबर, पानी' },
    equipment: { ta: 'ஷ்ரெட்டர் (வாடகை), சல்லடை, மண்வெட்டி', en: 'Compost shredder (can rent), sieve, spades', hi: 'श्रेडर (किराए पर), छलनी, फावड़ा' },
    process: { ta: 'பசுமை & உலர் அடுக்கு → காற்றோட்டமாக கிளறுதல் → வெப்ப நிலைப்பாடு → சலித்தல்', en: 'Green/brown layering → regular turning → curing → screening', hi: 'हरी/सूखी परत → पलटना → पकाना → छनाई' },
    investmentRange: { ta: 'மாதிரி மதிப்பீடு: ₹10,000 – ₹60,000', en: 'Illustrative estimate: ₹10,000 – ₹60,000', hi: 'अनुमानित: ₹10,000 – ₹60,000' },
    customers: { ta: 'தோட்டக்கலை பண்ணைகள், உள்ளூர் விவசாயிகள்', en: 'Horticulture farms, village farmers, parks', hi: 'बागवानी फार्म, स्थानीय किसान' },
    risks: { ta: 'அதிக மழை நீர் தேக்கம், மெதுவான மக்குதல்', en: 'Rainwater logging, odor if anaerobic', hi: 'जलभराव और हवा न मिलने पर बदबू' },
    envBenefit: { ta: 'பயிர் எச்சங்களை எரிப்பதைத் தவிர்க்க உதவுகிறது.', en: 'Reduces open burning of crop residues.', hi: 'पराली जलाने से बचने में मदद करता है।' },
    safetyRegulation: { ta: 'ஊட்டச்சத்து அளவை ஆய்வக சோதனை இல்லாமல் விளம்பரப்படுத்தக் கூடாது.', en: 'Avoid NPK nutrient claims without lab test reports.', hi: 'लैब रिपोर्ट के बिना NPK का दावा न करें।' },
    difficulty: 'low',
  },
  {
    key: 'coconut_coir_biz',
    title: { ta: '3. தென்னை நார் பொருட்கள்', en: '3. Coconut coir products', hi: '3. नारियल कॉयर उत्पाद' },
    description: { ta: 'தேங்காய் மட்டைகளை நார் மற்றும் கோகோபீட் பொருட்களாக மதிப்புக் கூட்டுதல்.', en: 'Supply husks or value-add into coir fibre, ropes, mats, or washed coir pith.', hi: 'नारियल की भूसी से रेशा, रस्सी व कोकोपीट बनाना।' },
    materials: { ta: 'தேங்காய் மட்டை', en: 'Coconut husks', hi: 'नारियल की भूसी' },
    equipment: { ta: 'நார் பிரிக்கும் இயந்திரம், கழுவும் தொட்டி, உலர்த்தும் தளம்', en: 'Defibering machine, washing tank, drying yard', hi: 'डिफाइब्रिंग मशीन, धुलाई टैंक, सुखाने की जगह' },
    process: { ta: 'ஊறவைத்தல் → நார் பிரித்தல் → கழுவுதல் (EC குறைப்பு) → உலர்த்துதல்', en: 'Retting/soaking → defibering → washing pith → sun drying', hi: 'भिगोना → रेशा अलग करना → धोना → सुखाना' },
    investmentRange: { ta: 'ஆலை அளவிற்கு ஏற்ப மாறுபடும் (சிறு மட்டை சேகரிப்பு: குறைந்த முதலீடு)', en: 'Raw husk aggregation: low cost; full coir unit requires higher capital — consult Coir Board', hi: 'कच्ची भूसी संग्रह कम लागत; पूर्ण यूनिट हेतु अधिक पूंजी' },
    customers: { ta: 'நார் ஆலைகள், நர்சரிகள், ஏற்றுமதி நிறுவனங்கள்', en: 'Coir mills, nurseries, polyhouses', hi: 'कॉयर मिल, नर्सरी, पॉलीहाउस' },
    risks: { ta: 'நீர் தேவை, மின்சாரச் செலவு, மழைக்காலத்தில் உலர்த்தும் சிரமம்', en: 'Water requirement, power costs, monsoon drying delays', hi: 'पानी, बिजली और बारिश में सुखाने की चुनौती' },
    envBenefit: { ta: 'தேங்காய் மட்டைக் குவியல்களை மதிப்புள்ள பொருட்களாக மாற்றுகிறது.', en: 'Utilizes abundant coastal/delta coconut by-products.', hi: 'नारियल उप-उत्पादों का सार्थक उपयोग।' },
    safetyRegulation: { ta: 'கழுவும் நீர் வெளியேற்றத்திற்கு மாசுக் கட்டுப்பாட்டு விதிகளைப் பின்பற்றவும்.', en: 'Manage wash-water runoff responsibly per local guidelines.', hi: 'धुलाई के पानी का सही प्रबंधन करें।' },
    difficulty: 'high',
  },
  {
    key: 'banana_fibre_biz',
    title: { ta: '4. வாழை நார் பொருட்கள்', en: '4. Banana fibre products', hi: '4. केला रेशा उत्पाद' },
    description: { ta: 'அறுவடைக்குப் பிந்தைய வாழைத் தண்டுகளிலிருந்து கைவினைப் பொருட்களுக்கான நார் தயாரித்தல்.', en: 'Extract natural fibre from harvested banana pseudostems for crafts and textiles.', hi: 'केले के तने से हस्तशिल्प और वस्त्र हेतु रेशा निकालना।' },
    materials: { ta: 'அறுவடை முடிந்த வாழைத் தண்டுகள்', en: 'Fresh post-harvest banana stems', hi: 'कटाई के बाद के केले के तने' },
    equipment: { ta: 'வாழை நார் பிரிக்கும் இயந்திரம்', en: 'Banana fibre extractor, drying racks', hi: 'फाइबर एक्सट्रैक्टर, सुखाने के रैक' },
    process: { ta: 'பட்டை பிரித்தல் → இயந்திர நார் பிரிப்பு → உலர்த்துதல் → கட்டு கட்டுதல்', en: 'Sheath peeling → mechanical scraping → shade/sun drying → bundling', hi: 'छिलका अलग करना → रेशा निकालना → सुखाना → बंडल' },
    investmentRange: { ta: 'நார் பிரிக்கும் இயந்திரம் மற்றும் இடவசதியைப் பொறுத்தது (சுய உதவிக் குழு மானியங்களை விசாரிக்கலாம்)', en: 'Depends on extractor scale; check state SHG/KVK/MSME schemes locally', hi: 'मशीन आकार पर निर्भर; सरकारी योजनाओं की जांच करें' },
    customers: { ta: 'கைவினைக் கூட்டுறவு சங்கங்கள், சுற்றுச்சூழல் பை தயாரிப்பாளர்கள்', en: 'Artisan cooperatives, eco-craft makers', hi: 'कारीगर सहकारी संस्थाएं, इको-क्राफ्ट निर्माता' },
    risks: { ta: 'நார் தர நிலைப்பாடு, சந்தை இணைப்பு', en: 'Consistent fibre grading and buyer linkages', hi: 'रेशे की गुणवत्ता और खरीदार जुड़ाव' },
    envBenefit: { ta: 'வாழைத் தோட்ட கழிவுகளைப் பயனுள்ள மூலப்பொருளாக மாற்றுகிறது.', en: 'Turns bulky wet stems into lightweight renewable fibre.', hi: 'भारी गीले तनों से नवीकरणीय रेशा बनाता है।' },
    safetyRegulation: { ta: 'இயந்திரப் பாதுகாப்பு கவசங்கள் & மின் பாதுகாப்பு அவசியம்.', en: 'Use belt guards and dry electrical switches.', hi: 'मशीन गार्ड और सूखे स्विच उपयोग करें।' },
    difficulty: 'medium',
  },
  {
    key: 'mushroom_biz',
    title: { ta: '5. காளான் வளர்ப்பு (பயிர் எச்சங்களுடன்)', en: '5. Mushroom cultivation using crop residues', hi: '5. फसल अवशेषों से मशरूम खेती' },
    description: { ta: 'சுத்தமான நெல் வைக்கோலைப் பயன்படுத்தி சிப்பிக் காளான் வளர்த்தல்.', en: 'Grow oyster mushrooms indoors using clean paddy straw substrate.', hi: 'साफ धान के पुआल पर ऑयस्टर मशरूम उगाना।' },
    materials: { ta: 'சுத்தமான வைக்கோல், காளான் வித்து (Spawn), பாலித்தீன் பைகள்', en: 'Clean dry paddy straw, spawn, polybags', hi: 'साफ पुआल, स्पॉन (बीज), पॉलीबैग' },
    equipment: { ta: 'வேகவைக்கும் டிரம், சுத்தமான நிழல் அறை, தெளிப்பான்', en: 'Boiling/sterilizing drum, clean humid shed, sprayer', hi: 'उबालने का ड्रम, स्वच्छ छाया कमरा, स्प्रेयर' },
    process: { ta: 'நறுக்குதல் → கிருமி நீக்கம் → வித்து இடுதல் → ஈரப்பதப் பராமரிப்பு → அறுவடை', en: 'Chopping → hot-water/steam pasteurization → spawning → dark incubation → fruiting', hi: 'कटाई → शुद्धिकरण → स्पॉनिंग → नमी देखभाल → तुड़ाई' },
    investmentRange: { ta: 'மாதிரி மதிப்பீடு: ₹10,000 – ₹50,000 (சிறிய கொட்டகைக்கு)', en: 'Illustrative estimate: ₹10,000 – ₹50,000 (small starter shed)', hi: 'अनुमानित: ₹10,000 – ₹50,000' },
    customers: { ta: 'உள்ளூர் சந்தைகள், உணவகங்கள், காய்கறி கடைகள்', en: 'Local vegetable markets, eateries, direct households', hi: 'स्थानीय बाज़ार, होटल, उपभोक्ता' },
    risks: { ta: 'பூஞ்சை தொற்று, வெப்பநிலை மாற்றம், புதிய காளானை விரைவில் விற்கும் தேவை', en: 'Contamination risk, heat sensitivity, short fresh shelf life', hi: 'फफूंद संक्रमण, तापमान व कम शेल्फ लाइफ' },
    envBenefit: { ta: 'பயன்படுத்திய வைக்கோலை மீண்டும் உரமாகப் பயன்படுத்தலாம்.', en: 'Spent mushroom substrate can later be composted.', hi: 'उपयोग के बाद बचा पुआल कम्पोस्ट बन सकता है।' },
    safetyRegulation: { ta: 'சுத்தமான நீர் & உணவுப் பாதுகாப்பு சுகாதாரத்தைப் பின்பற்றவும்; KVK பயிற்சி பரிந்துரைக்கப்படுகிறது.', en: 'Maintain food hygiene and complete KVK training before commercial sales.', hi: 'खाद्य स्वच्छता रखें और KVK से प्रशिक्षण लें।' },
    difficulty: 'medium',
  },
  {
    key: 'organic_mulch_biz',
    title: { ta: '6. இயற்கை மூடாக்கு (Mulch) தயாரிப்பு', en: '6. Organic mulch production', hi: '6. जैविक मल्च उत्पादन' },
    description: { ta: 'உலர் இலைகள், வைக்கோல் மற்றும் மரத்தூளை நறுக்கி ஈரப்பதம் காக்கும் மூடாக்காக வழங்குதல்.', en: 'Supply shredded dry straw, leaves, or husks as garden & orchard mulch.', hi: 'सूखे पुआल, पत्तियों व भूसी से मल्च तैयार करना।' },
    materials: { ta: 'வைக்கோல், இலைகள், தென்னை மட்டை துண்டுகள்', en: 'Dry straw, fallen leaves, shredded husks', hi: 'सूखा पुआल, पत्तियां, भूसी' },
    equipment: { ta: 'ஷ்ரெட்டர், மூட்டை கட்டும் பைகள்', en: 'Shredder (rental option), bags', hi: 'श्रेडर, बोरियां' },
    process: { ta: 'சேகரிப்பு → நறுக்குதல் → உலர் சேமிப்பு → மூட்டை இடுதல்', en: 'Collect → shred → dry store → bag', hi: 'संग्रह → कटाई → सूखा भंडारण → पैकिंग' },
    investmentRange: { ta: 'மிகக் குறைந்த முதலீடு (வாடகைக் கருவி மூலம்)', en: 'Low starter cost using rented shredder', hi: 'किराए के श्रेडर से कम लागत' },
    customers: { ta: 'பழத்தோட்ட விவசாயிகள், நர்சரிகள், வீட்டுத் தோட்டங்கள்', en: 'Orchard farmers, landscapers, nurseries', hi: 'बागवानी किसान, नर्सरी' },
    risks: { ta: 'களை விதைகள் கலக்கும் அபாயம்', en: 'Risk of carrying weed seeds if unscreened', hi: 'बिना छने खरपतवार बीज जाने का जोखिम' },
    envBenefit: { ta: 'நீர் ஆவியாவதைக் குறைத்து பிளாஸ்டிக் மூடாக்கு தேவையைக் குறைக்கிறது.', en: 'Helps soil moisture retention and reduces plastic mulch use.', hi: 'नमी बचाता है और प्लास्टिक मल्च घटाता है।' },
    safetyRegulation: { ta: 'உலர் இடத்தில் தீ பாதுகாப்புடன் சேமிக்கவும்.', en: 'Store dry mulch safely away from ignition sources.', hi: 'सूखे मल्च को आग से दूर रखें।' },
    difficulty: 'low',
  },
  {
    key: 'cow_dung_products_biz',
    title: { ta: '7. சாண அடிப்படையிலான உரப் பொருட்கள்', en: '7. Cow dung-based manure products', hi: '7. गोबर आधारित खाद उत्पाद' },
    description: { ta: 'பதப்படுத்தப்பட்ட மாட்டுச் சாணத்தை உரமாகவும், எளிதில் கையாளும் பொடியாகவும் பேக் செய்தல்.', en: 'Dry, sieve, and bag well-rotted cow dung manure for farms and gardens.', hi: 'सड़े हुए गोबर की खाद सुखाकर, छानकर पैक करना।' },
    materials: { ta: 'நன்கு மக்கிய மாட்டுச் சாணம்', en: 'Well-decomposed cow dung', hi: 'अच्छी तरह सड़ा गोबर' },
    equipment: { ta: 'சல்லடை, எடை இயந்திரம், ஈரம் தடுக்கும் பைகள்', en: 'Sieve, scale, moisture-resistant bags', hi: 'छलनी, वजन मशीन, बैग' },
    process: { ta: 'மக்க வைத்தல் → உலர்த்துதல் → சலித்தல் → எடை & பேக்கிங்', en: 'Mature decomposition → air dry → sieve → weigh & bag', hi: 'सड़ना → सुखाना → छनाई → पैकिंग' },
    investmentRange: { ta: 'மாதிரி மதிப்பீடு: ₹5,000 – ₹25,000', en: 'Illustrative estimate: ₹5,000 – ₹25,000', hi: 'अनुमानित: ₹5,000 – ₹25,000' },
    customers: { ta: 'நர்சரிகள், வீட்டுத் தோட்டங்கள், விவசாயிகள்', en: 'Home gardeners, nurseries, smallholder farms', hi: 'होम गार्डनर, नर्सरी, किसान' },
    risks: { ta: 'முறையாக மக்காத சாணத்தால் பயிர் வேர் வெப்பமடையலாம்', en: 'Uncomposted dung can harbor pathogens or burn seedlings', hi: 'कच्चा गोबर पौधों को नुकसान पहुंचा सकता है' },
    envBenefit: { ta: 'கால்நடைக் கழிவைச் சுத்தமாகப் பயன்படுத்துகிறது.', en: 'Prevents nutrient runoff from open dung heaps.', hi: 'खुले ढेर से होने वाला रिसाव रोकता है।' },
    safetyRegulation: { ta: 'மக்கிய பின்பு மட்டுமே விற்பனை/பயன்பாடு செய்யவும்.', en: 'Allow full curing before bagging or garden application.', hi: 'पूरी तरह पकने के बाद ही पैक करें।' },
    difficulty: 'low',
  },
  {
    key: 'biogas_biz',
    title: { ta: '8. பயோகாஸ் வாய்ப்புகள்', en: '8. Biogas opportunities', hi: '8. बायोगैस अवसर' },
    description: { ta: 'சாணம் & ஈரக் கழிவுகளைப் பயன்படுத்தி சமையல் எரிவாயு மற்றும் திரவ உரக் கழிவு (Slurry) தயாரித்தல்.', en: 'Produce clean cooking gas and nutrient-carrying bio-slurry from livestock manure.', hi: 'गोबर से खाना पकाने की गैस और बायो-स्लरी उत्पादन।' },
    materials: { ta: 'தினசரி சாணம், நீர், ஈரமான உயிரி கழிவு', en: 'Daily livestock manure, water, wet organic waste', hi: 'दैनिक गोबर, पानी, गीला जैविक कचरा' },
    equipment: { ta: 'பயோகாஸ் கலன் (Digester), வாயுக் குழாய் & அடுப்பு', en: 'Certified biogas digester, gas piping & stove', hi: 'बायोगैस टैंक, पाइपलाइन व चूल्हा' },
    process: { ta: 'சாணம் + நீர் கலத்தல் → தொட்டியில் செலுத்துதல் → வாயு சேகரிப்பு & ஸ்லரி பயன்பாடு', en: 'Mix slurry → feed digester daily → collect methane gas → reuse slurry', hi: 'गोबर+पानी घोल → टैंक में डालना → गैस व स्लरी उपयोग' },
    investmentRange: { ta: 'தொட்டியின் அளவு மற்றும் அரசு மானியத் தகுதியைப் பொறுத்தது (GOBARdhan / NBMMP விவரங்களை விசாரிக்கவும்)', en: 'Depends on unit size; inquire about MNRE/GOBARdhan subsidy eligibility locally', hi: 'इकाई आकार पर निर्भर; सरकारी सब्सिडी जांचें' },
    customers: { ta: 'பண்ணைச் சுய பயன்பாடு, குழு சமையல்', en: 'Self-consumption (fuel savings) + farm bio-slurry reuse', hi: 'घरेलू ईंधन बचत व खेत में स्लरी उपयोग' },
    risks: { ta: 'தினசரி சாண அளவு குறையக்கூடாது, குழாய் பராமரிப்பு தேவை', en: 'Needs steady daily feedstock and leak-free pipe maintenance', hi: 'नियमित गोबर और पाइप रखरखाव जरूरी' },
    envBenefit: { ta: 'விறகு/LPG செலவைக் குறைக்க உதவுகிறது; மீத்தேன் வாயுவை ஆற்றலாகப் பயன்படுத்துகிறது.', en: 'Captures biogas methane as usable fuel rather than venting.', hi: 'मीथेन गैस का ऊर्जा के रूप में उपयोग।' },
    safetyRegulation: { ta: 'அங்கீகரிக்கப்பட்ட தொழில்நுட்ப வல்லுநர்களால் மட்டுமே அமைக்கப்பட வேண்டும்.', en: 'Install only via authorized technicians with safety valves.', hi: 'केवल अधिकृत तकनीशियन से ही लगवाएं।' },
    difficulty: 'high',
  },
  {
    key: 'biomass_supply_biz',
    title: { ta: '9. உயிரி எரிபொருள் (Biomass) வழங்கல்', en: '9. Agricultural biomass supply', hi: '9. कृषि बायोमास आपूर्ति' },
    description: { ta: 'உலர்ந்த பயிர் எச்சங்களைச் சேகரித்து மூட்டைகளாக ஆலைகளுக்கு வழங்குதல்.', en: 'Aggregate, bale, and supply dry stalks, shells, or bagasse to biomass buyers.', hi: 'सूखे अवशेष एकत्र कर बायोमास इकाइयों को बेचना।' },
    materials: { ta: 'பருத்தி தண்டு, மக்காச்சோள தண்டு, கடலை ஓடு, சக்கை', en: 'Cotton/maize stalks, shells, bagasse', hi: 'कपास/मक्का डंठल, छिलके, खोई' },
    equipment: { ta: 'பேலர் (வாடகை), டிராக்டர் டிரெய்லர்', en: 'Residue baler (rental), trailer transport', hi: 'बेलर (किराए पर), ट्रॉली' },
    process: { ta: 'சேகரிப்பு → உலர்த்துதல் → பேலிங் → எடை & வழங்கல்', en: 'Collect → air dry → bale → weigh & deliver', hi: 'संग्रह → सुखाना → बेलिंग → डिलीवरी' },
    investmentRange: { ta: 'வாடகைக் கருவி மூலம் குறைந்த தொடக்கச் செலவு', en: 'Low fixed cost using rented balers & trailers', hi: 'किराए की मशीन से कम लागत' },
    customers: { ta: 'பயோமாஸ் மின் நிலையங்கள், செங்கல்/தொழிற்சாலை கொதிகலன்கள்', en: 'Biomass power plants, industrial boilers, pellet units', hi: 'बायोमास प्लांट, बॉयलर, पेलेट इकाइयां' },
    risks: { ta: 'போக்குவரத்துச் செலவு, மழை ஈரப்பதம்', en: 'High hauling cost if moisture is high or distance far', hi: 'ज्यादा नमी या दूरी होने पर परिवहन खर्च' },
    envBenefit: { ta: 'புதுப்பிக்கத்தக்க எரிசக்திக்குப் பயன்பட்டு திறந்த எரிப்பைக் குறைக்கிறது.', en: 'Supports renewable industrial fuel and curbs field burning.', hi: 'खुले में जलाने से बचाव व नवीकरणीय ईंधन।' },
    safetyRegulation: { ta: 'சேமிப்புக் கூடாரத்தில் தீ பாதுகாப்பு அவசியம்.', en: 'Firebreaks and dry storage required for large stacks.', hi: 'बड़े ढेर के पास अग्नि सुरक्षा रखें।' },
    difficulty: 'medium',
  },
  {
    key: 'biodegradable_biz',
    title: { ta: '10. மக்கும் சுற்றுச்சூழல் பொருட்கள்', en: '10. Eco-friendly biodegradable products', hi: '10. पर्यावरण-अनुकूल जैव-निम्नीकरणीय उत्पाद' },
    description: { ta: 'பாக்கு மட்டை, வாழை இலை, சக்கை ஆகியவற்றைக் கொண்டு தட்டுகள் & தொட்டிகள் தயாரித்தல்.', en: 'Produce pressed areca/banana-leaf plates or biodegradable nursery pots.', hi: 'सुपारी/केले के पत्तों से प्लेट और बायोडिग्रेडेबल गमले।' },
    materials: { ta: 'உதிர்ந்த பாக்கு மட்டை, உலர் இலைகள், நார்', en: 'Fallen areca sheaths, banana leaves, coir', hi: 'सुपारी पत्ता, केला पत्ता, कॉयर' },
    equipment: { ta: 'ஹைட்ராலிக் பிரஸ் இயந்திரம், உலர் தளம்', en: 'Plate pressing machine, washing & drying area', hi: 'प्लेट प्रेस मशीन, धुलाई व सुखाने का क्षेत्र' },
    process: { ta: 'கழுவுதல் → சுத்தம் செய்தல் → அச்சு அழுத்தம் → பேக்கிங்', en: 'Wash → trim → heat-press → hygienic pack', hi: 'धोना → छंटाई → प्रेसिंग → स्वच्छ पैकिंग' },
    investmentRange: { ta: 'இயந்திர அளவிற்கு ஏற்ப மாறுபடும் — MSME/DIC வழிகாட்டுதல் பெறவும்', en: 'Varies by press machine capacity — check MSME/DIC guidance', hi: 'मशीन क्षमता अनुसार; MSME से जानकारी लें' },
    customers: { ta: 'நிகழ்வு அமைப்பாளர்கள், உணவகங்கள், பல்பொருள் அங்காடிகள்', en: 'Caterers, eco-stores, event organizers', hi: 'कैटरर, इको-स्टोर, आयोजनकर्ता' },
    risks: { ta: 'மின்சாரச் செலவு, மூலப்பொருள் பருவகாலக் கிடைப்பு', en: 'Seasonal raw-material supply and power reliability', hi: 'मौसमी कच्चा माल और बिजली की उपलब्धता' },
    envBenefit: { ta: 'ஒரு முறை பயன்படும் பிளாஸ்டிக் மாற்றாக உதவுகிறது.', en: 'Alternative to single-use plastic disposables.', hi: 'सिंगल-यूज प्लास्टिक का बेहतर विकल्प।' },
    safetyRegulation: { ta: 'உணவுத் தொடர்புப் பொருட்களுக்கு சுகாதார மற்றும் FSSAI/உள்ளூர் விதிகளைச் சரிபார்க்கவும்.', en: 'Verify food-contact hygiene norms for tableware.', hi: 'खाने की प्लेट हेतु स्वच्छता मानकों का पालन करें।' },
    difficulty: 'high',
  },
  {
    key: 'recycled_packaging_biz',
    title: { ta: '11. மறுசுழற்சி வேளாண் பொதியிடல்', en: '11. Recycled agricultural packaging', hi: '11. पुनर्चक्रित कृषि पैकेजिंग' },
    description: { ta: 'சுத்தமான சணல் சாக்குகள், கிரேட்கள் மற்றும் தட்டுகளைச் சேகரித்து மீண்டும் பயன்படுத்துதல்.', en: 'Collect, clean, grade, and resell reusable gunny sacks, crates, and trays.', hi: 'साफ बोरियां, क्रेट और ट्रे एकत्र कर पुन: उपयोग में बेचना।' },
    materials: { ta: 'நல்ல நிலையிலுள்ள சணல்/நெய்த சாக்குகள், பிளாஸ்டிக் கிரேட்கள்', en: 'Intact gunny bags, woven sacks, plastic crates', hi: 'अच्छी स्थिति की बोरियां व क्रेट' },
    equipment: { ta: 'சுத்தம் செய்யும் வசதி, தையல் ஊசி/இயந்திரம்', en: 'Cleaning area, bag stitching needle/machine', hi: 'सफाई क्षेत्र, सिलाई मशीन' },
    process: { ta: 'பிரித்தல் → கழுவி உலர்த்துதல் → பழுது பார்த்தல் → விற்பனை', en: 'Sort → clean & dry → mend → resell by grade', hi: 'छंटाई → सफाई → मरम्मत → बिक्री' },
    investmentRange: { ta: 'குறைந்த முதலீட்டில் தொடங்கலாம்', en: 'Very low starter investment', hi: 'बहुत कम लागत से शुरुआत' },
    customers: { ta: 'உள்ளூர் மண்டி வியாபாரிகள், காய்கறி விவசாயிகள்', en: 'Local mandi traders, vegetable growers', hi: 'स्थानीय मंडी व्यापारी, सब्जी किसान' },
    risks: { ta: 'ரசாயனப் பைகள்/உடைந்த பொருட்களைத் தவிர்த்தல் அவசியம்', en: 'Never reuse pesticide/chemical containers for food/produce', hi: 'कीटनाशक/रसायन के डिब्बे कभी दोबारा उपयोग न करें' },
    envBenefit: { ta: 'பிளாஸ்டிக் மற்றும் சணல் கழிவைக் குறைக்கிறது.', en: 'Extends lifecycle of durable farm packaging.', hi: 'पैकेजिंग कचरा घटाता है।' },
    safetyRegulation: { ta: 'பூச்சிக்கொல்லி டப்பாக்களை எந்த நிலையிலும் உணவு/விதைகளுக்குப் பயன்படுத்தக் கூடாது.', en: 'Strictly prohibit reusing agrochemical containers for food, feed, or water.', hi: 'कृषि रसायन के डिब्बों को भोजन/पानी हेतु बिल्कुल उपयोग न करें।' },
    difficulty: 'low',
  },
  {
    key: 'nursery_media_biz',
    title: { ta: '12. நாற்றங்கால் வளர்ப்பு ஊடகம்', en: '12. Plant nursery growing media', hi: '12. नर्सरी ग्रोइंग मीडिया' },
    description: { ta: 'சலித்த உரம், கழுவிய கோகோபீட் & இலை மக்கு கலந்த நாற்றங்கால் கலவை தயாரித்தல்.', en: 'Blend screened compost, washed coir pith, and leaf mould for potting mixes.', hi: 'कम्पोस्ट, कोकोपीट व पत्ती खाद मिलाकर पॉटिंग मिक्स बनाना।' },
    materials: { ta: 'மண்புழு உரம், கோகோபீட், இலை உரம்', en: 'Vermicompost, low-EC coir pith, leaf mould', hi: 'वर्मीकम्पोस्ट, कोकोपीट, पत्ती खाद' },
    equipment: { ta: 'சல்லடை, கலக்கும் தளம், பைகள்', en: 'Sieve, mixing floor, retail pouches', hi: 'छलनी, मिलाने की जगह, पाउच' },
    process: { ta: 'சலித்தல் → சீரான விகிதத்தில் கலத்தல் → ஈரப்பத சோதனை → பேக்கிங்', en: 'Screen ingredients → blend → moisture check → pack', hi: 'छनाई → मिश्रण → नमी जांच → पैकिंग' },
    investmentRange: { ta: 'மாதிரி மதிப்பீடு: ₹15,000 – ₹60,000', en: 'Illustrative estimate: ₹15,000 – ₹60,000', hi: 'अनुमानित: ₹15,000 – ₹60,000' },
    customers: { ta: 'நாற்றங்கால்கள், நகர்ப்புறத் தோட்டக்காரர்கள்', en: 'Seedling nurseries, terrace gardeners, florists', hi: 'नर्सरी, होम गार्डनर, फूल उत्पादक' },
    risks: { ta: 'தரம்/உப்புத்தன்மை (EC) சமநிலையின்மை', en: 'Excess salinity in unwashed coir harms seedlings', hi: 'बिना धुले कोकोपीट का नमक पौधों को नुकसान दे सकता है' },
    envBenefit: { ta: 'மண் அகழ்வைக் குறைக்கும் இயற்கை வளர்ப்பு ஊடகம்.', en: 'Reduces topsoil mining for container gardening.', hi: 'मिट्टी की ऊपरी परत बचाने में सहायक।' },
    safetyRegulation: { ta: 'தர உறுதிக்கு pH/EC ஆய்வகப் பரிசோதனை பரிந்துரைக்கப்படுகிறது.', en: 'Lab-check pH and EC before supplying commercial nurseries.', hi: 'नर्सरी आपूर्ति से पहले pH/EC लैब जांच कराएं।' },
    difficulty: 'medium',
  },
  {
    key: 'garden_products_biz',
    title: { ta: '13. இயற்கை தோட்டப் பொருட்கள்', en: '13. Natural garden products', hi: '13. प्राकृतिक बागवानी उत्पाद' },
    description: { ta: 'சிறிய வீட்டுத் தோட்டங்களுக்காக பேக் செய்யப்பட்ட உரம், மூடாக்கு மற்றும் கரிமக் கலவைகள்.', en: 'Small-pack compost, leaf mould, and mulch kits for urban terrace gardens.', hi: 'छत बागवानी हेतु छोटे पैक में कम्पोस्ट व मल्च किट।' },
    materials: { ta: 'மண்புழு உரம், இலை உரம், தேங்காய் நார்', en: 'Vermicompost, leaf mould, coir fibre', hi: 'वर्मीकम्पोस्ट, पत्ती खाद, नारियल रेशा' },
    equipment: { ta: '1–5 கிலோ பைகள், சீலிங் கருவி, லேபிள்', en: 'Small pouches (1–5 kg), sealing unit, honest labels', hi: 'छोटे पैक, सीलिंग मशीन, स्पष्ट लेबल' },
    process: { ta: 'சிறு அளவு பேக்கிங் → உள்ளூர் விற்பனை / தோட்டக் கடைகள்', en: 'Retail packing → direct neighborhood & nursery sales', hi: 'खुदरा पैकिंग → स्थानीय व नर्सरी बिक्री' },
    investmentRange: { ta: 'குறைந்த முதலீடு: ₹10,000 – ₹40,000', en: 'Illustrative estimate: ₹10,000 – ₹40,000', hi: 'अनुमानित: ₹10,000 – ₹40,000' },
    customers: { ta: 'நகர்ப்புற வீட்டுத் தோட்ட ஆர்வலர்கள், குடியிருப்புச் சங்கங்கள்', en: 'Urban residents, apartment associations, plant shops', hi: 'शहरी उपभोक्ता, पौधों की दुकानें' },
    risks: { ta: 'பிராண்டிங் மற்றும் உள்ளூர் விநியோகம்', en: 'Marketing reach and repeat delivery costs', hi: 'विपणन और वितरण लागत' },
    envBenefit: { ta: 'பசுமை வீட்டுத் தோட்ட வளர்ப்பை ஊக்குவிக்கிறது.', en: 'Supports urban greening and recycled organics.', hi: 'शहरी हरियाली और जैविक पुनर्चक्रण को बढ़ावा।' },
    safetyRegulation: { ta: 'ஆதாரமற்ற ஊட்டச்சத்து/நோய் தடுப்புக் கூற்றுகளைத் தவிர்க்கவும்.', en: 'Avoid unsupported nutrient or disease-cure claims on packaging.', hi: 'अप्रमाणित दावे पैकेट पर न लिखें।' },
    difficulty: 'low',
  },
  {
    key: 'leaf_compost_biz',
    title: { ta: '14. இலை மக்கும் உரம் தயாரிப்பு', en: '14. Leaf compost production', hi: '14. पत्ती कम्पोस्ट उत्पादन' },
    description: { ta: 'மரத்தோப்புகள் மற்றும் பூங்காக்களிலிருந்து சேகரித்த இலைகளை மென்மையான மண் மேம்பாட்டியாக மாற்றுதல்.', en: 'Turn orchard/avenue fallen leaves into soil-conditioning leaf mould.', hi: 'बागों और पेड़ों की सूखी पत्तियों से मिट्टी सुधारक खाद।' },
    materials: { ta: 'உலர்ந்த இலைகள், சிறிது சாணம், நீர்', en: 'Fallen leaves, small starter manure, water', hi: 'सूखी पत्तियां, थोड़ा गोबर, पानी' },
    equipment: { ta: 'வலைத் தொட்டி, நீர்ப் பூவாளி', en: 'Mesh compost cages, watering hose', hi: 'जाली के बिन, पानी पाइप' },
    process: { ta: 'சேகரிப்பு → நனைத்தல் → மூடி வைத்தல் → 4–6 மாத மக்குதல்', en: 'Collect → moisten → cover → cure 4–6 months', hi: 'संग्रह → नमी → ढकना → 4–6 माह सड़न' },
    investmentRange: { ta: 'மிகக் குறைந்த செலவு (₹3,000 – ₹15,000)', en: 'Very low cost: ₹3,000 – ₹15,000', hi: 'बहुत कम लागत: ₹3,000 – ₹15,000' },
    customers: { ta: 'நர்சரிகள், வீட்டுத் தோட்டங்கள், மாடித்தோட்டங்கள்', en: 'Nurseries, orchids/ornamentals, kitchen gardens', hi: 'नर्सरी, सजावटी पौधे, किचन गार्डन' },
    risks: { ta: 'தயாராக நீண்ட காலம் எடுக்கும்', en: 'Longer curing period ties up yard space', hi: 'खाद तैयार होने में अधिक समय लगता है' },
    envBenefit: { ta: 'இலைகளை எரிப்பதை முற்றிலும் தவிர்க்கிறது.', en: 'Prevents smoke emissions from burning dry leaves.', hi: 'पत्तियां जलाने से होने वाले धुएं को रोकता है।' },
    safetyRegulation: { ta: 'பூச்சியற்ற ஆரோக்கியமான இலைகளைப் பயன்படுத்தவும்.', en: 'Exclude non-biodegradable litter and heavily diseased material.', hi: 'प्लास्टिक व रोगग्रस्त पत्तियां अलग रखें।' },
    difficulty: 'low',
  },
  {
    key: 'collection_service_biz',
    title: { ta: '15. பயிர் எச்ச சேகரிப்பு & வழங்கல் சேவை', en: '15. Crop residue collection and supply services', hi: '15. फसल अवशेष संग्रह व आपूर्ति सेवा' },
    description: { ta: 'அருகிலுள்ள விவசாயிகளின் எச்சங்களைச் சேகரித்து கம்போஸ்ட்/பயோமாஸ்/காளான் ஆலைகளுக்கு இணைக்கும் சேவை.', en: 'Coordinate village-level aggregation of farm residues for processors and buyers.', hi: 'आसपास के खेतों से अवशेष जुटाकर खरीदारों को आपूर्ति सेवा।' },
    materials: { ta: 'வைக்கோல், தேங்காய் மட்டை, தண்டுகள், ஓடுகள்', en: 'Straw, husks, stalks, shells from nearby farms', hi: 'पुआल, भूसी, डंठल, छिलके' },
    equipment: { ta: 'டிராக்டர் டிரெய்லர் / பேலர் (வாடகைக் கருவி சந்தை இணைப்பு)', en: 'Trailer transport, baler (via Equipment Rental Marketplace)', hi: 'ट्रॉली, बेलर (किराया बाज़ार से)' },
    process: { ta: 'குழு சேகரிப்பு → எடை → தற்காலிக உலர் சேமிப்பு → வாங்குபவர் ஒப்படைப்பு', en: 'Schedule pickup → weigh → brief dry storage → bulk delivery', hi: 'पिकअप तय करना → वजन → भंडारण → डिलीवरी' },
    investmentRange: { ta: 'வாடகை வண்டி & குழு ஒருங்கிணைப்பு மூலம் குறைந்த மூலதனம்', en: 'Flexible capital when partnering with rental balers/transporters', hi: 'किराए के वाहन व समूह समन्वय से कम पूंजी' },
    customers: { ta: 'கம்போஸ்ட்/பயோமாஸ்/தென்னை நார் ஆலைகள்', en: 'Compost, biomass, coir, and paper mills', hi: 'कम्पोस्ट, बायोमास, कॉयर व कागज मिल' },
    risks: { ta: 'எரிபொருள் விலை, அறுவடை நேர நெரிசல்', en: 'Diesel cost fluctuation and tight harvest windows', hi: 'डीजल भाव व कटाई समय की भीड़' },
    envBenefit: { ta: 'சிறு விவசாயிகளுக்குக் கழிவுகளை விற்கும் அணுகலை உருவாக்குகிறது.', en: 'Helps multiple small farms clear fields without burning.', hi: 'कई छोटे किसानों को बिना जलाए अवशेष निपटाने में मदद।' },
    safetyRegulation: { ta: 'எடை ரசீது & வெளிப்படையான விலை ஒப்பந்தத்தைப் பின்பற்றவும்.', en: 'Use clear weight slips and written buyer agreements.', hi: 'स्पष्ट वजन पर्ची और लिखित सौदा रखें।' },
    difficulty: 'medium',
  },
];

export interface CompostGuideSection {
  key: string;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  steps: Record<Language, string[]>;
  tip: Record<Language, string>;
}

export const COMPOST_GUIDE_SECTIONS: CompostGuideSection[] = [
  {
    key: 'basic',
    title: { ta: 'அடிப்படை மக்கும் உரம் (Basic Composting)', en: 'Basic Composting', hi: 'बुनियादी कम्पोस्टिंग' },
    summary: { ta: 'உலர் (கார்பன்) மற்றும் பசுமை (நைட்ரஜன்) பொருட்களைச் சரியான காற்றோட்டமும் ஈரப்பதமும் கொண்டு மக்க வைத்தல்.', en: 'Layer carbon-rich dry browns and nitrogen-rich greens with air and moisture.', hi: 'सूखे (कार्बन) और हरे (नाइट्रोजन) कचरे को हवा व नमी के साथ सड़ाना।' },
    steps: {
      ta: ['1. உலர்ந்த இலை/வைக்கோல் (பழுப்பு) மற்றும் ஈரக் கழிவு/சாணம் (பசுமை) ஆகியவற்றை சுமார் 3:1 என்ற அளவில் சேர்க்கவும்.', '2. அடியில் குச்சிகளைப் பரப்பி காற்றோட்டம் உருவாக்கவும்.', '3. பிழிந்த பஞ்சு போன்ற மித ஈரப்பதத்தை (சுமார் 50%) பராமரிக்கவும்.', '4. 10–14 நாட்களுக்கு ஒருமுறை கிளறி காற்றோட்டம் வழங்கவும்.'],
      en: ['1. Blend roughly 3 parts dry browns (leaves/straw) to 1 part wet greens/manure.', '2. Start with a coarse twig layer at the base for airflow.', '3. Keep moisture like a wrung-out sponge (damp, not dripping).', '4. Turn the pile every 10–14 days to supply oxygen and speed breakdown.'],
      hi: ['1. लगभग 3 भाग सूखा कचरा और 1 भाग हरा कचरा/गोबर मिलाएं।', '2. हवा के लिए नीचे टहनियों की परत रखें।', '3. निचोड़े स्पंज जैसी नमी बनाए रखें।', '4. हर 10–14 दिन में ढेर को पलटें।'],
    },
    tip: { ta: 'இறைச்சி, பிளாஸ்டிக், உலோகம் மற்றும் பூச்சிக்கொல்லி டப்பாக்களைத் தவிர்க்கவும்.', en: 'Keep plastics, metals, and agrochemical containers strictly out of compost.', hi: 'प्लास्टिक, धातु व रसायन डिब्बे कम्पोस्ट में न डालें।' },
  },
  {
    key: 'vermi',
    title: { ta: 'மண்புழு உரம் (Vermicomposting)', en: 'Vermicomposting', hi: 'वर्मीकम्पोस्टिंग' },
    summary: { ta: 'முன்-மக்கிய சாணம் மற்றும் மென்மையான கழிவுகளை நிழல் படுக்கையில் மண்புழுக்கள் கொண்டு உரமாக்குதல்.', en: 'Use composting earthworms in shaded beds to process pre-rotted manure and organic waste.', hi: 'छायादार बेड में केंचुओं की मदद से सड़े गोबर व कचरे से खाद बनाना।' },
    steps: {
      ta: ['1. பச்சை சாணம் நேரடியாகப் பயன்படுத்தாமல் 15–20 நாட்கள் முன்-மக்க வைக்கவும்.', '2. நிழல் படுக்கையில் தேங்காய் நார்/வைக்கோல் பரப்பி ஈரப்படுத்தவும்.', '3. முன்-மக்கிய கழிவை இட்டு பொருத்தமான மண்புழுக்களை விடவும்.', '4. கோணிப் பை மூடி ஈரம் காத்து, மேலே தேயிலைத்தூள் போன்ற கறுப்புத் துகள்கள் வந்ததும் சலித்து எடுக்கவும்.'],
      en: ['1. Pre-compost fresh dung/waste for 15–20 days so heat subsides.', '2. Build a shaded bed with a bedding layer of straw or coir.', '3. Add cooled feedstock and suitable composting worms.', '4. Cover with damp gunny bags; harvest granular dark compost by gentle sieving.'],
      hi: ['1. ताजे गोबर को 15–20 दिन ठंडा व प्रारंभिक सड़ने दें।', '2. छाया में पुआल या नारियल रेशे का बिछौना बनाएं।', '3. ठंडी सामग्री डालकर उपयुक्त केंचुए छोड़ें।', '4. गीली बोरी से ढकें और दानेदार काली खाद छानकर निकालें।'],
    },
    tip: { ta: 'புளித்த/கார உணவு மற்றும் மிக அதிக ஈரப்பதத்தைத் தவிர்க்கவும்.', en: 'Avoid overly salty, spicy, or waterlogged beds that harm worms.', hi: 'अधिक पानी, नमक या तेज़ गंध वाले कचरे से बचें।' },
  },
  {
    key: 'fym',
    title: { ta: 'தொழு உரம் மேலாண்மை (Farmyard Manure)', en: 'Farmyard Manure Management', hi: 'गोबर खाद (FYM) प्रबंधन' },
    summary: { ta: 'திறந்த வெயிலிலும் மழையிலும் ஊட்டச்சத்து இழக்காமல் நிழலில் பாதுகாப்பாக மக்க வைத்தல்.', en: 'Store dung, urine-soaked bedding, and litter under shade to reduce loss.', hi: 'गोबर और बिछौने को छाया व ढकी जगह पर सुरक्षित सड़ाना।' },
    steps: {
      ta: ['1. மழை நீர் தேங்காத மேடான நிழல் இடத்தைத் தேர்ந்தெடுக்கவும்.', '2. குழி நிரம்பியதும் மண்/வைக்கோலால் மூடி 3–4 மாதங்கள் மக்க விடவும்.', '3. நன்கு மக்கிய பின்னரே வயலில் இட்டு உழவும்.'],
      en: ['1. Select a slightly raised, shaded site free from floodwater.', '2. Cover filled pits with soil or straw to cure for 3–4 months.', '3. Apply only well-rotted manure and incorporate into soil promptly.'],
      hi: ['1. ऊंचे, छायादार और जलभराव मुक्त स्थान का चयन करें।', '2. भर जाने पर मिट्टी/पुआल से ढककर 3–4 माह पकने दें।', '3. अच्छी तरह पकने के बाद ही खेत में मिलाएं।'],
    },
    tip: { ta: 'ஊட்டச்சத்து அளவு மாறுபடும் — துல்லிய அளவுகளுக்கு ஆய்வகப் பரிசோதனை செய்யவும்.', en: 'Nutrient content varies widely; request soil/manure lab testing when planning exact dosages.', hi: 'सटीक पोषक मात्रा हेतु लैब परीक्षण कराएं।' },
  },
  {
    key: 'crop_residue',
    title: { ta: 'பயிர் எச்ச உரமாக்கல் (Crop Residue Composting)', en: 'Crop Residue Composting', hi: 'फसल अवशेष कम्पोस्टिंग' },
    summary: { ta: 'கடினமான வைக்கோல், தண்டுகளை நறுக்கி சாணம் சேர்த்து விரைவாக மக்க வைத்தல்.', en: 'Shred tough stalks and straws and mix with manure or starter for even decomposition.', hi: 'सख्त डंठलों व पुआल को काटकर गोबर के साथ सड़ाना।' },
    steps: {
      ta: ['1. தண்டுகளை 2–4 அங்குலத் துண்டுகளாக நறுக்கவும்.', '2. மாட்டுச் சாணக் கரைசல் மற்றும் நீர் தெளித்து அடுக்கவும்.', '3. 2 வாரங்களுக்கு ஒருமுறை கிளறி வெப்பத்தைச் சமப்படுத்தவும்.'],
      en: ['1. Chop coarse stalks into small pieces to increase surface area.', '2. Layer with dung slurry and sufficient water.', '3. Turn every 2 weeks until material darkens and softens.'],
      hi: ['1. डंठलों को छोटे टुकड़ों में काटें।', '2. गोबर के घोल और पानी के साथ परत बनाएं।', '3. हर 2 सप्ताह में ढेर पलटें।'],
    },
    tip: { ta: 'வயலில் எரிப்பதைத் தவிர்ப்பதால் மண்ணில் உள்ள நன்மை செய்யும் உயிர்கள் பாதுகாக்கப்படுகின்றன.', en: 'Composting preserves soil organic matter instead of losing it to open burning.', hi: 'जलाने के बजाय कम्पोस्ट बनाने से मिट्टी की सेहत सुधरती है।' },
  },
  {
    key: 'leaf_compost',
    title: { ta: 'இலை மக்கும் உரம் (Leaf Composting)', en: 'Leaf Composting', hi: 'पत्ती कम्पोस्टिंग' },
    summary: { ta: 'உதிர்ந்த மர இலைகளை எளிமையாக மண் மேம்பாட்டியாக மாற்றுதல்.', en: 'Low-maintenance breakdown of dry tree leaves for soil structure improvement.', hi: 'सूखी पत्तियों से कम मेहनत में मिट्टी सुधारक खाद।' },
    steps: {
      ta: ['1. உலர்ந்த இலைகளைக் கம்பி வலைத் தொட்டியில் அல்லது குழியில் நிரப்பவும்.', '2. ஒவ்வொரு அடுக்கிலும் நீர் தெளித்து, விருப்பமெனில் சிறிது சாணம் சேர்க்கவும்.', '3. 4–6 மாதங்கள் ஈரத்துடன் வைத்திருந்து சலிக்கவும்.'],
      en: ['1. Fill a wire cage or pit with collected dry leaves.', '2. Moisten each layer; optionally mix in a handful of manure.', '3. Keep lightly damp for 4–6 months and screen finished leaf mould.'],
      hi: ['1. जाली के बिन या गड्ढे में सूखी पत्तियां भरें।', '2. हर परत में पानी छिड़कें और थोड़ा गोबर मिलाएं।', '3. 4–6 माह नमी बनाए रखें और फिर छान लें।'],
    },
    tip: { ta: 'கனமான மர இலைகளை நறுக்கிச் சேர்த்தால் மக்கும் நேரம் குறையும்.', en: 'Shredding thick leaves significantly shortens composting time.', hi: 'मोटी पत्तियों को काटकर डालने से समय कम लगता है।' },
  },
  {
    key: 'maturity_storage',
    title: { ta: 'முதிர்ச்சி அறிகுறிகள் & சேமிப்பு (Maturity & Storage)', en: 'Maturity Indicators & Safe Storage', hi: 'परिपक्वता संकेत व सुरक्षित भंडारण' },
    summary: { ta: 'உரம் முழுமையாக மக்கியதை அறியும் எளிய வழிகள் மற்றும் சேமிப்பு முறைகள்.', en: 'How to recognize finished compost and store it safely.', hi: 'तैयार खाद की पहचान और सही भंडारण।' },
    steps: {
      ta: ['அடர் பழுப்பு/கறுப்பு நிறமும், மண் போன்ற நல்ல வாசனையும் இருக்கும்.', 'குவியலின் வெப்பம் சுற்றுப்புற வெப்பத்திற்குக் குறையும்.', 'மூலப்பொருளின் வடிவம் தெரியாமல் நொறுங்கும் தன்மை பெற்றிருக்கும்.', 'நிழலில் உலர் சாக்குகளில் சேமிக்கவும்; நேரடி மழையில் நனையவிட வேண்டாம்.'],
      en: ['Dark crumbly texture with an earthy smell (no sour or ammonia odor).', 'Pile temperature cools back near ambient temperature.', 'Original straw/leaf fragments are mostly unrecognizable.', 'Store covered in dry, breathable bags away from standing water.'],
      hi: ['गहरा भूरा/काला रंग और मिट्टी जैसी खुशबू।', 'ढेर का तापमान सामान्य हो जाता है।', 'मूल कचरे के टुकड़े पहचान में नहीं आते।', 'हवादार बोरियों में सूखी, ढकी जगह रखें।'],
    },
    tip: { ta: 'உரத்தின் துல்லிய NPK/கரிம கார்பன் அளவுகளை அறிய அங்கீகரிக்கப்பட்ட மண்/உர ஆய்வகப் பரிசோதனையைப் பயன்படுத்தவும்.', en: 'Recommend authorized laboratory testing whenever verified nutrient values are required.', hi: 'प्रमाणित पोषक तत्वों के लिए अधिकृत लैब से जांच कराएं।' },
  },
];

export const RECOMMENDED_WASTE_EQUIPMENT: Array<{
  key: string;
  label: Record<Language, string>;
  purpose: Record<Language, string>;
  searchHint: string;
}> = [
  {
    key: 'shredder',
    label: { ta: 'உர நறுக்கும் இயந்திரம் (Compost Shredder)', en: 'Compost shredders', hi: 'कम्पोस्ट श्रेडर' },
    purpose: { ta: 'தண்டுகள் மற்றும் இலைகளைச் சிறு துண்டுகளாக வெட்ட', en: 'Shred stalks, branches, and dry leaves for faster composting', hi: 'डंठल व पत्तियों को बारीक काटने के लिए' },
    searchHint: 'shredder',
  },
  {
    key: 'baler',
    label: { ta: 'வைக்கோல் பேலர் (Residue Baler)', en: 'Agricultural residue balers', hi: 'अवशेष बेलर' },
    purpose: { ta: 'வைக்கோல் மற்றும் பயிர் எச்சங்களைக் கட்டாக மாற்ற', en: 'Compress dry straw/stalks into transportable bales', hi: 'सूखे पुआल के बंडल बनाने के लिए' },
    searchHint: 'baler',
  },
  {
    key: 'chaff',
    label: { ta: 'சாஃப் கட்டர் (Chaff Cutter)', en: 'Chaff cutters', hi: 'चारा कटर' },
    purpose: { ta: 'வைக்கோல், தீவன எச்சம் & உலர் தண்டுகளை வெட்ட', en: 'Cut straw and stalks for mulching, feed, or mushroom prep', hi: 'मल्च व मशरूम हेतु पुआल काटने के लिए' },
    searchHint: 'chaff',
  },
  {
    key: 'biomass',
    label: { ta: 'பயோமாஸ் செயலாக்கக் கருவி', en: 'Biomass processing equipment', hi: 'बायोमास प्रसंस्करण उपकरण' },
    purpose: { ta: 'நார்/ஓடு/பயோமாஸ் மூலப்பொருள் செயலாக்கத்திற்கு', en: 'Grinding, crushing, or chipping dry agricultural biomass', hi: 'बायोमास पीसने व चिपिंग के लिए' },
    searchHint: 'biomass',
  },
  {
    key: 'sieve',
    label: { ta: 'உரச் சல்லடை (Compost Sieve)', en: 'Compost sieves', hi: 'कम्पोस्ट छलनी' },
    purpose: { ta: 'மக்கிய உரம் மற்றும் மண்புழு உரத்தைத் தரம் பிரிக்க', en: 'Screen finished compost and vermicompost cleanly', hi: 'तैयार खाद को छानने के लिए' },
    searchHint: 'sieve',
  },
  {
    key: 'transport',
    label: { ta: 'டிராக்டர் / டிரெய்லர் போக்குவரத்து', en: 'Agricultural transport equipment', hi: 'कृषि परिवहन उपकरण' },
    purpose: { ta: 'மொத்தக் கழிவுகளை வாங்குபவருக்கு எடுத்துச் செல்ல', en: 'Haul bulk residues or compost between farms and buyers', hi: 'बड़ी मात्रा में अवशेष ढोने के लिए' },
    searchHint: 'trailer',
  },
];
