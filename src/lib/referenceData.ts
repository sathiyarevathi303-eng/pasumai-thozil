import { Language } from '../types';

export interface GovScheme {
  id: string;
  level: 'central' | 'tn';
  title: Record<Language, string>;
  summary: Record<Language, string>;
  eligibility: Record<Language, string>;
  documents: Record<Language, string>;
  officialUrl: string;
  lastVerified: string;
}

export const GOVERNMENT_SCHEMES: GovScheme[] = [
  {
    id: 'pm-kisan',
    level: 'central',
    title: {
      ta: 'PM-KISAN சமான் நிதி',
      en: 'PM-KISAN Samman Nidhi',
      hi: 'पीएम-किसान सम्मान निधि',
    },
    summary: {
      ta: 'தகுதியுள்ள விவசாய குடும்பங்களுக்கு ஆண்டுக்கு ₹6,000 மூன்று தவணைகளில் நேரடி வங்கி பரிமாற்றம்.',
      en: 'Income support of ₹6,000 per year in 3 equal installments via direct benefit transfer to eligible farmer families.',
      hi: 'पात्र किसान परिवारों को तीन समान किस्तों में प्रति वर्ष ₹6,000 की सीधी आर्थिक सहायता।',
    },
    eligibility: {
      ta: 'சாகுபடி நிலம் கொண்ட தகுதியுள்ள விவசாயிகள் (அதிகாரப்பூர்வ வழிகாட்டுதல்களைப் பார்க்கவும்).',
      en: 'Landholding farmer families subject to exclusion criteria on official portal.',
      hi: 'सरकारी दिशानिर्देशों के अनुसार पात्र भूमिधारक किसान परिवार।',
    },
    documents: {
      ta: 'ஆதார், வங்கி கணக்கு (DBT இணைப்பு), பட்டா / சிட்டா நில ஆவணம்.',
      en: 'Aadhaar, DBT-linked bank account, land ownership records (Patta/Chitta).',
      hi: 'आधार, DBT लिंक बैंक खाता, भूमि अभिलेख।',
    },
    officialUrl: 'https://pmkisan.gov.in/',
    lastVerified: '2025-12',
  },
  {
    id: 'pmfby',
    level: 'central',
    title: {
      ta: 'PMFBY பயிர் காப்பீட்டுத் திட்டம்',
      en: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
      hi: 'प्रधानमंत्री फसल बीमा योजना',
    },
    summary: {
      ta: 'வறட்சி, கனமழை, புயல் உள்ளிட்ட இயற்கை பேரிடர்களால் ஏற்படும் பயிர் இழப்புக்கு காப்பீட்டுப் பாதுகாப்பு.',
      en: 'Crop insurance shielding farmers against natural calamities, pests, and weather-induced yield losses.',
      hi: 'प्राकृतिक आपदाओं, कीट व रोग से फसल नुकसान के विरुद्ध बीमा सुरक्षा।',
    },
    eligibility: {
      ta: 'அறிவிக்கப்பட்ட பயிர்களை சாகுபடி செய்யும் விவசாயிகள் மற்றும் குத்தகைதாரர்கள்.',
      en: 'Cultivators growing notified crops during Kharif/Rabi seasons (check state notification).',
      hi: 'अधिसूचित फसलों की खेती करने वाले किसान और बटाईदार।',
    },
    documents: {
      ta: 'ஆதார், வங்கி பாஸ்புக், விதைப்பு சான்றிதழ் (அடங்கல்), நில ஆவணம்.',
      en: 'Aadhaar, bank passbook, sowing certificate (Adangal), land record.',
      hi: 'आधार, बैंक पासबुक, बुवाई प्रमाणपत्र, भूमि दस्तावेज।',
    },
    officialUrl: 'https://pmfby.gov.in/',
    lastVerified: '2025-12',
  },
  {
    id: 'soil-health-card',
    level: 'central',
    title: {
      ta: 'மண் வள அட்டை திட்டம் (Soil Health Card)',
      en: 'Soil Health Card Scheme',
      hi: 'मृदा स्वास्थ्य कार्ड योजना',
    },
    summary: {
      ta: 'வயல் மண் மாதிரியை ஆய்வகத்தில் பரிசோதித்து NPK, pH, நுண்ணூட்ட குறைபாடுகளை அறிய உதவுகிறது.',
      en: 'Provides lab-tested nutrient status (NPK, pH, EC, organic carbon) and crop-wise fertilizer guidance.',
      hi: 'प्रयोगशाला परीक्षण के माध्यम से मिट्टी के पोषक तत्वों और संतुलित खाद की जानकारी।',
    },
    eligibility: {
      ta: 'அனைத்து விவசாயிகளும் அருகிலுள்ள வேளாண்மை விரிவாக்க மையம் மூலம் விண்ணப்பிக்கலாம்.',
      en: 'All farmers via nearby Krishi Vigyan Kendra (KVK) or agriculture office.',
      hi: 'सभी किसान नजदीकी कृषि विज्ञान केंद्र (KVK) के माध्यम से।',
    },
    documents: {
      ta: 'ஆதார் மற்றும் நிலத்தின் சர்வே எண் விவரம்.',
      en: 'Farmer ID / Aadhaar and land survey details.',
      hi: 'आधार एवं भूमि सर्वेक्षण संख्या।',
    },
    officialUrl: 'https://soilhealth.dac.gov.in/',
    lastVerified: '2025-12',
  },
  {
    id: 'tn-uzhavan',
    level: 'tn',
    title: {
      ta: 'தமிழ்நாடு உழவர் நலன் / Uzhavan சேவைகள்',
      en: 'Tamil Nadu Agriculture Portal & Uzhavan Services',
      hi: 'तमिलनाडु कृषि पोर्टल एवं उझवन सेवाएं',
    },
    summary: {
      ta: 'தமிழ்நாடு வேளாண்மை துறை மானியங்கள், சொட்டுநீர் பாசனம், விதை இருப்பு மற்றும் இயந்திர வாடகை.',
      en: 'Access TN state subsidies, micro-irrigation registration, seed availability, and machinery booking.',
      hi: 'तमिलनाडु राज्य सब्सिडी, सूक्ष्म सिंचाई, बीज उपलब्धता और मशीनरी बुकिंग।',
    },
    eligibility: {
      ta: 'தமிழ்நாட்டில் சாகுபடி செய்யும் விவசாயிகள்.',
      en: 'Farmers cultivating agricultural land in Tamil Nadu.',
      hi: 'तमिलनाडु में खेती करने वाले किसान।',
    },
    documents: {
      ta: 'பட்டா / சிட்டா, அடங்கல், ஆதார், புகைப்படம்.',
      en: 'Patta/Chitta, Adangal, Aadhaar, passport photo.',
      hi: 'भूमि रिकॉर्ड, आधार और पासपोर्ट फोटो।',
    },
    officialUrl: 'https://www.tnagrisnet.tn.gov.in/',
    lastVerified: '2025-12',
  },
  {
    id: 'tnau-portal',
    level: 'tn',
    title: {
      ta: 'TNAU வேளாண்மைத் தொழில்நுட்ப இணையதளம்',
      en: 'TNAU Agritech Official Knowledge Portal',
      hi: 'TNAU एग्रीटेक आधिकारिक पोर्टल',
    },
    summary: {
      ta: 'தமிழ்நாடு வேளாண்மைப் பல்கலைக்கழகத்தின் பயிர் மேலாண்மை, ரகங்கள் மற்றும் நோய் கட்டுப்பாட்டு வழிகாட்டிகள்.',
      en: 'Official university agronomy guides, crop varieties, organic farming, and pest control advisories.',
      hi: 'तमिलनाडु कृषि विश्वविद्यालय के आधिकारिक फसल और रोग प्रबंधन मार्गदर्शिका।',
    },
    eligibility: {
      ta: 'அனைத்து விவசாயிகளுக்கும் இலவச பொது அணுகல்.',
      en: 'Free open educational access for all farmers.',
      hi: 'सभी किसानों के लिए निःशुल्क उपलब्ध।',
    },
    documents: {
      ta: 'ஆவணங்கள் தேவையில்லை.',
      en: 'No documents required.',
      hi: 'कोई दस्तावेज़ आवश्यक नहीं।',
    },
    officialUrl: 'https://agritech.tnau.ac.in/',
    lastVerified: '2025-12',
  },
  {
    id: 'enam',
    level: 'central',
    title: {
      ta: 'e-NAM தேசிய வேளாண் சந்தை',
      en: 'e-NAM National Agriculture Market',
      hi: 'ई-नाम राष्ट्रीय कृषि बाज़ार',
    },
    summary: {
      ta: 'ஒழுங்குமுறை விற்பனைக் கூடங்களில் மின்னணு ஏலம் மூலம் வெளிப்படையான சந்தை விலை அறிய உதவுகிறது.',
      en: 'Pan-India electronic trading portal linking regulated APMC mandis for transparent price discovery.',
      hi: 'पारदर्शी मूल्य खोज के लिए मंडियों को जोड़ने वाला राष्ट्रीय इलेक्ट्रॉनिक पोर्टल।',
    },
    eligibility: {
      ta: 'அருகிலுள்ள e-NAM இணைக்கப்பட்ட ஒழுங்குமுறை விற்பனைக் கூடம் மூலம் பதிவு.',
      en: 'Farmers registering via their nearest e-NAM enabled mandi.',
      hi: 'नजदीकी ई-नाम मंडी में पंजीकृत किसान।',
    },
    documents: {
      ta: 'ஆதார் மற்றும் வங்கி கணக்கு விவரம்.',
      en: 'Aadhaar and bank account details.',
      hi: 'आधार एवं बैंक खाता विवरण।',
    },
    officialUrl: 'https://enam.gov.in/web/',
    lastVerified: '2025-12',
  },
];

