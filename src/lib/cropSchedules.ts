import { CropKey, Language } from '../types';

export interface CropStageTemplate {
  key: 'starting' | 'early' | 'vegetative' | 'flowering' | 'fruiting' | 'harvest';
  startDay: number;
  endDay: number;
  title: Record<Language, string>;
  activities: Record<Language, string>;
  fertilizer: Record<Language, string>;
  irrigation: Record<Language, string>;
  diseaseCheck: Record<Language, string>;
  treatmentNote: Record<Language, string>;
}

export interface CropProfile {
  key: CropKey;
  label: Record<Language, string>;
  totalDays: number;
  sampleVariety: string;
  stages: CropStageTemplate[];
}

export const CROP_PROFILES: Record<CropKey, CropProfile> = {
  paddy: {
    key: 'paddy',
    label: { ta: 'நெல்', en: 'Paddy (Rice)', hi: 'धान (चावल)' },
    totalDays: 120,
    sampleVariety: 'Ponni / ADT-43',
    stages: [
      {
        key: 'starting',
        startDay: 0,
        endDay: 15,
        title: { ta: 'விதைப்பு மற்றும் நாற்று', en: 'Starting / Nursery', hi: 'शुरुआत / नर्सरी' },
        activities: {
          ta: 'விதை நேர்த்தி செய்து நாற்றங்காலில் விதைக்கவும்; ஈரப்பதத்தை சமமாக பராமரிக்கவும்.',
          en: 'Seed treatment, nursery bed preparation, and keeping thin film of water.',
          hi: 'बीज उपचार, नर्सरी तैयारी और हल्की नमी बनाए रखें।',
        },
        fertilizer: { ta: 'அடி உரம் மற்றும் மக்கிய தொழுஉரம் இடவும்.', en: 'Basal organic compost (FYM) on nursery bed.', hi: 'नर्सरी में गोबर की खाद (FYM) दें।' },
        irrigation: { ta: 'தினமும் லேசான ஈரப்பதம் பராமரிக்கவும்.', en: 'Keep soil saturated without deep flooding.', hi: 'हल्की नमी रखें, जलभराव से बचें।' },
        diseaseCheck: { ta: 'நாற்று அழுகல் மற்றும் இலைப்புள்ளி நோய் சரிபார்க்கவும்.', en: 'Check seedlings for damping-off or leaf spot.', hi: 'पौध गलन और पत्ती धब्बा जांचें।' },
        treatmentNote: { ta: 'நோய் தென்பட்டால் உயிரியல் விதை நேர்த்தி / வேளாண் ஆலோசனை பெறவும்.', en: 'Use bio-control seed care if damping-off appears.', hi: 'लक्षण दिखने पर जैविक उपचार और विशेषज्ञ सलाह लें।' },
      },
      {
        key: 'early',
        startDay: 16,
        endDay: 35,
        title: { ta: 'நடவு மற்றும் ஆரம்ப வளர்ச்சி', en: 'Early Growth / Transplanting', hi: 'रोपाई / प्रारंभिक विकास' },
        activities: {
          ta: 'சீரான இடைவெளியில் நடவு செய்து 15-வது நாளில் களை எடுக்கவும்.',
          en: 'Transplant at proper spacing and complete first hand weeding.',
          hi: 'सही दूरी पर रोपाई करें और पहली निराई करें।',
        },
        fertilizer: { ta: 'அடி உரமாக தழை, மணி, சாம்பல் சத்துக்கள் (மண் பரிசோதனைப்படி).', en: 'Basal NPK dose per soil test recommendation.', hi: 'मृदा जांच के अनुसार आधार उर्वरक दें।' },
        irrigation: { ta: '2–3 செ.மீ நீர் மட்டத்தை பராமரிக்கவும்.', en: 'Maintain 2–3 cm shallow standing water.', hi: '2–3 सेमी हल्का पानी बनाए रखें।' },
        diseaseCheck: { ta: 'தண்டு துளைப்பான் மற்றும் இலை சுருட்டு புழு கண்காணிக்கவும்.', en: 'Watch for stem borer and leaf folder.', hi: 'तना छेदक और पत्ता लपेटक की निगरानी करें।' },
        treatmentNote: { ta: 'வேப்பங்கொட்டை சாறு (NSKE) அல்லது விளக்கு பொறி பயன்படுத்தலாம்.', en: 'Consider pheromone traps or neem-based preventive spray.', hi: 'फेरोमोन ट्रैप या नीम आधारित छिड़काव करें।' },
      },
      {
        key: 'vegetative',
        startDay: 36,
        endDay: 60,
        title: { ta: 'தூர் கட்டும் வளர்ச்சிப் பருவம்', en: 'Vegetative / Tillering', hi: 'वनस्पति विकास / कल्ले फूटना' },
        activities: {
          ta: 'இரண்டாவது களை எடுத்து, தூர் கட்டும் திறனை கண்காணிக்கவும்.',
          en: 'Second weeding and monitor active tillering density.',
          hi: 'दूसरी निराई करें और कल्लों की वृद्धि देखें।' },
        fertilizer: { ta: 'முதல் மேலுரம் (தழைச்சத்து) இடவும்.', en: 'First top-dressing split nitrogen dose.', hi: 'नाइट्रोजन की पहली टॉप ड्रेसिंग दें।' },
        irrigation: { ta: 'நீர் பாய்ச்சி வடிய விட்டு (AWD) பாசனம் செய்யவும்.', en: 'Alternate wetting and drying (AWD) irrigation.', hi: 'वैकल्पिक सिंचाई और सुखाव (AWD) अपनाएं।' },
        diseaseCheck: { ta: 'குலை நோய் (Blast) மற்றும் புகையான் பூச்சி ஆய்வு.', en: 'Inspect lower stems for BPH and leaf blast lesions.', hi: 'पत्ती झुलसा (ब्लास्ट) और बीपीएच कीट की जांच करें।' },
        treatmentNote: { ta: 'அதிக தழைச்சத்தை தவிர்த்து, லேபிள் வழிகாட்டுதல்படி மட்டுமே தெளிக்கவும்.', en: 'Avoid excess nitrogen; spray only per label guidelines.', hi: 'अधिक नाइट्रोजन से बचें; केवल लेबल निर्देश अनुसार छिड़काव।' },
      },
      {
        key: 'flowering',
        startDay: 61,
        endDay: 85,
        title: { ta: 'பூக்கும் மற்றும் கதிர் பிடிக்கும் பருவம்', en: 'Flowering / Panicle', hi: 'फूल और बाली बनने की अवस्था' },
        activities: {
          ta: 'கதிர் வெளிவரும் போது வயலில் நீர் தட்டுப்பாடு ஏற்படாமல் காக்கவும்.',
          en: 'Ensure critical moisture during panicle initiation and flowering.',
          hi: 'बाली निकलते समय खेत में नमी की कमी न होने दें।' },
        fertilizer: { ta: 'கதிர் மேலுரமாக பொட்டாஷ் மற்றும் நுண்ணூட்டம் இடவும்.', en: 'Potassium split dose and foliar micronutrient if needed.', hi: 'आवश्यकता अनुसार पोटाश व सूक्ष्म पोषक तत्व दें।' },
        irrigation: { ta: 'தொடர்ந்து 3–5 செ.மீ ஈரம் பராமரிக்கவும்.', en: 'Maintain continuous shallow moisture.', hi: 'लगातार हल्की जल नमी रखें।' },
        diseaseCheck: { ta: 'பாக்டீரியல் இலை கருகல் மற்றும் நெற்பழ நோய் ஆய்வு.', en: 'Inspect panicles for false smut and bacterial blight.', hi: 'फाल्स स्मट और बैक्टीरियल ब्लाइट की जांच करें।' },
        treatmentNote: { ta: 'மகரந்த சேர்க்கை நேரத்தில் காலை வெயில் கடுமையாக இருக்கும் போது தெளிப்பு தவிர்க்கவும்.', en: 'Avoid spraying during peak morning pollination.', hi: 'सुबह परागण के समय छिड़काव से बचें।' },
      },
      {
        key: 'fruiting',
        startDay: 86,
        endDay: 105,
        title: { ta: 'மணி பிடித்தல் / பால் பிடிக்கும் பருவம்', en: 'Grain Filling Stage', hi: 'दाना भरने की अवस्था' },
        activities: {
          ta: 'கதிர்களின் எடை மற்றும் பறவைகள்/எலி சேதத்தை கண்காணிக்கவும்.',
          en: 'Monitor grain filling, earhead bug, and bird protection.',
          hi: 'दाने भरने, गंधी बग और पक्षियों से सुरक्षा देखें।' },
        fertilizer: { ta: 'கனமான உரமிடல் தேவையில்லை.', en: 'No heavy fertilizer application needed.', hi: 'अब भारी खाद की आवश्यकता नहीं है।' },
        irrigation: { ta: 'மிதமான நீர் மட்டும்; அறுவடைக்கு 10 நாள் முன் வடிக்கவும்.', en: 'Light irrigation; plan drainage 10 days before harvest.', hi: 'हल्की सिंचाई; कटाई से 10 दिन पहले पानी निकालें।' },
        diseaseCheck: { ta: 'கதிர் நாவாய் பூச்சி மற்றும் கழுத்து குலை நோய் ஆய்வு.', en: 'Check for earhead bug and neck blast.', hi: 'गंधी बग और गर्दन तोड़ रोग की जांच करें।' },
        treatmentNote: { ta: 'அறுவடைக்கு முந்தைய காத்திருப்பு காலத்தை (PHI) கட்டாயம் கடைப்பிடிக்கவும்.', en: 'Strictly follow pre-harvest interval before harvest.', hi: 'कटाई से पूर्व सुरक्षा अवधि (PHI) का पालन करें।' },
      },
      {
        key: 'harvest',
        startDay: 106,
        endDay: 120,
        title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'कटाई अवस्था' },
        activities: {
          ta: '80% கதிர்கள் பொன்னிறமாக மாறியதும் அறுவடை செய்து உலர்த்தவும்.',
          en: 'Harvest when 80% panicles turn golden; dry to ~13–14% moisture.',
          hi: '80% बालियां सुनहरी होने पर कटाई कर 13–14% नमी तक सुखाएं।' },
        fertilizer: { ta: 'தேவையில்லை.', en: 'None required.', hi: 'आवश्यक नहीं।' },
        irrigation: { ta: 'நீரை முழுமையாக வடித்து வைக்கவும்.', en: 'Keep field fully drained.', hi: 'खेत से पूरा पानी निकाल दें।' },
        diseaseCheck: { ta: 'சேமிப்பு பூச்சி தடுக்க சுத்தமாக உலர்த்தவும்.', en: 'Sun-dry cleanly to prevent storage mold.', hi: 'भंडारण फफूंद रोकने को अच्छे से सुखाएं।' },
        treatmentNote: { ta: 'ஈரமற்ற சுத்தமான சாக்குகளில் சேமிக்கவும்.', en: 'Store in clean, dry gunny or hermetic bags.', hi: 'साफ और सूखे बोरों में भंडारण करें।' },
      },
    ],
  },
  tomato: {
    key: 'tomato',
    label: { ta: 'தக்காளி', en: 'Tomato', hi: 'टमाटर' },
    totalDays: 105,
    sampleVariety: 'PKM-1 / Shivam',
    stages: [
      {
        key: 'starting',
        startDay: 0,
        endDay: 15,
        title: { ta: 'விதைப்பு மற்றும் முளைப்பு', en: 'Starting / Germination', hi: 'अंकुरण अवस्था' },
        activities: { ta: 'நாற்றுத்தட்டில் விதைத்து நிழல் வலையில் பராமரிக்கவும்.', en: 'Sow in pro-trays under light shade net protection.', hi: 'प्रो-ट्रे में बुवाई करें और हल्की छांव दें।' },
        fertilizer: { ta: 'கோகோபீட் மற்றும் மண்புழு உரம் கலவை.', en: 'Cocopeat with light vermicompost medium.', hi: 'कोकोपीट और हल्की केंचुआ खाद।' },
        irrigation: { ta: 'தெளிப்பான் மூலம் லேசாக நீர் தெளிக்கவும்.', en: 'Fine mist watering once or twice daily.', hi: 'हल्के फव्वारे से दिन में 1–2 बार पानी दें।' },
        diseaseCheck: { ta: 'அழுகல் நோய் (Damping-off) சரிபார்க்கவும்.', en: 'Monitor stems near soil for damping-off.', hi: 'जड़ गलन (डैम्पिंग ऑफ) की जांच करें।' },
        treatmentNote: { ta: 'நீர் தேங்காமல் காற்றோட்டம் பராமரிக்கவும்.', en: 'Avoid overwatering and ensure airflow.', hi: 'अधिक पानी से बचें और हवा आने दें।' },
      },
      {
        key: 'early',
        startDay: 16,
        endDay: 30,
        title: { ta: 'நடவு மற்றும் ஆரம்ப வளர்ச்சி', en: 'Early Growth / Establishment', hi: 'रोपाई / प्रारंभिक वृद्धि' },
        activities: { ta: 'மாலை வேளையில் மேட்டுப்பாத்தியில் நடவு செய்யவும்.', en: 'Transplant seedlings on raised beds in the evening.', hi: 'शाम के समय उठी क्यारियों में रोपाई करें।' },
        fertilizer: { ta: 'அடி உரம் மற்றும் மக்கிய தொழுஉரம்.', en: 'Basal compost + balanced starter nutrients.', hi: 'आधार खाद और संतुलित शुरुआती पोषण।' },
        irrigation: { ta: 'நடவு செய்தவுடன் லேசான சொட்டு நீர் பாசனம்.', en: 'Gentle drip irrigation every 2–3 days.', hi: 'हर 2–3 दिन में हल्की टपक सिंचाई।' },
        diseaseCheck: { ta: 'வெள்ளை ஈ மற்றும் இலை சுருட்டு வைரஸ் கண்காணிப்பு.', en: 'Place yellow sticky traps to monitor whiteflies.', hi: 'सफेद मक्खी के लिए पीले चिपचिपे ट्रैप लगाएं।' },
        treatmentNote: { ta: 'பாதிக்கப்பட்ட ஆரம்ப நாற்றுகளை அகற்றி பாதுகாக்கவும்.', en: 'Rogue out severely curled plants early.', hi: 'शुरू में मुड़े हुए रोगग्रस्त पौधे हटा दें।' },
      },
      {
        key: 'vegetative',
        startDay: 31,
        endDay: 50,
        title: { ta: 'தாவர வளர்ச்சி மற்றும் குச்சி ஊன்றுதல்', en: 'Vegetative & Staking', hi: 'वनस्पति वृद्धि व सहारा' },
        activities: { ta: 'செடிகளுக்கு குச்சி ஊன்றி கட்டி, அடி இலைகளை அகற்றவும்.', en: 'Stake tall plants and prune lower ground-touching leaves.', hi: 'पौधों को सहारा दें और निचली जमीन छूती पत्तियां हटाएं।' },
        fertilizer: { ta: 'மேலுரம் மற்றும் கால்சியம்/நுண்ணூட்டம்.', en: 'Balanced vegetative NPK split and micronutrients.', hi: 'संतुलित एनपीके और सूक्ष्म पोषक तत्व।' },
        irrigation: { ta: 'சீரான ஈரப்பதம்; இலைகள் நனையாமல் வேரில் பாசனம்.', en: 'Water at root zone; keep foliage dry.', hi: 'जड़ क्षेत्र में पानी दें, पत्तियां सूखी रखें।' },
        diseaseCheck: { ta: 'ஆரம்ப இலைக்கருகல் (Early Blight) புள்ளிகள் ஆய்வு.', en: 'Check older lower leaves for concentric brown spots.', hi: 'निचली पत्तियों पर भूरे गोल धब्बों की जांच करें।' },
        treatmentNote: { ta: 'வேப்பெண்ணெய் கரைசல் அல்லது லேபிள் அங்கீகரிக்கப்பட்ட பூஞ்சாணக் கொல்லி.', en: 'Neem-based preventive spray or label-approved fungicide.', hi: 'नीम आधारित या लेबल अनुमोदित फफूंदनाशक।' },
      },
      {
        key: 'flowering',
        startDay: 51,
        endDay: 68,
        title: { ta: 'பூக்கும் பருவம்', en: 'Flowering Stage', hi: 'फूल आने की अवस्था' },
        activities: { ta: 'பூ உதிர்வதை தடுக்க சீரான ஈரப்பதத்தை பராமரிக்கவும்.', en: 'Prevent water stress to minimize flower drop.', hi: 'फूल झड़ने से बचाने को समान नमी रखें।' },
        fertilizer: { ta: 'போரான் மற்றும் கால்சியம் தெளிப்பு (வேளாண் ஆலோசனைப்படி).', en: 'Foliar calcium/boron nutrition per guidance.', hi: 'विशेषज्ञ सलाह अनुसार कैल्शियम/बोरॉन।' },
        irrigation: { ta: 'தீவிர நீர் தேக்கமின்றி 2 நாளுக்கு ஒருமுறை பாசனம்.', en: 'Consistent drip cycle avoiding dry-wet swings.', hi: 'नियमित हल्की सिंचाई बनाए रखें।' },
        diseaseCheck: { ta: 'காய் துளைப்பான் முட்டைகள் மற்றும் பனிப்பூஞ்சை ஆய்வு.', en: 'Scout flowers for fruit borer eggs and leaf blight.', hi: 'फूलों में फल छेदक अंडों की जांच करें।' },
        treatmentNote: { ta: 'மகரந்த சேர்க்கையை காக்க மாலையில் மட்டுமே தெளிக்கவும்.', en: 'Spray only in late evening to protect pollinators.', hi: 'परागकण कीटों की सुरक्षा के लिए शाम को ही छिड़काव।' },
      },
      {
        key: 'fruiting',
        startDay: 69,
        endDay: 88,
        title: { ta: 'காய் வளர்ச்சி மற்றும் நிறம் மாறுதல்', en: 'Fruit Development', hi: 'फल विकास अवस्था' },
        activities: { ta: 'கனமான குலைகளை தாங்கும்படி கட்டவும்; களைகளை கட்டுப்படுத்தவும்.', en: 'Support heavy clusters and keep beds weed-free.', hi: 'भारी गुच्छों को सहारा दें और खरपतवार हटाएं।' },
        fertilizer: { ta: 'பொட்டாசியம் சத்து காய் பளபளப்புக்கு உதவும்.', en: 'Potassium-rich nutrition for uniform ripening.', hi: 'अच्छे फल और रंग के लिए पोटाश पोषण।' },
        irrigation: { ta: 'சீரான பாசனம் (காய் வெடிப்பைத் தவிர்க்க).', en: 'Steady moisture prevents fruit cracking.', hi: 'फल फटने से रोकने को नियमित नमी रखें।' },
        diseaseCheck: { ta: 'அடி அழுகல் (Blossom End Rot) மற்றும் காய்ப்புழு ஆய்வு.', en: 'Check fruits for blossom-end rot and borer holes.', hi: 'फल सड़न और छेदक कीट के निशान जांचें।' },
        treatmentNote: { ta: 'புழு தாக்கிய காய்களை உடனே அகற்றி அழிக்கவும்.', en: 'Remove bored fruits immediately from field.', hi: 'संक्रमित फलों को तुरंत खेत से हटाएं।' },
      },
      {
        key: 'harvest',
        startDay: 89,
        endDay: 105,
        title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'तुड़ाई अवस्था' },
        activities: { ta: 'சந்தை தூரத்திற்கேற்ப செங்காய் / பழங்களை காலை வேளையில் பறிக்கவும்.', en: 'Pick breaker or ripe tomatoes in cool morning hours.', hi: 'सुबह के ठंडे समय में तुड़ाई करें।' },
        fertilizer: { ta: 'தொடர் பறிப்புக்கு மிதமான நீர்வழி உரம் மட்டும்.', en: 'Light maintenance nutrition only if multi-pick.', hi: 'केवल हल्का पोषण यदि कई तुड़ाई हों।' },
        irrigation: { ta: 'அறுவடைக்கு 2 நாட்கள் முன் குறைக்கவும்.', en: 'Reduce irrigation slightly before picking.', hi: 'तुड़ाई से पहले सिंचाई थोड़ी कम करें।' },
        diseaseCheck: { ta: 'பறிப்பின் போது காய்களில் காயம் ஏற்படாமல் தரம் பிரிக்கவும்.', en: 'Grade carefully and discard damaged fruits.', hi: 'सावधानी से छंटाई करें व खराब फल अलग करें।' },
        treatmentNote: { ta: 'அறுவடை நேரத்தில் மருந்து தெளிப்பதை தவிர்க்கவும்.', en: 'Observe safe pre-harvest interval.', hi: 'कटाई के समय छिड़काव से बचें।' },
      },
    ],
  },
  chilli: {
    key: 'chilli',
    label: { ta: 'மிளகாய்', en: 'Chilli', hi: 'मिर्च' },
    totalDays: 130,
    sampleVariety: 'K2 / Teja',
    stages: [
      {
        key: 'starting',
        startDay: 0,
        endDay: 20,
        title: { ta: 'விதைப்பு மற்றும் நாற்றங்கால்', en: 'Starting / Nursery', hi: 'बुवाई / नर्सरी' },
        activities: { ta: 'நாற்றுகளை நிழலில் வளர்த்து, மண் ஈரப்பதத்தை பராமரிக்கவும்.', en: 'Grow seedlings in protected nursery beds.', hi: 'सुरक्षित नर्सरी में पौध तैयार करें।' },
        fertilizer: { ta: 'தொழுஉரம் மற்றும் உயிர் உரங்கள்.', en: 'Well-rotted compost + biofertilizers.', hi: 'सड़ी गोबर खाद व जैव उर्वरक।' },
        irrigation: { ta: 'மென்மையாக நீர் தெளிக்கவும்.', en: 'Gentle watering daily.', hi: 'प्रतिदिन हल्की सिंचाई।' },
        diseaseCheck: { ta: 'வேர் அழுகல் சரிபார்க்கவும்.', en: 'Check nursery for damping-off.', hi: 'पौध गलन जांचें।' },
        treatmentNote: { ta: 'சிறந்த வடிகால் வசதி அவசியம்.', en: 'Ensure good drainage.', hi: 'अच्छी जल निकासी रखें।' },
      },
      {
        key: 'early',
        startDay: 21,
        endDay: 40,
        title: { ta: 'நடவு மற்றும் ஆரம்ப வளர்ச்சி', en: 'Early Growth', hi: 'प्रारंभिक वृद्धि' },
        activities: { ta: 'பார் அமைத்து 45 செ.மீ இடைவெளியில் நடவு செய்யவும்.', en: 'Transplant on ridges at ~45 cm spacing.', hi: 'मेड़ों पर 45 सेमी दूरी पर रोपाई।' },
        fertilizer: { ta: 'அடி உரம் மற்றும் வேர் வளர்ச்சி சத்து.', en: 'Basal fertilizer dose.', hi: 'आधार उर्वरक।' },
        irrigation: { ta: '4–5 நாளுக்கு ஒருமுறை பாசனம்.', en: 'Irrigate every 4–5 days.', hi: 'हर 4–5 दिन में सिंचाई।' },
        diseaseCheck: { ta: 'இலைப்பேன் மற்றும் செம்பேன் (Thrips/Mites) கண்காணிப்பு.', en: 'Inspect upward/downward leaf curling.', hi: 'पत्ती मुड़ने (थ्रिप्स/माइट्स) की जांच।' },
        treatmentNote: { ta: 'வேப்பெண்ணெய் தடுப்பு தெளிப்பு.', en: 'Preventive neem oil spray.', hi: 'नीम तेल का निवारक छिड़काव।' },
      },
      {
        key: 'vegetative',
        startDay: 41,
        endDay: 65,
        title: { ta: 'தாவர வளர்ச்சிப் பருவம்', en: 'Vegetative Stage', hi: 'वनस्पति विकास' },
        activities: { ta: 'களை எடுத்து மண் அணைக்கவும்.', en: 'Weeding and light earthing up.', hi: 'निराई-गुड़ाई और मिट्टी चढ़ाना।' },
        fertilizer: { ta: 'மேலுரம் தழைச்சத்து + நுண்ணூட்டம்.', en: 'Nitrogen top-dress + micronutrients.', hi: 'टॉप ड्रेसिंग व सूक्ष्म पोषक तत्व।' },
        irrigation: { ta: 'நிலத்தடி ஈரம் காக்கவும்.', en: 'Keep soil evenly moist.', hi: 'समान नमी बनाए रखें।' },
        diseaseCheck: { ta: 'இலைப்புள்ளி மற்றும் சாறு உறிஞ்சும் பூச்சிகள்.', en: 'Watch for Cercospora leaf spot and aphids.', hi: 'पत्ती धब्बा व माहू की जांच।' },
        treatmentNote: { ta: 'நீல/மஞ்சள் ஒட்டும் பொறிகளை வைக்கவும்.', en: 'Use blue and yellow sticky traps.', hi: 'नीले/पीले चिपचिपे ट्रैप लगाएं।' },
      },
      {
        key: 'flowering',
        startDay: 66,
        endDay: 90,
        title: { ta: 'பூக்கும் பருவம்', en: 'Flowering Stage', hi: 'फूल आने की अवस्था' },
        activities: { ta: 'பூக்கள் பிடிப்பதை பாதுகாத்து, அதிக நீர் தேக்கத்தை தவிர்க்கவும்.', en: 'Protect buds; avoid waterlogging.', hi: 'कलियों को सुरक्षित रखें, जलभराव से बचें।' },
        fertilizer: { ta: 'மணி மற்றும் பொட்டாஷ் சத்துக்கள்.', en: 'Phosphorus & potassium balance.', hi: 'फास्फोरस और पोटाश संतुलन।' },
        irrigation: { ta: 'அளவான சீரான பாசனம்.', en: 'Balanced regular drip.', hi: 'नियमित संतुलित सिंचाई।' },
        diseaseCheck: { ta: 'பூ உதிர்வு மற்றும் காய்ப்புழு ஆய்வு.', en: 'Monitor fruit drop and borer larvae.', hi: 'फल झड़ना और इल्ली की जांच।' },
        treatmentNote: { ta: 'லேபிள் வழிகாட்டுதலுடன் மட்டுமே தெளிக்கவும்.', en: 'Follow approved label recommendations.', hi: 'लेबल निर्देशों का पालन करें।' },
      },
      {
        key: 'fruiting',
        startDay: 91,
        endDay: 112,
        title: { ta: 'காய் பிடிக்கும் பருவம்', en: 'Fruit Development', hi: 'फल विकास' },
        activities: { ta: 'முதல் பச்சை மிளகாய் பறிப்பு மற்றும் காய் தரம் ஆய்வு.', en: 'Monitor pod length and color development.', hi: 'मिर्च की लंबाई व रंग देखें।' },
        fertilizer: { ta: 'பொட்டாஷ் நீர்வழி உரம்.', en: 'Light potassium support.', hi: 'हल्का पोटाश पोषण।' },
        irrigation: { ta: '5–6 நாளுக்கு ஒருமுறை பாசனம்.', en: 'Irrigate every 5–6 days.', hi: 'हर 5–6 दिन पर सिंचाई।' },
        diseaseCheck: { ta: 'பழ அழுகல் (Anthracnose / Die-back) ஆய்வு.', en: 'Inspect pods for sunken anthracnose spots.', hi: 'एंथ्रेक्नोज धब्बों की जांच।' },
        treatmentNote: { ta: 'நோய் கண்ட காய்களை உடனே அகற்றவும்.', en: 'Remove infected pods early.', hi: 'रोगग्रस्त मिर्च तुरंत हटाएं।' },
      },
      {
        key: 'harvest',
        startDay: 113,
        endDay: 130,
        title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'तुड़ाई अवस्था' },
        activities: { ta: 'பச்சை அல்லது நன்கு பழுத்த சிவப்பு மிளகாயாக பறிக்கவும்.', en: 'Harvest green or fully red pods as needed.', hi: 'आवश्यकता अनुसार हरी या लाल मिर्च तोड़ें।' },
        fertilizer: { ta: 'தேவையில்லை.', en: 'None needed.', hi: 'आवश्यक नहीं।' },
        irrigation: { ta: 'அறுவடைக்கு முன் குறைக்கவும்.', en: 'Reduce before drying harvests.', hi: 'तुड़ाई से पहले कम करें।' },
        diseaseCheck: { ta: 'நன்கு உலர்த்தி பூஞ்சை வராமல் சேமிக்கவும்.', en: 'Dry red pods cleanly on tarpaulins.', hi: 'तिरपाल पर साफ सुखाएं।' },
        treatmentNote: { ta: 'உலர்ந்த காற்றோட்ட இடத்தில் சேமிக்கவும்.', en: 'Store in moisture-free sacks.', hi: 'सूखे स्थान पर भंडारण करें।' },
      },
    ],
  },
  brinjal: {
    key: 'brinjal',
    label: { ta: 'கத்திரிக்காய்', en: 'Brinjal (Eggplant)', hi: 'बैंगन' },
    totalDays: 120,
    sampleVariety: 'CO-2 / Ujala',
    stages: [
      {
        key: 'starting', startDay: 0, endDay: 18,
        title: { ta: 'விதைப்பு மற்றும் நாற்று', en: 'Starting / Nursery', hi: 'नर्सरी अवस्था' },
        activities: { ta: 'நிழல் வலையில் ஆரோக்கியமான நாற்றுகளை உருவாக்கவும்.', en: 'Raise sturdy seedlings in raised nursery beds.', hi: 'उठी क्यारी में स्वस्थ पौध तैयार करें।' },
        fertilizer: { ta: 'மண்புழு உரம்.', en: 'Vermicompost mix.', hi: 'केंचुआ खाद।' },
        irrigation: { ta: 'தினமும் மிதமான ஈரப்பதம்.', en: 'Light daily watering.', hi: 'रोज़ हल्का पानी।' },
        diseaseCheck: { ta: 'வேர் அழுகல் ஆய்வு.', en: 'Watch for damping-off.', hi: 'पौध गलन जांच।' },
        treatmentNote: { ta: 'காற்றோட்டம் மிக அவசியம்.', en: 'Keep beds airy.', hi: 'हवा का प्रवाह रखें।' },
      },
      {
        key: 'early', startDay: 19, endDay: 35,
        title: { ta: 'நடவு மற்றும் ஆரம்ப வளர்ச்சி', en: 'Early Growth', hi: 'रोपाई / शुरुआती वृद्धि' },
        activities: { ta: 'சீரான இடைவெளியில் மாலை நேரத்தில் நடவு செய்யவும்.', en: 'Transplant in evening hours with gentle watering.', hi: 'शाम को रोपाई कर हल्की सिंचाई दें।' },
        fertilizer: { ta: 'அடி உரம் + தொழுஉரம்.', en: 'Basal FYM and starter NPK.', hi: 'आधार खाद।' },
        irrigation: { ta: '3–4 நாளுக்கு ஒருமுறை.', en: 'Every 3–4 days.', hi: 'हर 3–4 दिन।' },
        diseaseCheck: { ta: 'சாறு உறிஞ்சும் பூச்சிகள் ஆய்வு.', en: 'Inspect undersides of leaves.', hi: 'पत्तियों के नीचे कीट जांच।' },
        treatmentNote: { ta: 'இனக்கவர்ச்சி பொறி அமைக்கவும்.', en: 'Install pheromone traps.', hi: 'फेरोमोन ट्रैप लगाएं।' },
      },
      {
        key: 'vegetative', startDay: 36, endDay: 58,
        title: { ta: 'தாவர வளர்ச்சி', en: 'Vegetative Stage', hi: 'वनस्पति वृद्धि' },
        activities: { ta: 'களை எடுத்து, வேர்ப்பகுதியில் மண் அணைக்கவும்.', en: 'Weeding and earthing up around stem base.', hi: 'निराई और मिट्टी चढ़ाना।' },
        fertilizer: { ta: 'மேலுரம் தழைச்சத்து.', en: 'Top-dressing nitrogen split.', hi: 'नाइट्रोजन टॉप ड्रेसिंग।' },
        irrigation: { ta: 'சீரான ஈரப்பதம்.', en: 'Consistent moisture.', hi: 'नियमित नमी।' },
        diseaseCheck: { ta: 'தண்டு துளைப்பான் வாடல் அறிகுறி.', en: 'Check wilted shoots for shoot borer.', hi: 'मुरझाए तनों में छेदक जांचें।' },
        treatmentNote: { ta: 'பாதிக்கப்பட்ட நுனி தண்டுகளை வெட்டி அழிக்கவும்.', en: 'Prune and destroy infested shoots.', hi: 'संक्रमित टहनियां काटकर नष्ट करें।' },
      },
      {
        key: 'flowering', startDay: 59, endDay: 78,
        title: { ta: 'பூக்கும் பருவம்', en: 'Flowering Stage', hi: 'फूल अवस्था' },
        activities: { ta: 'ஊதா பூக்கள் உதிராமல் பாதுகாக்கவும்.', en: 'Support flowering without drought stress.', hi: 'पानी की कमी न होने दें।' },
        fertilizer: { ta: 'பொட்டாஷ் + நுண்ணூட்டம்.', en: 'Potassium and micronutrients.', hi: 'पोटाश व सूक्ष्म पोषक तत्व।' },
        irrigation: { ta: 'தொடர்ந்து 3–4 நாளுக்கு ஒருமுறை.', en: 'Regular drip every 3–4 days.', hi: 'हर 3–4 दिन सिंचाई।' },
        diseaseCheck: { ta: 'சிறு இலை நோய் (Little leaf) ஆய்வு.', en: 'Scout for stunted little-leaf clusters.', hi: 'छोटी पत्ती रोग जांचें।' },
        treatmentNote: { ta: 'நோயுற்ற செடிகளை உடனே அகற்றவும்.', en: 'Remove severely infected plants.', hi: 'संक्रमित पौधे हटाएं।' },
      },
      {
        key: 'fruiting', startDay: 79, endDay: 100,
        title: { ta: 'காய் வளர்ச்சிப் பருவம்', en: 'Fruit Development', hi: 'फल विकास' },
        activities: { ta: 'காயின் பளபளப்பு மற்றும் துளைப்பான் சேதத்தை கண்காணிக்கவும்.', en: 'Check fruit sheen and borer holes.', hi: 'फल चमक और कीट छिद्र जांचें।' },
        fertilizer: { ta: 'மிதமான பொட்டாஷ் ஆதரவு.', en: 'Balanced K support.', hi: 'संतुलित पोटाश।' },
        irrigation: { ta: '3–4 நாளுக்கு ஒருமுறை.', en: 'Every 3–4 days.', hi: 'हर 3–4 दिन।' },
        diseaseCheck: { ta: 'காய் துளைப்பான் ஆய்வு.', en: 'Inspect fruits before picking.', hi: 'फल छेदक की जांच।' },
        treatmentNote: { ta: 'வேப்பம் புண்ணாக்கு / லேபிள் வழிகாட்டுதல்.', en: 'Neem cake / label-guided care.', hi: 'नीम खली / लेबल सलाह।' },
      },
      {
        key: 'harvest', startDay: 101, endDay: 120,
        title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'तुड़ाई अवस्था' },
        activities: { ta: 'இளங்காய்களாக பளபளப்பாக இருக்கும் போது பறிக்கவும்.', en: 'Pick glossy tender fruits regularly.', hi: 'चमकदार नरम फल तोड़ें।' },
        fertilizer: { ta: 'தேவைப்பட்டால் மட்டும்.', en: 'Only for extended harvest.', hi: 'केवल लंबी तुड़ाई हेतु।' },
        irrigation: { ta: 'வழக்கமான லேசான ஈரம்.', en: 'Light regular irrigation.', hi: 'हल्की नियमित सिंचाई।' },
        diseaseCheck: { ta: 'பறித்த பின் தரம் பிரித்தல்.', en: 'Sort healthy fruits cleanly.', hi: 'साफ छंटाई करें।' },
        treatmentNote: { ta: 'காத்திருப்பு காலம் பின்பற்றவும்.', en: 'Respect pre-harvest interval.', hi: 'कटाई सुरक्षा अवधि रखें।' },
      },
    ],
  },
  groundnut: {
    key: 'groundnut',
    label: { ta: 'நிலக்கடலை', en: 'Groundnut', hi: 'मूंगफली' },
    totalDays: 110,
    sampleVariety: 'TMV-7 / VRI-8',
    stages: [
      {
        key: 'starting', startDay: 0, endDay: 12,
        title: { ta: 'விதைப்பு மற்றும் முளைப்பு', en: 'Starting / Germination', hi: 'बुवाई व अंकुरण' },
        activities: { ta: 'விதை நேர்த்தி செய்து மணல் கலந்த நிலத்தில் விதைக்கவும்.', en: 'Sow treated kernels at optimal depth.', hi: 'बीज उपचार कर सही गहराई पर बोएं।' },
        fertilizer: { ta: 'ஜிப்சம்/அடி உரம் + ரைசோபியம்.', en: 'Basal fertilizer + Rhizobium inoculation.', hi: 'आधार उर्वरक + राइजोबियम।' },
        irrigation: { ta: 'விதைப்புக்குப் பின் லேசான உயிர் தண்ணீர்.', en: 'Light irrigation after sowing.', hi: 'बुवाई के बाद हल्का पानी।' },
        diseaseCheck: { ta: 'கழுத்து அழுகல் ஆய்வு.', en: 'Watch for collar rot.', hi: 'कॉलर रॉट जांचें।' },
        treatmentNote: { ta: 'விதைப்பதற்கு முன் விதை நேர்த்தி முக்கியம்.', en: 'Bio-fungicide seed treatment helps prevent rot.', hi: 'जैव बीज उपचार लाभदायक।' },
      },
      {
        key: 'early', startDay: 13, endDay: 28,
        title: { ta: 'ஆரம்ப வளர்ச்சி', en: 'Early Growth', hi: 'प्रारंभिक वृद्धि' },
        activities: { ta: 'முதல் களை எடுத்து இடைவெளியை சரிபார்க்கவும்.', en: 'First inter-cultivation and gap check.', hi: 'पहली निराई और पौध संख्या जांचें।' },
        fertilizer: { ta: 'தேவையான அளவு நுண்ணூட்டம்.', en: 'Check for iron chlorosis on calcareous soil.', hi: 'लौह कमी के लक्षण देखें।' },
        irrigation: { ta: '7–10 நாளுக்கு ஒருமுறை.', en: 'Irrigate every 7–10 days.', hi: 'हर 7–10 दिन में।' },
        diseaseCheck: { ta: 'இலைச் சுருட்டு புழு ஆய்வு.', en: 'Scout for leaf miner.', hi: 'पत्ती सुरंगक जांचें।' },
        treatmentNote: { ta: 'மஞ்சள்/இனக்கவர்ச்சி பொறி.', en: 'Use light/pheromone traps.', hi: 'ट्रैप का उपयोग करें।' },
      },
      {
        key: 'vegetative', startDay: 29, endDay: 45,
        title: { ta: 'தாவர வளர்ச்சி', en: 'Vegetative Stage', hi: 'वनस्पति वृद्धि' },
        activities: { ta: 'இரண்டாவது களை எடுத்து, மண் மெல்லியதாக்கவும்.', en: 'Second weeding to keep soil loose for pegs.', hi: 'मिट्टी को भुरभुरा रखने के लिए गुड़ाई।' },
        fertilizer: { ta: 'ஜிப்சம் இடத் தயாராகவும் (பூக்கும் தருணத்திற்கு).', en: 'Prepare gypsum application for flowering stage.', hi: 'फूल अवस्था हेतु जिप्सम तैयार रखें।' },
        irrigation: { ta: 'பூ பூக்கும் முன் மிதமான நீர்.', en: 'Keep soil moderately moist.', hi: 'मध्यम नमी रखें।' },
        diseaseCheck: { ta: 'டிக்கா இலைப்புள்ளி நோய் ஆய்வு.', en: 'Watch lower leaves for early tikka leaf spot.', hi: 'टिक्का पत्ती धब्बा जांचें।' },
        treatmentNote: { ta: 'தேவைப்படின் வேளாண் அலுவலர் ஆலோசனை.', en: 'Consult local agri officer if spots spread.', hi: 'फैलने पर कृषि अधिकारी से सलाह।' },
      },
      {
        key: 'flowering', startDay: 46, endDay: 68,
        title: { ta: 'பூக்கும் மற்றும் விழுது இறங்கும் பருவம்', en: 'Flowering & Pegging', hi: 'फूल व सुई बनना' },
        activities: { ta: 'ஜிப்சம் இட்டு மண் அணைக்கவும்; களை எடுப்பதை நிறுத்தவும்.', en: 'Apply gypsum and earth up; avoid disturbing pegs.', hi: 'जिप्सम देकर मिट्टी चढ़ाएं; जुताई बंद करें।' },
        fertilizer: { ta: 'கால்சியம் மற்றும் கந்தக சத்துக்காக ஜிப்சம்.', en: 'Gypsum provides calcium for pod filling.', hi: 'फल भराव हेतु जिप्सम।' },
        irrigation: { ta: 'மிக முக்கிய பாசனக் காலம்!', en: 'Critical moisture phase for peg penetration.', hi: 'सुई धंसने हेतु महत्वपूर्ण सिंचाई।' },
        diseaseCheck: { ta: 'துரு நோய் (Rust) மற்றும் புரொடீனியா புழு.', en: 'Check for rust pustules and tobacco caterpillar.', hi: 'रस्ट रोग और इल्ली की जांच।' },
        treatmentNote: { ta: 'லேபிள் வழிகாட்டுதலுடன் பாதுகாப்பு நடவடிக்கை.', en: 'Use label-verified measures only.', hi: 'लेबल निर्देश अनुसार उपाय।' },
      },
      {
        key: 'fruiting', startDay: 69, endDay: 95,
        title: { ta: 'காய் பிடித்து முதிரும் பருவம்', en: 'Pod Development', hi: 'फली विकास' },
        activities: { ta: 'வேர்ப்பகுதியில் உள்ள காய்களை பரிசோதிக்கவும்.', en: 'Sample a few pods to track maturity.', hi: 'परिपक्वता जांच हेतु कुछ फलियां देखें।' },
        fertilizer: { ta: 'தேவையில்லை.', en: 'None needed.', hi: 'आवश्यक नहीं।' },
        irrigation: { ta: 'மண் கடினமாகாமல் அளவாக நீர்.', en: 'Moderate irrigation; stop ~10 days pre-harvest.', hi: 'हल्की नमी; कटाई से 10 दिन पूर्व बंद।' },
        diseaseCheck: { ta: 'வேர் அழுகல் மற்றும் எலி தொல்லை.', en: 'Monitor root rot and rodent damage.', hi: 'जड़ सड़न और चूहों से बचाव।' },
        treatmentNote: { ta: 'மழைத் தேக்கம் வராமல் பார்க்கவும்.', en: 'Prevent water stagnation.', hi: 'जलभराव न होने दें।' },
      },
      {
        key: 'harvest', startDay: 96, endDay: 110,
        title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'कटाई अवस्था' },
        activities: { ta: 'காய் ஓட்டின் உள்புறம் கரும்பழுப்பு நிறமானதும் பிடுங்கி உலர்த்தவும்.', en: 'Pull pods when inner shell darkens; sun-dry pods.', hi: 'छिलके का भीतर गहरा होने पर उखाड़कर सुखाएं।' },
        fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' },
        irrigation: { ta: 'பிடுங்குவதற்கு முன் லேசான ஈரம் இருந்தால் எளிதாகும்.', en: 'Very light soil moisture eases pulling.', hi: 'हल्की नमी से उखाड़ना आसान।' },
        diseaseCheck: { ta: 'அஃப்ளாடாக்சின் தடுக்க முழுமையாக உலர்த்தவும்.', en: 'Dry thoroughly to avoid aflatoxin mold.', hi: 'फफूंद रोकने को अच्छे से सुखाएं।' },
        treatmentNote: { ta: 'உலர் இடத்தில் சேமிக்கவும்.', en: 'Store below 9% moisture.', hi: 'सूखे स्थान पर भंडारण।' },
      },
    ],
  },
  cotton: {
    key: 'cotton',
    label: { ta: 'பருத்தி', en: 'Cotton', hi: 'कपास' },
    totalDays: 155,
    sampleVariety: 'MCU-5 / Suraj',
    stages: [
      { key: 'starting', startDay: 0, endDay: 15, title: { ta: 'விதைப்பு', en: 'Starting / Germination', hi: 'बुवाई व अंकुरण' }, activities: { ta: 'ஆழம் மற்றும் இடைவெளி பராமரித்து விதைக்கவும்.', en: 'Sow at uniform spacing and depth.', hi: 'समान दूरी पर बुवाई।' }, fertilizer: { ta: 'அடி உரம்.', en: 'Basal fertilizer.', hi: 'आधार उर्वरक।' }, irrigation: { ta: 'முளைப்பு நீர்.', en: 'Germination irrigation.', hi: 'अंकुरण सिंचाई।' }, diseaseCheck: { ta: 'நாற்று அழுகல்.', en: 'Check emergence uniformity.', hi: 'अंकुरण जांच।' }, treatmentNote: { ta: 'முளைப்பு திறன் சரிபார்க்கவும்.', en: 'Gap fill weak spots.', hi: 'खाली स्थान भरें।' } },
      { key: 'early', startDay: 16, endDay: 40, title: { ta: 'ஆரம்ப வளர்ச்சி', en: 'Early Growth', hi: 'प्रारंभिक वृद्धि' }, activities: { ta: 'களை எடுத்து மண் இளக்கவும்.', en: 'Weeding and thinning.', hi: 'निराई और छंटाई।' }, fertilizer: { ta: 'தழைச்சத்து முதல் தவணை.', en: 'First N split.', hi: 'नाइट्रोजन पहली खुराक।' }, irrigation: { ta: '8–10 நாளுக்கு ஒருமுறை.', en: 'Every 8–10 days.', hi: 'हर 8–10 दिन।' }, diseaseCheck: { ta: 'தத்துப்பூச்சி / அசுவினி.', en: 'Monitor aphids and jassids.', hi: 'माहू व जेसिड जांच।' }, treatmentNote: { ta: 'வேப்பெண்ணெய் தெளிப்பு.', en: 'Neem-based preventive spray.', hi: 'नीम छिड़काव।' } },
      { key: 'vegetative', startDay: 41, endDay: 70, title: { ta: 'தாவர வளர்ச்சி', en: 'Vegetative Stage', hi: 'वनस्पति वृद्धि' }, activities: { ta: 'மண் அணைத்தல் மற்றும் கிளை வளர்ச்சி ஆய்வு.', en: 'Earthing up and canopy monitoring.', hi: 'मिट्टी चढ़ाना।' }, fertilizer: { ta: 'மேலுரம் + மெக்னீசியம்.', en: 'Top-dress NPK + Mg.', hi: 'टॉप ड्रेसिंग।' }, irrigation: { ta: 'சீரான ஈரம்.', en: 'Moderate irrigation.', hi: 'मध्यम सिंचाई।' }, diseaseCheck: { ta: 'வெள்ளை ஈ / செம்பேன்.', en: 'Check leaf curl and whiteflies.', hi: 'सफेद मक्खी जांच।' }, treatmentNote: { ta: 'மஞ்சள் ஒட்டும் பொறிகள்.', en: 'Use sticky traps.', hi: 'चिपचिपे ट्रैप।' } },
      { key: 'flowering', startDay: 71, endDay: 105, title: { ta: 'பூக்கும் மற்றும் சப்பை பிடிப்பு', en: 'Square & Flowering', hi: 'फूल व कलियां' }, activities: { ta: 'பூ மற்றும் சப்பை உதிர்வதை தடுக்கவும்.', en: 'Avoid water stress to hold squares.', hi: 'नमी की कमी से बचें।' }, fertilizer: { ta: 'பொட்டாஷ் & போரான்.', en: 'K & foliar boron guidance.', hi: 'पोटाश व बोरॉन।' }, irrigation: { ta: 'முக்கிய பாசனம்.', en: 'Critical irrigation window.', hi: 'महत्वपूर्ण सिंचाई।' }, diseaseCheck: { ta: 'காய்ப்புழு (Bollworm) கண்காணிப்பு.', en: 'Monitor pheromone traps for bollworms.', hi: 'गुलाबी सुंडी ट्रैप जांचें।' }, treatmentNote: { ta: 'வேளாண் ஆலோசனைப்படி நடவடிக்கை.', en: 'Follow threshold-based guidance.', hi: 'सीमा के अनुसार उपचार।' } },
      { key: 'fruiting', startDay: 106, endDay: 135, title: { ta: 'காய் வெடிக்கும் முன் வளர்ச்சி', en: 'Boll Development', hi: 'टिंडा विकास' }, activities: { ta: 'காய்கள் ஆரோக்கியமாக முதிர்ச்சியடைய கண்காணிப்பு.', en: 'Support boll maturation and airflow.', hi: 'टिंडों के विकास पर ध्यान।' }, fertilizer: { ta: 'மிதமான பொட்டாஷ்.', en: 'Light K support.', hi: 'हल्का पोटाश।' }, irrigation: { ta: 'காய் வெடிக்கும் போது குறைக்கவும்.', en: 'Taper irrigation as bolls crack.', hi: 'खिलते समय पानी कम।' }, diseaseCheck: { ta: 'காய் அழுகல் ஆய்வு.', en: 'Check for boll rot.', hi: 'टिंडा सड़न जांच।' }, treatmentNote: { ta: 'தேவையான இலைக் காற்றோட்டம்.', en: 'Keep lower canopy airy.', hi: 'हवा का प्रवाह रखें।' } },
      { key: 'harvest', startDay: 136, endDay: 155, title: { ta: 'பருத்தி எடுப்பு', en: 'Harvest / Picking', hi: 'चुगाई अवस्था' }, activities: { ta: 'வெடித்த பஞ்சை ஈரம் காய்ந்த பின் சுத்தமாக எடுக்கவும்.', en: 'Pick clean dry cotton in morning after dew dries.', hi: 'ओस सूखने के बाद साफ चुगाई करें।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' }, irrigation: { ta: 'நிறுத்தவும்.', en: 'Stop irrigation.', hi: 'बंद रखें।' }, diseaseCheck: { ta: 'பூச்சியடித்த பஞ்சை தனியாக பிரிக்கவும்.', en: 'Separate stained cotton.', hi: 'खराब कपास अलग रखें।' }, treatmentNote: { ta: 'உலர் அறையில் சேமிக்கவும்.', en: 'Store dry and clean.', hi: 'सूखा भंडारण करें।' } },
    ],
  },
  onion: {
    key: 'onion',
    label: { ta: 'வெங்காயம்', en: 'Onion', hi: 'प्याज' },
    totalDays: 95,
    sampleVariety: 'CO-4 / Aggregatum',
    stages: [
      { key: 'starting', startDay: 0, endDay: 12, title: { ta: 'நடவு / விதைப்பு', en: 'Starting Stage', hi: 'रोपाई / बुवाई' }, activities: { ta: 'சின்ன வெங்காயம் அல்லது நாற்றுகளை மேட்டுப்பாத்தியில் நடவு செய்யவும்.', en: 'Plant bulbs or seedlings on raised beds.', hi: 'उठी क्यारी में रोपाई।' }, fertilizer: { ta: 'அடி உரம் + தொழுஉரம்.', en: 'Basal FYM + NPK.', hi: 'आधार खाद।' }, irrigation: { ta: 'லேசான உயிர் தண்ணீர்.', en: 'Light establishing water.', hi: 'हल्का पानी।' }, diseaseCheck: { ta: 'அழுகல் நோய்.', en: 'Check for rot.', hi: 'सड़न जांच।' }, treatmentNote: { ta: 'வடிகால் சரிபார்க்கவும்.', en: 'Ensure drainage.', hi: 'जल निकासी रखें।' } },
      { key: 'early', startDay: 13, endDay: 28, title: { ta: 'ஆரம்ப வளர்ச்சி', en: 'Early Growth', hi: 'प्रारंभिक वृद्धि' }, activities: { ta: 'முதல் களை எடுத்து இடைவெளி பராமரிக்கவும்.', en: 'First hand weeding.', hi: 'पहली निराई।' }, fertilizer: { ta: 'கந்தகம் / தழைச்சத்து.', en: 'Sulfur + N starter.', hi: 'सल्फर + नाइट्रोजन।' }, irrigation: { ta: '5 நாளுக்கு ஒருமுறை.', en: 'Every 5 days.', hi: 'हर 5 दिन।' }, diseaseCheck: { ta: 'இலைப்பேன் (Thrips).', en: 'Watch silvery streaks (thrips).', hi: 'थ्रिप्स कीट जांच।' }, treatmentNote: { ta: 'நீல ஒட்டும் பொறி.', en: 'Blue sticky traps.', hi: 'नीले ट्रैप।' } },
      { key: 'vegetative', startDay: 29, endDay: 50, title: { ta: 'தழை வளர்ச்சி', en: 'Vegetative Stage', hi: 'वनस्पति वृद्धि' }, activities: { ta: 'இரண்டாவது களை எடுத்தல்.', en: 'Second weeding.', hi: 'दूसरी निराई।' }, fertilizer: { ta: 'மேலுரம் தழைச்சத்து.', en: 'Split nitrogen.', hi: 'नाइट्रोजन खुराक।' }, irrigation: { ta: '6 நாளுக்கு ஒருமுறை.', en: 'Every 6 days.', hi: 'हर 6 दिन।' }, diseaseCheck: { ta: 'ஊதா புள்ளி நோய் (Purple blotch).', en: 'Inspect leaves for purple lesions.', hi: 'बैंगनी धब्बा जांच।' }, treatmentNote: { ta: 'இலைகளில் நீர் தேங்காமல் தவிர்க்கவும்.', en: 'Avoid wet foliage overnight.', hi: 'पत्तों को गीला न छोड़ें।' } },
      { key: 'flowering', startDay: 51, endDay: 68, title: { ta: 'பூக்கும் / கிழங்கு தொடக்கம்', en: 'Bulb Initiation', hi: 'कंद शुरुआत' }, activities: { ta: 'பூந்தண்டு வந்தால் கிள்ளி நீக்கவும்.', en: 'Remove flower stalks if appearing.', hi: 'फूल डंडी दिखे तो हटाएं।' }, fertilizer: { ta: 'பொட்டாஷ் & நுண்ணூட்டம்.', en: 'Potassium support.', hi: 'पोटाश पोषण।' }, irrigation: { ta: 'சீரான ஈரம்.', en: 'Even light irrigation.', hi: 'समान हल्का पानी।' }, diseaseCheck: { ta: 'இலை கருகல் ஆய்வு.', en: 'Monitor tip burn & blight.', hi: 'झुलसा जांच।' }, treatmentNote: { ta: 'லேபிள் வழிகாட்டுதல்.', en: 'Follow label advice.', hi: 'लेबल सलाह लें।' } },
      { key: 'fruiting', startDay: 69, endDay: 85, title: { ta: 'கிழங்கு பெருக்கும் பருவம்', en: 'Bulb Development', hi: 'कंद विकास' }, activities: { ta: 'வெங்காயத் திரட்சியை கண்காணிக்கவும்.', en: 'Track bulb sizing; stop nitrogen.', hi: 'नाइट्रोजन बंद करें, आकार देखें।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None needed.', hi: 'आवश्यक नहीं।' }, irrigation: { ta: 'அறுவடைக்கு 10 நாள் முன் நிறுத்தவும்.', en: 'Stop irrigation 10 days pre-harvest.', hi: 'कटाई से 10 दिन पहले बंद।' }, diseaseCheck: { ta: 'அடி அழுகல் ஆய்வு.', en: 'Check basal rot.', hi: 'जड़ सड़न जांच।' }, treatmentNote: { ta: 'மண் காய்ந்து வரட்டும்.', en: 'Allow curing in soil.', hi: 'मिट्टी सूखने दें।' } },
      { key: 'harvest', startDay: 86, endDay: 95, title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'कटाई अवस्था' }, activities: { ta: 'தாள்கள் சாய்ந்ததும் தோண்டி நிழலில் உலர்த்தவும்.', en: 'Harvest when tops fall; cure in shade.', hi: 'पत्तियां झुकने पर निकालकर छांव में सुखाएं।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' }, irrigation: { ta: 'நிறுத்தவும்.', en: 'Keep dry.', hi: 'सूखा रखें।' }, diseaseCheck: { ta: 'கழுத்து அழுகல் நீக்கவும்.', en: 'Discard soft bulbs.', hi: 'नरम प्याज हटाएं।' }, treatmentNote: { ta: 'காற்றோட்டமான பட்டறையில் சேமிக்கவும்.', en: 'Store in ventilated racks.', hi: 'हवादार स्थान पर रखें।' } },
    ],
  },
  turmeric: {
    key: 'turmeric',
    label: { ta: 'மஞ்சள்', en: 'Turmeric', hi: 'हल्दी' },
    totalDays: 255,
    sampleVariety: 'Erode Local / BSR-2',
    stages: [
      { key: 'starting', startDay: 0, endDay: 30, title: { ta: 'கிழங்கு நடவு & முளைப்பு', en: 'Starting / Sprouting', hi: 'अंकुरण अवस्था' }, activities: { ta: 'விதை கிழங்கு நடவு செய்து மூடாக்கு இடவும்.', en: 'Plant rhizomes and apply leaf mulch.', hi: 'कंद बोकर पलवार (मल्चिंग) करें।' }, fertilizer: { ta: 'அடி தொழுஉரம்.', en: 'FYM basal dose.', hi: 'गोबर की खाद।' }, irrigation: { ta: '7 நாளுக்கு ஒருமுறை.', en: 'Weekly light water.', hi: 'साप्ताहिक हल्की सिंचाई।' }, diseaseCheck: { ta: 'கிழங்கு அழுகல்.', en: 'Check rhizome rot.', hi: 'कंद सड़न जांच।' }, treatmentNote: { ta: 'வடிகால் மேம்படுத்தவும்.', en: 'Maintain drainage.', hi: 'जल निकासी रखें।' } },
      { key: 'early', startDay: 31, endDay: 75, title: { ta: 'ஆரம்ப வளர்ச்சி', en: 'Early Growth', hi: 'प्रारंभिक वृद्धि' }, activities: { ta: 'களை எடுத்து முதல் மண் அணைப்பு செய்யவும்.', en: 'Weeding and light earthing up.', hi: 'निराई व मिट्टी चढ़ाना।' }, fertilizer: { ta: 'முதல் மேலுரம்.', en: 'First split NPK.', hi: 'पहली टॉप ड्रेसिंग।' }, irrigation: { ta: '8–10 நாளுக்கு ஒருமுறை.', en: 'Every 8–10 days.', hi: 'हर 8–10 दिन।' }, diseaseCheck: { ta: 'இலைப்புள்ளி நோய்.', en: 'Check leaf spot.', hi: 'पत्ती धब्बा जांच।' }, treatmentNote: { ta: 'வேப்பம் புண்ணாக்கு இடலாம்.', en: 'Neem cake application.', hi: 'नीम खली का प्रयोग।' } },
      { key: 'vegetative', startDay: 76, endDay: 135, title: { ta: 'தாவர வளர்ச்சி', en: 'Vegetative Stage', hi: 'वनस्पति वृद्धि' }, activities: { ta: 'இரண்டாம் மூடாக்கு மற்றும் மண் அணைத்தல்.', en: 'Second mulching and earthing up.', hi: 'दूसरी मल्चिंग।' }, fertilizer: { ta: 'தழை, பொட்டாஷ் மேலுரம்.', en: 'N & K split + micronutrients.', hi: 'एन व के खुराक।' }, irrigation: { ta: 'மண் ஈரம் காக்கவும்.', en: 'Keep soil moist.', hi: 'नमी बनाए रखें।' }, diseaseCheck: { ta: 'தண்டு துளைப்பான் / இலை கருகல்.', en: 'Watch shoot borer & blight.', hi: 'तना छेदक व झुलसा।' }, treatmentNote: { ta: 'ஆலோசனைப்படி உயிரியல் கட்டுப்பாடு.', en: 'Use bio-control where suitable.', hi: 'जैविक नियंत्रण अपनाएं।' } },
      { key: 'flowering', startDay: 136, endDay: 185, title: { ta: 'கிழங்கு உருவாதல் / பூக்கும் பருவம்', en: 'Rhizome Initiation', hi: 'कंद विकास प्रारंभ' }, activities: { ta: 'பக்கக் கிழங்குகள் வளர மண்ணை இளக்கமாக வைக்கவும்.', en: 'Keep ridges covered for rhizome expansion.', hi: 'कंद बढ़ने हेतु मेड़ ढकें।' }, fertilizer: { ta: 'இறுதி மேலுரம் (பொட்டாஷ்).', en: 'Final K split dose.', hi: 'अंतिम पोटाश खुराक।' }, irrigation: { ta: '10 நாளுக்கு ஒருமுறை.', en: 'Every 10 days.', hi: 'हर 10 दिन।' }, diseaseCheck: { ta: 'கிழங்கு அழுகல் கண்காணிப்பு.', en: 'Inspect base for yellowing/rot.', hi: 'पीलापन व सड़न जांच।' }, treatmentNote: { ta: 'தேங்கி நிற்கும் நீரை வடிக்கவும்.', en: 'Avoid waterlogging.', hi: 'जलभराव रोकें।' } },
      { key: 'fruiting', startDay: 186, endDay: 230, title: { ta: 'கிழங்கு முதிரும் பருவம்', en: 'Rhizome Maturation', hi: 'कंद परिपक्वता' }, activities: { ta: 'இலைகள் மஞ்சளாகத் தொடங்குவதை கண்காணிக்கவும்.', en: 'Observe natural yellowing of foliage.', hi: 'पत्तियों का प्राकृतिक पीलापन देखें।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' }, irrigation: { ta: 'அறுவடைக்கு 20 நாள் முன் குறைக்கவும்.', en: 'Reduce irrigation before harvest.', hi: 'कटाई से पहले कम करें।' }, diseaseCheck: { ta: 'சேமிப்பு கிழங்கு பாதுகாப்பு.', en: 'Inspect rhizome firmness.', hi: 'कंद मजबूती जांच।' }, treatmentNote: { ta: 'அறுவடைக்கு தயாராகவும்.', en: 'Prepare curing yard.', hi: 'सुखाने की जगह तैयार रखें।' } },
      { key: 'harvest', startDay: 231, endDay: 255, title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'कटाई अवस्था' }, activities: { ta: 'இலைகள் காய்ந்ததும் தோண்டி, வேக வைத்து உலர்த்தவும்.', en: 'Dig mature rhizomes, boil/steam and sun-dry.', hi: 'कंद खोदकर उबालें व धूप में सुखाएं।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' }, irrigation: { ta: 'நிறுத்தவும்.', en: 'Stop water.', hi: 'बंद रखें।' }, diseaseCheck: { ta: 'ஈரமின்றி உலர்த்தி தரம் பிரிக்கவும்.', en: 'Dry until snapping cleanly.', hi: 'पूर्णतः सूखने पर रखें।' }, treatmentNote: { ta: 'சுத்தமான சாக்குகளில் சேமிக்கவும்.', en: 'Store in dry bags.', hi: 'सूखे बोरों में।' } },
    ],
  },
  banana: {
    key: 'banana',
    label: { ta: 'வாழை', en: 'Banana', hi: 'केला' },
    totalDays: 315,
    sampleVariety: 'Grand Naine (G9) / Poovan',
    stages: [
      { key: 'starting', startDay: 0, endDay: 30, title: { ta: 'நடவு மற்றும் வேர்பிடிப்பு', en: 'Starting / Planting', hi: 'रोपाई अवस्था' }, activities: { ta: 'திசு வளர்ப்பு/கன்று நடவு செய்து மூடாக்கு இடவும்.', en: 'Plant suckers/tissue culture plants cleanly.', hi: 'पौध रोपण और हल्की मल्चिंग।' }, fertilizer: { ta: 'அடி தொழுஉரம்.', en: 'Basal FYM.', hi: 'गोबर की खाद।' }, irrigation: { ta: 'நடவு நீர் + சீரான ஈரம்.', en: 'Regular light drip.', hi: 'नियमित हल्की टपक सिंचाई।' }, diseaseCheck: { ta: 'கிழங்கு கூன்வண்டு ஆய்வு.', en: 'Monitor corm weevil.', hi: 'कंद घुन की जांच।' }, treatmentNote: { ta: 'சுத்தமான கன்றுகள் முக்கியம்.', en: 'Use healthy planting material.', hi: 'स्वस्थ पौध चुनें।' } },
      { key: 'early', startDay: 31, endDay: 90, title: { ta: 'ஆரம்ப வளர்ச்சி', en: 'Early Growth', hi: 'प्रारंभिक वृद्धि' }, activities: { ta: 'பக்கக் கன்றுகளை நீக்கி களை எடுக்கவும்.', en: 'De-suckering and basin weeding.', hi: 'अतिरिक्त कल्ले व खरपतवार हटाएं।' }, fertilizer: { ta: 'தழை + பொட்டாஷ் தவணை.', en: 'Split NPK fertigation.', hi: 'विभाजित एनपीके पोषण।' }, irrigation: { ta: 'தொடர் சொட்டு நீர்.', en: 'Consistent moisture.', hi: 'समान नमी।' }, diseaseCheck: { ta: 'சிகடோகா இலைப்புள்ளி.', en: 'Watch Sigatoka leaf spots.', hi: 'सिगाटोका पत्ती धब्बा।' }, treatmentNote: { ta: 'காய்ந்த இலைகளை வெட்டி அகற்றவும்.', en: 'Remove severely spotted dry leaves.', hi: 'सूखी रोगग्रस्त पत्तियां काटें।' } },
      { key: 'vegetative', startDay: 91, endDay: 180, title: { ta: 'தாவர வளர்ச்சி', en: 'Vegetative Growth', hi: 'वनस्पति वृद्धि' }, activities: { ta: 'முட்டுக் கொடுத்து, காற்றுப் பாதுகாப்பை பராமரிக்கவும்.', en: 'Ensure good root support and desuckering.', hi: 'सही सहारा और कल्ले हटाना।' }, fertilizer: { ta: 'பொட்டாஷ் & நுண்ணூட்டம்.', en: 'Balanced N-K splits.', hi: 'एन-के संतुलन।' }, irrigation: { ta: 'தினசரி தேவைக்கேற்ப சொட்டு நீர்.', en: 'Match irrigation to heat.', hi: 'गर्मी अनुसार सिंचाई।' }, diseaseCheck: { ta: 'பனாமா வாடல் நோய்.', en: 'Check yellowing leaf margins.', hi: 'पनामा विल्ट जांच।' }, treatmentNote: { ta: 'வடிகால் சிறப்பாக இருக்கட்டும்.', en: 'Good drainage is vital.', hi: 'जल निकासी ठीक रखें।' } },
      { key: 'flowering', startDay: 181, endDay: 225, title: { ta: 'குலை தள்ளும் பருவம்', en: 'Bunch Emergence / Flowering', hi: 'फूल / घौद निकलना' }, activities: { ta: 'குலை வெளிவந்தவுடன் வாழைப்பூ கழித்து கம்பு ஊன்றவும்.', en: 'Prop plants with poles; remove male bud after hands open.', hi: 'बांस का सहारा दें; नर फूल हटाएं।' }, fertilizer: { ta: 'காயின் எடைக்கு பொட்டாஷ்.', en: 'Potassium-rich nutrition.', hi: 'पोटाश पोषण।' }, irrigation: { ta: 'தண்ணீர் தட்டுப்பாடு தவிர்க்கவும்.', en: 'Critical water period.', hi: 'नमी बहुत आवश्यक।' }, diseaseCheck: { ta: 'இலை வண்டு / அசுவினி.', en: 'Monitor bunch pests.', hi: 'कीट निगरानी।' }, treatmentNote: { ta: 'குலை உறை (Bunch cover) போடலாம்.', en: 'Consider blue bunch sleeves.', hi: 'घौद कवर लगा सकते हैं।' } },
      { key: 'fruiting', startDay: 226, endDay: 290, title: { ta: 'காய் வளர்ச்சிப் பருவம்', en: 'Bunch Development', hi: 'फल विकास' }, activities: { ta: 'குலையின் எடையை தாங்க சணல் கட்டி பாதுகாக்கவும்.', en: 'Support heavy bunches against wind.', hi: 'हवा से बचाने हेतु सहारा दें।' }, fertilizer: { ta: 'இறுதி மிதமான பொட்டாஷ்.', en: 'Finish K schedule.', hi: 'पोटाश पूरा करें।' }, irrigation: { ta: 'சீரான ஈரம்.', en: 'Steady drip.', hi: 'नियमित सिंचाई।' }, diseaseCheck: { ta: 'பழப்புள்ளி ஆய்வு.', en: 'Watch fruit freckle/scars.', hi: 'फल धब्बा जांच।' }, treatmentNote: { ta: 'பாதுகாப்பு காலம் பின்பற்றவும்.', en: 'Keep clean field.', hi: 'खेत साफ रखें।' } },
      { key: 'harvest', startDay: 291, endDay: 315, title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'कटाई अवस्था' }, activities: { ta: 'காயின் விளிம்புகள் உருண்டையாக மாறியதும் வெட்டவும்.', en: 'Harvest when ridges round out.', hi: 'धारियां गोल होने पर कटाई करें।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' }, irrigation: { ta: 'குறைக்கவும்.', en: 'Light only.', hi: 'कम करें।' }, diseaseCheck: { ta: 'காயம் படாமல் கையாளவும்.', en: 'Handle bunches gently.', hi: 'सावधानी से संभालें।' }, treatmentNote: { ta: 'நிழலில் வைத்து தரம் பிரிக்கவும்.', en: 'Keep shaded after cut.', hi: 'छांव में रखें।' } },
    ],
  },
  sugarcane: {
    key: 'sugarcane',
    label: { ta: 'கரும்பு', en: 'Sugarcane', hi: 'गन्ना' },
    totalDays: 345,
    sampleVariety: 'CO-86032',
    stages: [
      { key: 'starting', startDay: 0, endDay: 45, title: { ta: 'நடவு மற்றும் முளைப்பு', en: 'Starting / Germination', hi: 'अंकुरण अवस्था' }, activities: { ta: 'விதைக் கரணை நடவு மற்றும் ஈரப்பதம் பராமரிப்பு.', en: 'Plant healthy setts and maintain moisture.', hi: 'स्वस्थ गन्ना टुकड़े बोएं।' }, fertilizer: { ta: 'அடி உரம் + மணிச்சத்து.', en: 'Basal FYM + P.', hi: 'आधार खाद।' }, irrigation: { ta: '5–7 நாளுக்கு ஒருமுறை.', en: 'Every 5–7 days.', hi: 'हर 5–7 दिन।' }, diseaseCheck: { ta: 'செவ்வழுகல் (Red rot).', en: 'Watch sett rot.', hi: 'लाल सड़न जांच।' }, treatmentNote: { ta: 'நல்ல வடிகால் அவசியம்.', en: 'Ensure drainage.', hi: 'जल निकासी रखें।' } },
      { key: 'early', startDay: 46, endDay: 110, title: { ta: 'தூர் கட்டும் பருவம்', en: 'Early / Tillering', hi: 'कल्ले फूटने की अवस्था' }, activities: { ta: 'களை எடுத்து, முதல் மண் அணைப்பு.', en: 'Weeding and light earthing up.', hi: 'निराई व हल्की मिट्टी चढ़ाना।' }, fertilizer: { ta: 'மேலுரம் தழைச்சத்து.', en: 'Split nitrogen doses.', hi: 'नाइट्रोजन खुराक।' }, irrigation: { ta: '7–8 நாளுக்கு ஒருமுறை.', en: 'Every 7–8 days.', hi: 'हर 7–8 दिन।' }, diseaseCheck: { ta: 'தண்டு துளைப்பான் (ESB).', en: 'Monitor early shoot borer.', hi: 'अंकुर छेदक जांच।' }, treatmentNote: { ta: 'இனக்கவர்ச்சி பொறி / களை நீக்கம்.', en: 'Trash mulching reduces borer.', hi: 'पलवार से कीट नियंत्रण।' } },
      { key: 'vegetative', startDay: 111, endDay: 210, title: { ta: 'வளர்ச்சிப் பருவம்', en: 'Grand Growth', hi: 'मुख्य वृद्धि अवस्था' }, activities: { ta: 'சோகை உரித்தல் மற்றும் மண் அணைத்தல்.', en: 'Detrashing dry leaves and earthing up.', hi: 'सूखी पत्तियां हटाना व मिट्टी चढ़ाना।' }, fertilizer: { ta: 'இறுதி மேலுரம் (N + K).', en: 'Final N + K split.', hi: 'अंतिम एन + के।' }, irrigation: { ta: 'சீரான நீர் தேவை.', en: 'High water demand phase.', hi: 'अधिक पानी की मांग।' }, diseaseCheck: { ta: 'இடைக்கணு புழு ஆய்வு.', en: 'Watch internode borer.', hi: 'अंतरगांठ छेदक।' }, treatmentNote: { ta: 'காற்றோட்டத்திற்கு சோகை உரித்தல்.', en: 'Detrashing keeps pests low.', hi: 'हवा का प्रवाह रखें।' } },
      { key: 'flowering', startDay: 211, endDay: 270, title: { ta: 'முதிர்ச்சி தொடக்கம் / விட்டம் கட்டுதல்', en: 'Maturation Begins', hi: 'परिपक्वता प्रारंभ' }, activities: { ta: 'சாய்ந்து விழாமல் கரும்பை சேர்த்துக் கட்டவும்.', en: 'Propping / tying canes against lodging.', hi: 'गिरने से रोकने को बांधें।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'Stop N fertilizer.', hi: 'नाइट्रोजन बंद करें।' }, irrigation: { ta: '10–12 நாளுக்கு ஒருமுறை.', en: 'Stretch irrigation interval.', hi: 'सिंचाई अंतराल बढ़ाएं।' }, diseaseCheck: { ta: 'சாறு உறிஞ்சும் பூச்சிகள்.', en: 'Monitor woolly aphid.', hi: 'वूली माहू जांच।' }, treatmentNote: { ta: 'தோட்டத்தை சுத்தமாக வைத்திருக்கவும்.', en: 'Maintain airflow.', hi: 'खेत साफ रखें।' } },
      { key: 'fruiting', startDay: 271, endDay: 325, title: { ta: 'சர்க்கரை சேரும் பருவம்', en: 'Sugar Ripening', hi: 'शर्करा संचय अवस्था' }, activities: { ta: 'இனிப்புச் சத்து (Brix) அதிகரிக்க நீரை குறைக்கவும்.', en: 'Test Brix levels; reduce irrigation.', hi: 'ब्रिक्स जांच करें; पानी कम करें।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' }, irrigation: { ta: 'அறுவடைக்கு 15 நாள் முன் நிறுத்தவும்.', en: 'Stop 15 days pre-harvest.', hi: 'कटाई से 15 दिन पहले बंद।' }, diseaseCheck: { ta: 'எலி சேதம் கட்டுப்பாடு.', en: 'Check rodent damage.', hi: 'चूहों से सुरक्षा।' }, treatmentNote: { ta: 'அறுவடை ஆலை திட்டமிடவும்.', en: 'Schedule mill delivery.', hi: 'मिल आपूर्ति तय करें।' } },
      { key: 'harvest', startDay: 326, endDay: 345, title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'कटाई अवस्था' }, activities: { ta: 'தரை மட்டத்திற்கு அறுவடை செய்து விரைவில் ஆலைக்கு அனுப்பவும்.', en: 'Cut close to ground; crush promptly.', hi: 'जमीन के पास काटें और जल्दी भेजें।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' }, irrigation: { ta: 'நிறுத்தவும்.', en: 'Dry field.', hi: 'सूखा खेत।' }, diseaseCheck: { ta: 'தரமான சுத்தமான கரும்புகள்.', en: 'Send fresh clean canes.', hi: 'ताजा साफ गन्ना भेजें।' }, treatmentNote: { ta: 'மறுதாம்புக்கு ஈரம் காக்கலாம்.', en: 'Manage trash if ratooning.', hi: 'पेड़ी के लिए पलवार रखें।' } },
    ],
  },
  custom: {
    key: 'custom',
    label: { ta: 'பிற பயிர்', en: 'Custom Crop', hi: 'अन्य फसल' },
    totalDays: 120,
    sampleVariety: 'Local Variety',
    stages: [
      { key: 'starting', startDay: 0, endDay: 15, title: { ta: 'விதைப்பு மற்றும் முளைப்பு', en: 'Starting Stage', hi: 'शुरुआती अवस्था' }, activities: { ta: 'பொதுவான வழிகாட்டுதல்: மண் ஈரப்பதத்தை சமமாக பராமரித்து முளைப்பை கண்காணிக்கவும்.', en: 'General guideline: maintain even moisture and track germination.', hi: 'सामान्य निर्देश: समान नमी रखें व अंकुरण देखें।' }, fertilizer: { ta: 'மக்கிய தொழுஉரம் / அடி உரம்.', en: 'Basal organic compost.', hi: 'गोबर की खाद।' }, irrigation: { ta: 'லேசான ஈரப்பதம்.', en: 'Light gentle watering.', hi: 'हल्का पानी।' }, diseaseCheck: { ta: 'நாற்று அழுகல் ஆய்வு.', en: 'Watch seedlings for rot.', hi: 'पौध गलन जांच।' }, treatmentNote: { ta: 'பயிர் சார்ந்த பரிந்துரைகளுக்கு வேளாண் அலுவலரை அணுகவும்.', en: 'Consult local agri officer for crop-specific schedule.', hi: 'फसल विशेष सलाह हेतु कृषि अधिकारी से संपर्क करें।' } },
      { key: 'early', startDay: 16, endDay: 35, title: { ta: 'ஆரம்ப வளர்ச்சி', en: 'Early Growth Stage', hi: 'प्रारंभिक विकास' }, activities: { ta: 'களை எடுத்து ஆரோக்கியமான செடிகளை பராமரிக்கவும்.', en: 'Weed gently and confirm plant stand.', hi: 'निराई कर पौधों को संभालें।' }, fertilizer: { ta: 'தொடக்க ஊட்டச்சத்து.', en: 'Balanced starter nutrition.', hi: 'शुरुआती पोषण।' }, irrigation: { ta: 'வழக்கமான லேசான பாசனம்.', en: 'Regular light irrigation.', hi: 'नियमित हल्की सिंचाई।' }, diseaseCheck: { ta: 'சாறு உறிஞ்சும் பூச்சிகள்.', en: 'Check undersides of leaves.', hi: 'पत्तों के नीचे कीट जांच।' }, treatmentNote: { ta: 'வேப்பெண்ணெய் தடுப்பு தெளிப்பு.', en: 'Preventive neem care if needed.', hi: 'आवश्यकता अनुसार नीम छिड़काव।' } },
      { key: 'vegetative', startDay: 36, endDay: 60, title: { ta: 'தாவர வளர்ச்சி', en: 'Vegetative Stage', hi: 'वनस्पति विकास' }, activities: { ta: 'செடியின் உயரம், இலை நிறம் மற்றும் களை கட்டுப்பாடு.', en: 'Monitor foliage color and keep rows weed-free.', hi: 'पत्तों का रंग व खरपतवार देखें।' }, fertilizer: { ta: 'மேலுரம் தழைச்சத்து.', en: 'Split nitrogen per soil health.', hi: 'मृदा अनुसार नाइट्रोजन।' }, irrigation: { ta: 'நிலத்தடி ஈரம் காக்கவும்.', en: 'Consistent moisture.', hi: 'नियमित नमी।' }, diseaseCheck: { ta: 'இலைப்புள்ளி மற்றும் பூச்சி ஆய்வு.', en: 'Inspect spots or chewing damage.', hi: 'धब्बे व कीट जांच।' }, treatmentNote: { ta: 'லேபிள் வழிகாட்டுதல்படி மட்டுமே மருந்து.', en: 'Follow verified product labels.', hi: 'लेबल निर्देश अनुसार।' } },
      { key: 'flowering', startDay: 61, endDay: 80, title: { ta: 'பூக்கும் பருவம்', en: 'Flowering Stage', hi: 'फूल आने की अवस्था' }, activities: { ta: 'நீர் தட்டுப்பாடு வராமல் பூக்களை காக்கவும்.', en: 'Prevent moisture stress during bloom.', hi: 'फूल के समय नमी बनाए रखें।' }, fertilizer: { ta: 'பொட்டாஷ் & நுண்ணூட்டம்.', en: 'K and micronutrient support.', hi: 'पोटाश व सूक्ष्म पोषक तत्व।' }, irrigation: { ta: 'முக்கிய பாசன நிலை.', en: 'Critical irrigation window.', hi: 'महत्वपूर्ण सिंचाई।' }, diseaseCheck: { ta: 'பூ மற்றும் காய் துளைப்பான்.', en: 'Scout blossoms for pests.', hi: 'फूलों में कीट जांच।' }, treatmentNote: { ta: 'மாலையில் மட்டும் தெளிக்கவும்.', en: 'Avoid morning spraying.', hi: 'शाम को छिड़काव।' } },
      { key: 'fruiting', startDay: 81, endDay: 105, title: { ta: 'காய் / விளைச்சல் வளர்ச்சி', en: 'Fruit Development', hi: 'फल विकास' }, activities: { ta: 'முதிர்ச்சி மற்றும் எடை வளர்ச்சியை கண்காணிக்கவும்.', en: 'Monitor fruit/grain development.', hi: 'फल/दाना विकास देखें।' }, fertilizer: { ta: 'அளவான பொட்டாஷ்.', en: 'Light potassium only.', hi: 'हल्का पोटाश।' }, irrigation: { ta: 'சீரான அளவு நீர்.', en: 'Steady moisture.', hi: 'समान नमी।' }, diseaseCheck: { ta: 'அழுகல் / புழு சேதம் ஆய்வு.', en: 'Inspect maturing yield.', hi: 'कीट व सड़न जांच।' }, treatmentNote: { ta: 'அறுவடைக்கு முந்தைய பாதுகாப்பு காலம்.', en: 'Respect pre-harvest interval.', hi: 'सुरक्षा अवधि का पालन।' } },
      { key: 'harvest', startDay: 106, endDay: 120, title: { ta: 'அறுவடைப் பருவம்', en: 'Harvest Stage', hi: 'कटाई अवस्था' }, activities: { ta: 'பயிர் முதிர்ந்ததும் அறுவடை செய்து சுத்தமாக சேமிக்கவும்.', en: 'Harvest at peak maturity and store cleanly.', hi: 'पकने पर कटाई कर साफ भंडारण करें।' }, fertilizer: { ta: 'தேவையில்லை.', en: 'None.', hi: 'नहीं।' }, irrigation: { ta: 'குறைக்கவும் / நிறுத்தவும்.', en: 'Reduce or stop.', hi: 'कम या बंद करें।' }, diseaseCheck: { ta: 'சேமிப்பு ஈரப்பதம் ஆய்வு.', en: 'Dry thoroughly before storage.', hi: 'सुखाकर रखें।' }, treatmentNote: { ta: 'சுத்தமான இடத்தில் சேமிக்கவும்.', en: 'Use clean storage bags.', hi: 'साफ बोरों में रखें।' } },
    ],
  },
};