export interface KnowledgeArticle {
  id: string;
  category: 'soil' | 'organic' | 'pest' | 'water' | 'crop' | 'postharvest';
  title: Record<Language, string>;
  summary: Record<Language, string>;
  steps: Record<Language, string[]>;
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'organic-panchagavya',
    category: 'organic',
    title: {
      ta: 'பஞ்சகவ்யா இயற்கை வளர்ச்சி ஊக்கி',
      en: 'Panchagavya Organic Growth Promoter',
      hi: 'पंचगव्य जैविक विकास वर्धक',
    },
    summary: {
      ta: 'மண் நுண்ணுயிர் வளத்தையும் பயிர் நோய் எதிர்ப்பு சக்தியையும் மேம்படுத்தும் பாரம்பரிய இயற்கை கரைசல்.',
      en: 'Traditional fermented organic formulation supporting beneficial soil microbes and plant vigor.',
      hi: 'मिट्टी के लाभकारी सूक्ष्मजीवों और पौधों की ताकत बढ़ाने वाला पारंपरिक जैविक घोल।',
    },
    steps: {
      ta: [
        'பயிர் வகைக்கேற்ப TNAU பரிந்துரைத்த செறிவை மட்டுமே பயன்படுத்தவும்.',
        'அதிகாலை அல்லது மாலை குளிர்ந்த நேரத்தில் இலைவழியாகத் தெளிக்கவும்.',
        'பூஞ்சை அல்லது பூச்சித் தாக்குதல் அதிகம் இருந்தால் உள்ளூர் வேளாண் அலுவலரின் ஆலோசனை பெறவும்.',
      ],
      en: [
        'Follow verified university/KVK dilution recommendations for your crop stage.',
        'Apply during cool early-morning or evening hours to prevent leaf scorch.',
        'Combine with field scouting; consult KVK for severe pest outbreaks.',
      ],
      hi: [
        'फसल के अनुसार प्रमाणित मात्रा का ही उपयोग करें।',
        'सुबह जल्दी या शाम को ठंडे समय में छिड़काव करें।',
        'गंभीर रोग होने पर KVK विशेषज्ञ से सलाह लें।',
      ],
    },
  },
  {
    id: 'ipm-basics',
    category: 'pest',
    title: {
      ta: 'ஒருங்கிணைந்த பூச்சி மேலாண்மை (IPM)',
      en: 'Integrated Pest Management (IPM) Basics',
      hi: 'एकीकृत कीट प्रबंधन (IPM) के मूल सिद्धांत',
    },
    summary: {
      ta: 'வேதி மருந்து சார்பை குறைக்க பொறிகள், பயிர் சுழற்சி மற்றும் நன்மை செய்யும் பூச்சிகளை பாதுகாத்தல்.',
      en: 'Reduce chemical reliance using traps, crop rotation, clean bunds, and beneficial insects.',
      hi: 'फंदे, फसल चक्र और मित्र कीटों के माध्यम से कीटनाशकों का उपयोग कम करें।',
    },
    steps: {
      ta: [
        'மஞ்சள்/நீல ஒட்டும் பொறிகளை வயலில் வைத்து ஆரம்ப பூச்சிகளைக் கண்காணிக்கவும்.',
        'வரப்புகளில் களைகளை நீக்கி பூச்சி புகலிடங்களைக் குறைக்கவும்.',
        'இறுதி கட்டமாக மட்டுமே அங்கீகரிக்கப்பட்ட லேபிள் வழிகாட்டுதலுடன் மருந்து பயன்படுத்தவும்.',
      ],
      en: [
        'Deploy yellow/blue sticky traps and pheromone traps early for monitoring.',
        'Keep field bunds clean and practice legume crop rotation.',
        'Reserve approved chemical sprays as a last resort following printed CIBRC labels.',
      ],
      hi: [
        'शुरुआती निगरानी के लिए पीले/नीले चिपचिपे ट्रैप लगाएं।',
        'मेड़ों को साफ रखें और फसल चक्र अपनाएं।',
        'रासायनिक दवा केवल अंतिम विकल्प के रूप में लेबल पढ़कर ही उपयोग करें।',
      ],
    },
  },
  {
    id: 'soil-sampling',
    category: 'soil',
    title: {
      ta: 'மண் மாதிரி எடுக்கும் சரியான முறை',
      en: 'Proper Soil Sampling for Lab Testing',
      hi: 'जांच हेतु मिट्टी का नमूना लेने की सही विधि',
    },
    summary: {
      ta: 'சரியான மண் பரிசோதனை முடிவைப் பெற V-வடிவ குழியிலிருந்து மாதிரி சேகரிக்கும் முறை.',
      en: 'Collect representative V-cut samples from multiple spots before applying basal fertilizer.',
      hi: 'बेसल खाद देने से पहले खेत के विभिन्न हिस्सों से प्रतिनिधि नमूने एकत्र करें।',
    },
    steps: {
      ta: [
        'வயலில் 8–10 இடங்களில் V-வடிவ 15 செ.மீ ஆழக் குழி தோண்டவும்.',
        'மாதிரிகளை நன்கு கலந்து கால்பிரிவு முறையில் 500 கிராம் சேகரிக்கவும்.',
        'நிழலில் உலர்த்தி அருகிலுள்ள மண் பரிசோதனை ஆய்வகத்தில் சமர்ப்பிக்கவும்.',
      ],
      en: [
        'Dig 8–10 V-shaped pits (~15 cm deep) in a zigzag pattern across the plot.',
        'Mix thoroughly, shade-dry, and quarter down to ~500 g.',
        'Submit in a clean labeled bag to your district soil testing lab or KVK.',
      ],
      hi: [
        'खेत में ज़िगज़ैग पैटर्न में 8–10 जगहों से 15 सेमी गहरा V-आकार का नमूना लें।',
        'सभी मिट्टी को मिलाकर छाया में सुखाएं और लगभग 500 ग्राम अलग करें।',
        'स्वच्छ बैग में नाम व सर्वे नंबर लिखकर नजदीकी प्रयोगशाला में दें।',
      ],
    },
  },
  {
    id: 'drip-irrigation',
    category: 'water',
    title: {
      ta: 'சொட்டுநீர் பாசனம் & நீர் சேமிப்பு',
      en: 'Drip Irrigation & Mulching Efficiency',
      hi: 'ड्रिप सिंचाई और मल्चिंग से जल बचत',
    },
    summary: {
      ta: 'வேர் பகுதிக்கு நேரடியாக நீர் வழங்கி நீராவி ஆவியாதலைக் குறைத்து களைகளை கட்டுப்படுத்தும் முறை.',
      en: 'Save water, reduce weed growth, and stabilize root-zone moisture with drip and organic mulch.',
      hi: 'जड़ों तक सीधे पानी पहुंचाएं और मल्चिंग से नमी बचाकर खरपतवार कम करें।',
    },
    steps: {
      ta: [
        'வடிகட்டி மற்றும் டிரிப்பர்களை மாதத்திற்கு ஒருமுறை சுத்தம் செய்யவும்.',
        'அதிக வெயில் நேரத்தைத் தவிர்த்து காலை/மாலையில் நீர் பாய்ச்சவும்.',
        'வானிலை மழை வாய்ப்பைப் பார்த்து நீர்ப்பாசனத்தைத் தள்ளி வைக்கவும்.',
      ],
      en: [
        'Flush drip laterals and clean screen/disc filters regularly.',
        'Irrigate in early morning or late evening to curb evaporation.',
        'Skip cycles whenever rain forecast exceeds 70% probability.',
      ],
      hi: [
        'ड्रिप फिल्टर और लैटरल पाइप नियमित रूप से साफ करें।',
        'वाष्पीकरण कम करने के लिए सुबह या शाम सिंचाई करें।',
        'भारी बारिश के पूर्वानुमान पर सिंचाई रोकें।',
      ],
    },
  },
];

export const EXPENSE_CATEGORIES = [
  'seeds',
  'fertilizer',
  'pesticide',
  'labor',
  'irrigation',
  'machinery',
  'transport',
  'storage',
  'other',
] as const;