export interface ComputedCropSchedule {
  daysAfterSowing: number;
  totalDays: number;
  progressPercent: number;
  currentStageIndex: number;
  currentStage: CropStageTemplate;
  nextStage: CropStageTemplate | null;
  harvestDateFormatted: string;
  isPreSowing: boolean;
  isHarvestReady: boolean;
  profile: CropProfile;
}

export function computeCropSchedule(
  cropKey: CropKey,
  sowingDateStr: string,
  lang: Language
): ComputedCropSchedule {
  const profile = CROP_PROFILES[cropKey] || CROP_PROFILES.custom;
  const sowing = new Date(sowingDateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const rawDiff = Number.isNaN(sowing.getTime())
    ? 0
    : Math.floor((today.getTime() - sowing.getTime()) / (1000 * 60 * 60 * 24));

  const isPreSowing = rawDiff < 0;
  const daysAfterSowing = Math.max(0, rawDiff);
  const progressPercent = Math.min(100, Math.max(0, Math.round((daysAfterSowing / profile.totalDays) * 100)));

  let currentStageIndex = profile.stages.findIndex(
    (s) => daysAfterSowing >= s.startDay && daysAfterSowing <= s.endDay
  );
  if (currentStageIndex < 0) {
    currentStageIndex = daysAfterSowing > profile.totalDays ? profile.stages.length - 1 : 0;
  }

  const harvestDate = new Date(
    (Number.isNaN(sowing.getTime()) ? today.getTime() : sowing.getTime()) +
      profile.totalDays * 24 * 60 * 60 * 1000
  );

  const locale = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  const harvestDateFormatted = harvestDate.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return {
    daysAfterSowing,
    totalDays: profile.totalDays,
    progressPercent,
    currentStageIndex,
    currentStage: profile.stages[currentStageIndex],
    nextStage:
      currentStageIndex < profile.stages.length - 1
        ? profile.stages[currentStageIndex + 1]
        : null,
    harvestDateFormatted,
    isPreSowing,
    isHarvestReady: daysAfterSowing >= profile.stages[profile.stages.length - 1].startDay,
    profile,
  };
}
