import { Language } from '../types';

export interface EcoStrings {
  common: {
    signInPrompt: string;
    save: string;
    update: string;
    cancel: string;
    edit: string;
    delete: string;
    close: string;
    search: string;
    refresh: string;
    loading: string;
    none: string;
    allMarkets: string;
    active: string;
    harvested: string;
    archived: string;
  };
  farms: {
    cropsTab: string;
    farmsTab: string;
    fieldsTab: string;
    activitiesTab: string;
    analyticsTab: string;
    registerFarm: string;
    editFarm: string;
    farmName: string;
    village: string;
    district: string;
    areaAcres: string;
    soilType: string;
    irrigationType: string;
    saveFarm: string;
    addField: string;
    fieldName: string;
    selectFarm: string;
    currentCrop: string;
    locationNote: string;
    saveField: string;
    noFarmsYet: string;
    noFieldsYet: string;
    logActivity: string;
    activityDetails: string;
    quantity: string;
    trackedCrops: string;
    registeredFarms: string;
    fieldPlots: string;
    farmActivities: string;
    totalArea: string;
    areaByCrop: string;
    cloudSyncNote: string;
  };
  crops: {
    editCrop: string;
    status: string;
    harvestYieldKg: string;
    cloudSynced: string;
    localOnly: string;
    updateCrop: string;
  };
  doctor: {
    diseaseTab: string;
    pestTab: string;
    historyTab: string;
    pestTitle: string;
    pestSubtitle: string;
    uploadPhoto: string;
    takePhoto: string;
    identifyPest: string;
    ipmTitle: string;
    bioTitle: string;
    compareTitle: string;
    compare: string;
    selected: string;
    noHistory: string;
    signInHistory: string;
  };
  market: {
    title: string;
    demoBanner: string;
    searchPlaceholder: string;
    forecastTitle: string;
    outlook: string;
    confidence: string;
    keyFactors: string;
    forecastBtn: string;
    compareChart: string;
    min: string;
    modal: string;
    max: string;
  };
  assistant: {
    uploadPhoto: string;
    analyzingPhoto: string;
    removePhoto: string;
    photoPromptPlaceholder: string;
    historySavedLocally: string;
  };
  finance: {
    title: string;
    editTitle: string;
    totalExpense: string;
    totalIncome: string;
    netProfit: string;
    costPerAcre: string;
    expense: string;
    income: string;
    amount: string;
    cropName: string;
    areaAcres: string;
    notes: string;
    chartByCategory: string;
    chartByMonth: string;
    signInNote: string;
  };
  diary: {
    title: string;
    editTitle: string;
    logTitle: string;
    weatherNote: string;
    writeNotes: string;
    searchPlaceholder: string;
    signInNote: string;
  };
  irrigation: {
    title: string;
    cropName: string;
    moisturePct: string;
    compute: string;
    nextCheck: string;
    saveReminder: string;
    reminderSaved: string;
    iotTitle: string;
    iotDesc: string;
  };
  community: {
    title: string;
    postTitle: string;
    cropTag: string;
    placeholder: string;
    publish: string;
    comments: string;
    writeComment: string;
    report: string;
    hide: string;
    restore: string;
    signInNote: string;
  };
  reports: {
    title: string;
    printBtn: string;
    reportHeading: string;
    farmer: string;
    generated: string;
    cropsSection: string;
    farmsSection: string;
    financeSection: string;
    diagnosesSection: string;
    soilSection: string;
    activitiesSection: string;
    diarySection: string;
    footerNote: string;
  };
  profile: {
    signInTitle: string;
    signInSubtitle: string;
    signOut: string;
    googleBtn: string;
    openingGoogle: string;
    formTitle: string;
    fullName: string;
    phone: string;
    village: string;
    district: string;
    state: string;
    totalAcres: string;
    saveProfile: string;
    saved: string;
    authNote: string;
  };
  admin: {
    title: string;
    restricted: string;
    farmers: string;
    posts: string;
    reported: string;
    openConsults: string;
    servicesTitle: string;
    farmerListTitle: string;
    moderateCommunity: string;
    reviewConsults: string;
  };
}

export const ECO_I18N: Record<Language, EcoStrings> = {
  ta: {
    common: {
      signInPrompt: 'தரவைச் சேமிக்க சுயவிவரப் பக்கத்தில் Google மூலம் உள்நுழையவும்.',
      save: 'சேமி',
      update: 'புதுப்பி',
      cancel: 'ரத்து',
      edit: 'திருத்து',
      delete: 'நீக்கு',
      close: 'மூடு',
      search: 'தேடு',
      refresh: 'புதுப்பி',
      loading: 'ஏற்றுகிறது…',
      none: 'தகவல் இல்லை',
      allMarkets: 'அனைத்து சந்தைகள்',
      active: 'நடைமுறையில்',
      harvested: 'அறுவடை முடிந்தது',
      archived: 'காப்பகப்படுத்தப்பட்டது',
    },
    farms: {
      cropsTab: 'பயிர்கள்',
      farmsTab: 'பண்ணைகள்',
      fieldsTab: 'நிலப் பிரிவுகள்',
      activitiesTab: 'பணிகள்',
      analyticsTab: 'பகுப்பாய்வு',
      registerFarm: 'புதிய பண்ணையைப் பதிவு செய்',
      editFarm: 'பண்ணைத் தகவலைத் திருத்து',
      farmName: 'பண்ணைப் பெயர்',
      village: 'கிராமம்',
      district: 'மாவட்டம்',
      areaAcres: 'பரப்பளவு (ஏக்கர்)',
      soilType: 'மண் வகை',
      irrigationType: 'நீர்ப்பாசன முறை',
      saveFarm: 'பண்ணையைச் சேமி',
      addField: 'நிலப் பிரிவைச் சேர்',
      fieldName: 'நிலப் பிரிவின் பெயர் (எ.கா. வடக்கு நிலம்)',
      selectFarm: 'பண்ணையைத் தேர்ந்தெடுக்கவும்',
      currentCrop: 'தற்போதைய பயிர்',
      locationNote: 'இடக் குறிப்பு',
      saveField: 'நிலப் பிரிவைச் சேமி',
      noFarmsYet: 'இன்னும் பண்ணைகள் சேர்க்கப்படவில்லை.',
      noFieldsYet: 'முதலில் ஒரு பண்ணையைச் சேர்த்து பின்னர் நிலப் பிரிவுகளைப் பதிவு செய்யவும்.',
      logActivity: 'தினசரி பண்ணைப் பணியைப் பதிவு செய்',
      activityDetails: 'பணி விவரம்',
      quantity: 'அளவு (விருப்பம்)',
      trackedCrops: 'கண்காணிக்கும் பயிர்கள்',
      registeredFarms: 'பதிவு செய்த பண்ணைகள்',
      fieldPlots: 'நிலப் பிரிவுகள்',
      farmActivities: 'பண்ணைப் பணிகள்',
      totalArea: 'மொத்தப் பரப்பு (ஏக்கர்)',
      areaByCrop: 'பயிர் வாரியான சாகுபடி பரப்பளவு (ஏக்கர்)',
      cloudSyncNote: 'உள்நுழைந்தால் உங்கள் பயிர்கள் தானாக மேகத்தில் (Cloud) சேமிக்கப்படும்.',
    },
    crops: {
      editCrop: 'திருத்து',
      status: 'நிலை',
      harvestYieldKg: 'அறுவடை மகசூல் (கிலோ)',
      cloudSynced: 'மேகத்தில் சேமிக்கப்பட்டது',
      localOnly: 'சாதனத்தில் சேமிக்கப்பட்டது',
      updateCrop: 'மாற்றங்களைச் சேமி',
    },
    doctor: {
      diseaseTab: 'நோய் கண்டறிதல்',
      pestTab: 'பூச்சி அடையாளம்',
      historyTab: 'வரலாறு',
      pestTitle: 'AI பூச்சி அடையாளம் & IPM',
      pestSubtitle: 'பூச்சி அல்லது தாக்கப்பட்ட இலைப் படத்தை எடுத்து/பதிவேற்றி இயற்கை மற்றும் IPM கட்டுப்பாட்டு முறைகளைப் பெறுங்கள்.',
      uploadPhoto: 'படம் பதிவேற்று',
      takePhoto: 'கேமரா மூலம் எடு',
      identifyPest: 'பூச்சியை ஆய்வு செய்',
      ipmTitle: 'IPM கட்டுப்பாட்டு முறைகள்',
      bioTitle: 'உயிரியல் / இயற்கை முறைகள்',
      compareTitle: 'பக்கவாட்டு ஒப்பீடு',
      compare: 'ஒப்பிடு',
      selected: 'தேர்ந்தெடுக்கப்பட்டது',
      noHistory: 'இன்னும் பரிசோதனை வரலாறு இல்லை.',
      signInHistory: 'பரிசோதனை வரலாற்றைச் சேமிக்கவும் ஒப்பிடவும் Google மூலம் உள்நுழையவும்.',
    },
    market: {
      title: 'சந்தை விலைகள் & போக்கு',
      demoBanner: 'மாதிரி குறிப்புத் தரவு: நேரடி Agmarknet விலைகளைப் பெற சர்வரில் DATA_GOV_IN_API_KEY இணைக்கவும்.',
      searchPlaceholder: 'பயிர் அல்லது சந்தையைத் தேடு…',
      forecastTitle: '4-வார AI விலை போக்கு மதிப்பீடு',
      outlook: 'கண்ணோட்டம்',
      confidence: 'நம்பகத்தன்மை',
      keyFactors: 'முக்கியக் காரணிகள்',
      forecastBtn: 'AI போக்கு',
      compareChart: 'சந்தை விலை ஒப்பீடு (₹ / குவிண்டால்)',
      min: 'குறைந்தபட்சம்',
      modal: 'மாதிரி விலை',
      max: 'அதிகபட்சம்',
    },
    assistant: {
      uploadPhoto: 'படம் இணை',
      analyzingPhoto: 'படத்தை ஆய்வு செய்கிறது…',
      removePhoto: 'படத்தை நீக்கு',
      photoPromptPlaceholder: 'படத்தைப் பற்றி கேட்கலாம் அல்லது நேரடியாக அனுப்பலாம்…',
      historySavedLocally: 'உரையாடல் உங்கள் சாதனத்தில் சேமிக்கப்படுகிறது.',
    },
    finance: {
      title: 'செலவு & வருமானம் சேர்',
      editTitle: 'பதிவைத் திருத்து',
      totalExpense: 'மொத்த செலவு',
      totalIncome: 'அறுவடை வருமானம்',
      netProfit: 'நிகர லாபம் / நட்டம்',
      costPerAcre: 'ஒரு ஏக்கர் செலவு',
      expense: 'செலவு',
      income: 'வருமானம் / விற்பனை',
      amount: 'தொகை (₹)',
      cropName: 'பயிர் பெயர்',
      areaAcres: 'பரப்பளவு (ஏக்கர்)',
      notes: 'குறிப்புகள் (விருப்பம்)',
      chartByCategory: 'பிரிவு வாரியாக',
      chartByMonth: 'மாத வாரியாக',
      signInNote: 'பண்ணை செலவு மற்றும் வருமானப் பதிவுகளைச் சேமிக்க Google மூலம் உள்நுழையவும்.',
    },
    diary: {
      title: 'டிஜிட்டல் பண்ணை நாட்குறிப்பு',
      editTitle: 'குறிப்பைத் திருத்து',
      logTitle: 'தலைப்பு',
      weatherNote: 'வானிலைக் குறிப்பு (விருப்பம்)',
      writeNotes: 'தினசரி குறிப்புகளை எழுதுங்கள்…',
      searchPlaceholder: 'நாட்குறிப்புகளில் தேடு…',
      signInNote: 'டிஜிட்டல் பண்ணை நாட்குறிப்பைப் பராமரிக்க Google மூலம் உள்நுழையவும்.',
    },
    irrigation: {
      title: 'ஸ்மார்ட் நீர்ப்பாசன மேலாண்மை',
      cropName: 'பயிர் பெயர்',
      moisturePct: 'மண் ஈரப்பதம் (%)',
      compute: 'அட்டவணை கணக்கிடு',
      nextCheck: 'அடுத்த ஈரப்பத சோதனை',
      saveReminder: 'நினைவூட்டல் & பணி சேமி',
      reminderSaved: 'பண்ணைப் பணியிலும் அறிவிப்பிலும் சேமிக்கப்பட்டது.',
      iotTitle: 'IoT / ESP32 சென்சார் இணைப்பு தயார்',
      iotDesc: 'வன்பொருள் இணைக்கப்படவில்லை (போலி சென்சார் தரவு காட்டப்படுவதில்லை).',
    },
    community: {
      title: 'விவசாயிகள் சமூகம்',
      postTitle: 'கலந்துரையாடல் தலைப்பு',
      cropTag: 'பயிர் குறிச்சொல்',
      placeholder: 'உங்கள் வயல் அனுபவம், இயற்கை வழிமுறை அல்லது கேள்வியைப் பகிருங்கள்…',
      publish: 'பதிவிடு',
      comments: 'கருத்துகள்',
      writeComment: 'கருத்தை எழுதுங்கள்…',
      report: 'புகார்',
      hide: 'மறை',
      restore: 'மீட்டமை',
      signInNote: 'விவசாயிகள் சமூகத்தில் இணைய Google மூலம் உள்நுழையவும்.',
    },
    reports: {
      title: 'அறிக்கை & PDF அச்சிடு',
      printBtn: 'அச்சிடு / PDF சேமி',
      reportHeading: 'பசுமைத் தொழில் — பண்ணை சுருக்க அறிக்கை',
      farmer: 'விவசாயி',
      generated: 'உருவாக்கப்பட்ட தேதி',
      cropsSection: 'கண்காணிக்கும் பயிர்கள்',
      farmsSection: 'பண்ணைகள் & நிலப் பிரிவுகள்',
      financeSection: 'நிதிச் சுருக்கம்',
      diagnosesSection: 'சமீபத்திய AI நோய் / பூச்சி ஆய்வுகள்',
      soilSection: 'மண் வள அறிக்கைகள்',
      activitiesSection: 'சமீபத்திய பண்ணைப் பணிகள்',
      diarySection: 'பண்ணை நாட்குறிப்புப் பதிவுகள்',
      footerNote: 'AI பரிந்துரைகள் வழிகாட்டுதல் மட்டுமே. மருந்து/உர லேபிள் மற்றும் KVK அதிகாரிகளை எப்போதும் கலந்தாலோசிக்கவும்.',
    },
    profile: {
      signInTitle: 'பசுமைத் தொழிலில் உள்நுழையவும்',
      signInSubtitle: 'பண்ணைகள், ஆய்வுகள், நாட்குறிப்பு மற்றும் செலவுகளை Google மூலம் பாதுகாப்பாகச் சேமிக்கவும்.',
      signOut: 'வெளியேறு',
      googleBtn: 'Google மூலம் தொடரவும்',
      openingGoogle: 'Google திறக்கிறது…',
      formTitle: 'விவசாயி சுயவிவரம் & நில விவரங்கள்',
      fullName: 'முழுப் பெயர்',
      phone: 'தொலைபேசி எண்',
      village: 'கிராமம்',
      district: 'மாவட்டம்',
      state: 'மாநிலம்',
      totalAcres: 'மொத்த சாகுபடி ஏக்கர்',
      saveProfile: 'சுயவிவரத்தைச் சேமி',
      saved: 'சேமிக்கப்பட்டது',
      authNote: 'தற்போது Google Sign-In நேரடியாகச் செயல்படுகிறது. மின்னஞ்சல்/கடவுச்சொல் உள்நுழைவு மற்றும் கடவுச்சொல் மீட்டமைப்பிற்கு Firebase Console-ல் Email/Password முறையை இயக்க வேண்டும்.',
    },
    admin: {
      title: 'நிர்வாகி பலகம் (Admin)',
      restricted: 'சரிபார்க்கப்பட்ட நிர்வாகக் கணக்குகளுக்கு மட்டுமே அனுமதி.',
      farmers: 'விவசாயி கணக்குகள்',
      posts: 'சமூகப் பதிவுகள்',
      reported: 'புகாரளிக்கப்பட்ட பதிவுகள்',
      openConsults: 'திறந்த ஆலோசனைகள்',
      servicesTitle: 'சேவை நிலை',
      farmerListTitle: 'பதிவு செய்த விவசாயிகள்',
      moderateCommunity: 'சமூகத்தை நிர்வகி',
      reviewConsults: 'ஆலோசனைகளைப் பார்',
    },
  },
  en: {
    common: {
      signInPrompt: 'Sign in with Google from the Profile icon to save your data.',
      save: 'Save',
      update: 'Update',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      close: 'Close',
      search: 'Search',
      refresh: 'Refresh',
      loading: 'Loading…',
      none: 'None yet',
      allMarkets: 'All Markets',
      active: 'Active',
      harvested: 'Harvested',
      archived: 'Archived',
    },
    farms: {
      cropsTab: 'Crops',
      farmsTab: 'My Farms',
      fieldsTab: 'Field Plots',
      activitiesTab: 'Activities',
      analyticsTab: 'Analytics',
      registerFarm: 'Register New Farm',
      editFarm: 'Edit Farm Details',
      farmName: 'Farm name',
      village: 'Village',
      district: 'District',
      areaAcres: 'Area (acres)',
      soilType: 'Soil type',
      irrigationType: 'Irrigation type',
      saveFarm: 'Save Farm',
      addField: 'Add Field Plot',
      fieldName: 'Plot name (e.g. North Plot)',
      selectFarm: 'Select Farm',
      currentCrop: 'Current crop',
      locationNote: 'Location note',
      saveField: 'Save Plot',
      noFarmsYet: 'No farms registered yet.',
      noFieldsYet: 'Register a farm first, then add individual field plots.',
      logActivity: 'Log Daily Farm Activity',
      activityDetails: 'Activity details',
      quantity: 'Quantity (optional)',
      trackedCrops: 'Tracked Crops',
      registeredFarms: 'Registered Farms',
      fieldPlots: 'Field Plots',
      farmActivities: 'Farm Activities',
      totalArea: 'Total Area (ac)',
      areaByCrop: 'Cultivated Area by Crop (Acres)',
      cloudSyncNote: 'When signed in, crops automatically sync to Firebase Firestore.',
    },
    crops: {
      editCrop: 'Edit',
      status: 'Status',
      harvestYieldKg: 'Harvest Yield (kg)',
      cloudSynced: 'Cloud synced',
      localOnly: 'Saved on device',
      updateCrop: 'Update Crop',
    },
    doctor: {
      diseaseTab: 'Disease Scan',
      pestTab: 'Pest ID',
      historyTab: 'History',
      pestTitle: 'AI Pest Identification & IPM',
      pestSubtitle: 'Capture or upload a crop or insect photo for Integrated Pest Management (IPM) and biological control guidance.',
      uploadPhoto: 'Upload Photo',
      takePhoto: 'Take Photo',
      identifyPest: 'Identify Pest',
      ipmTitle: 'IPM Strategies',
      bioTitle: 'Biological / Non-Chemical Controls',
      compareTitle: 'Side-by-Side Comparison',
      compare: 'Compare',
      selected: 'Selected',
      noHistory: 'No saved diagnoses yet. Run a Disease Scan or Pest ID while signed in.',
      signInHistory: 'Sign in with Google to save and compare your plant & pest diagnoses.',
    },
    market: {
      title: 'Market Prices & Forecast',
      demoBanner: 'Demo Reference Snapshot — Configure DATA_GOV_IN_API_KEY on the server for live Agmarknet prices.',
      searchPlaceholder: 'Search commodity or mandi…',
      forecastTitle: '4-Week Illustrative Trend Estimate',
      outlook: 'Outlook',
      confidence: 'Confidence',
      keyFactors: 'Key Factors',
      forecastBtn: 'Forecast',
      compareChart: 'Commodity Price Comparison (₹ / quintal)',
      min: 'Min',
      modal: 'Modal',
      max: 'Max',
    },
    assistant: {
      uploadPhoto: 'Attach photo',
      analyzingPhoto: 'Analyzing photo…',
      removePhoto: 'Remove photo',
      photoPromptPlaceholder: 'Ask about this leaf photo or send directly…',
      historySavedLocally: 'Chat history is saved locally on your device.',
    },
    finance: {
      title: 'Add Expense or Income',
      editTitle: 'Edit Entry',
      totalExpense: 'Total Expenses',
      totalIncome: 'Harvest Revenue',
      netProfit: 'Net Profit / Loss',
      costPerAcre: 'Cost / Acre',
      expense: 'Expense',
      income: 'Revenue / Sale',
      amount: 'Amount (₹)',
      cropName: 'Crop name',
      areaAcres: 'Area (acres)',
      notes: 'Notes (optional)',
      chartByCategory: 'By Category',
      chartByMonth: 'By Month',
      signInNote: 'Sign in with Google from the Profile icon to save farm expenses and revenue entries.',
    },
    diary: {
      title: 'Digital Farm Diary',
      editTitle: 'Edit Diary Entry',
      logTitle: 'Log title',
      weatherNote: 'Weather note (optional)',
      writeNotes: 'Write daily notes…',
      searchPlaceholder: 'Search diary entries…',
      signInNote: 'Sign in with Google from the Profile icon to keep a searchable digital farm diary.',
    },
    irrigation: {
      title: 'Smart Irrigation Management',
      cropName: 'Crop name',
      moisturePct: 'Soil moisture %',
      compute: 'Compute Schedule',
      nextCheck: 'Next moisture check in',
      saveReminder: 'Save Activity & Reminder',
      reminderSaved: 'Saved to Farm Activities and Notifications.',
      iotTitle: 'IoT / ESP32 Sensor Integration Ready',
      iotDesc: 'Hardware status: Disconnected (no simulated sensor data displayed).',
    },
    community: {
      title: 'Farmer Community',
      postTitle: 'Discussion title',
      cropTag: 'Crop tag',
      placeholder: 'Share a field observation, organic tip, or question…',
      publish: 'Publish Post',
      comments: 'Comments',
      writeComment: 'Write a comment…',
      report: 'Report',
      hide: 'Hide',
      restore: 'Restore',
      signInNote: 'Sign in with Google from the Profile icon to join the Farmer Community forum.',
    },
    reports: {
      title: 'Printable PDF Farm Report',
      printBtn: 'Print / Save as PDF',
      reportHeading: 'பசுமைத் தொழில் — Farm Summary Report',
      farmer: 'Farmer',
      generated: 'Generated',
      cropsSection: 'Tracked Crops',
      farmsSection: 'Registered Farms & Field Plots',
      financeSection: 'Financial Summary',
      diagnosesSection: 'Recent AI Plant / Pest Screenings',
      soilSection: 'Soil Health Reports',
      activitiesSection: 'Recent Farm Activities',
      diarySection: 'Digital Diary Notes',
      footerNote: 'AI recommendations are advisory only. Always verify agricultural inputs with printed labels and local KVK officers.',
    },
    profile: {
      signInTitle: 'Sign In to Pasumai Thozhil',
      signInSubtitle: 'Sync farms, diagnoses, diary, and expenses securely via Google Sign-In.',
      signOut: 'Sign Out',
      googleBtn: 'Continue with Google',
      openingGoogle: 'Opening Google…',
      formTitle: 'Farmer Profile & Land Details',
      fullName: 'Full name',
      phone: 'Phone number',
      village: 'Village',
      district: 'District',
      state: 'State',
      totalAcres: 'Total cultivated acres',
      saveProfile: 'Save Profile',
      saved: 'Saved',
      authNote: 'Google Sign-In is active out-of-the-box. Email/Password login and Forgot Password require enabling the Email/Password provider in Firebase Console.',
    },
    admin: {
      title: 'Admin Dashboard',
      restricted: 'Administrator access is restricted to verified admin accounts.',
      farmers: 'Farmer Accounts',
      posts: 'Community Posts',
      reported: 'Reported Posts',
      openConsults: 'Open Consultations',
      servicesTitle: 'Service Availability',
      farmerListTitle: 'Registered Farmers',
      moderateCommunity: 'Moderate Community',
      reviewConsults: 'Review Consultations',
    },
  },
  hi: {
    common: {
      signInPrompt: 'डेटा सुरक्षित करने के लिए प्रोफ़ाइल से Google द्वारा साइन इन करें।',
      save: 'सहेजें',
      update: 'अपडेट करें',
      cancel: 'रद्द करें',
      edit: 'संपादित करें',
      delete: 'हटाएं',
      close: 'बंद करें',
      search: 'खोजें',
      refresh: 'रिफ्रेश',
      loading: 'लोड हो रहा है…',
      none: 'कोई रिकॉर्ड नहीं',
      allMarkets: 'सभी मंडियां',
      active: 'सक्रिय',
      harvested: 'कटाई पूर्ण',
      archived: 'संग्रहीत',
    },
    farms: {
      cropsTab: 'फसलें',
      farmsTab: 'मेरे खेत',
      fieldsTab: 'खेत भूखंड',
      activitiesTab: 'गतिविधियाँ',
      analyticsTab: 'विश्लेषण',
      registerFarm: 'नया खेत पंजीकृत करें',
      editFarm: 'खेत विवरण संपादित करें',
      farmName: 'खेत का नाम',
      village: 'गाँव',
      district: 'जिला',
      areaAcres: 'क्षेत्रफल (एकड़)',
      soilType: 'मिट्टी का प्रकार',
      irrigationType: 'सिंचाई का प्रकार',
      saveFarm: 'खेत सहेजें',
      addField: 'भूखंड जोड़ें',
      fieldName: 'भूखंड का नाम',
      selectFarm: 'खेत चुनें',
      currentCrop: 'वर्तमान फसल',
      locationNote: 'स्थान नोट',
      saveField: 'भूखंड सहेजें',
      noFarmsYet: 'अभी कोई खेत पंजीकृत नहीं है।',
      noFieldsYet: 'पहले खेत जोड़ें, फिर भूखंड जोड़ें।',
      logActivity: 'दैनिक कृषि कार्य दर्ज करें',
      activityDetails: 'कार्य विवरण',
      quantity: 'मात्रा (वैकल्पिक)',
      trackedCrops: 'ट्रैक की गई फसलें',
      registeredFarms: 'पंजीकृत खेत',
      fieldPlots: 'भूखंड',
      farmActivities: 'कृषि कार्य',
      totalArea: 'कुल क्षेत्रफल (एकड़)',
      areaByCrop: 'फसल अनुसार क्षेत्रफल (एकड़)',
      cloudSyncNote: 'साइन इन होने पर फसलें क्लाउड में सहेजी जाती हैं।',
    },
    crops: {
      editCrop: 'संपादित करें',
      status: 'स्थिति',
      harvestYieldKg: 'उपज (किलो)',
      cloudSynced: 'क्लाउड से सिंक',
      localOnly: 'डिवाइस में सहेजा गया',
      updateCrop: 'अपडेट करें',
    },
    doctor: {
      diseaseTab: 'रोग जांच',
      pestTab: 'कीट पहचान',
      historyTab: 'इतिहास',
      pestTitle: 'AI कीट पहचान एवं IPM',
      pestSubtitle: 'कीट या क्षतिग्रस्त पत्ती की फोटो खींचें या अपलोड करें और जैविक व IPM सुझाव पाएं।',
      uploadPhoto: 'फोटो अपलोड',
      takePhoto: 'कैमरा से लें',
      identifyPest: 'जांच करें',
      ipmTitle: 'IPM रणनीतियाँ',
      bioTitle: 'जैविक नियंत्रण',
      compareTitle: 'तुलनात्मक दृश्य',
      compare: 'तुलना करें',
      selected: 'चयनित',
      noHistory: 'अभी कोई जांच इतिहास नहीं है।',
      signInHistory: 'जांच इतिहास देखने और तुलना करने के लिए Google से साइन इन करें।',
    },
    market: {
      title: 'मंडी भाव एवं अनुमान',
      demoBanner: 'डेमो संदर्भ डेटा — लाइव Agmarknet भाव के लिए सर्वर में DATA_GOV_IN_API_KEY सेट करें।',
      searchPlaceholder: 'फसल या मंडी खोजें…',
      forecastTitle: '4-सप्ताह का AI भाव अनुमान',
      outlook: 'रुझान',
      confidence: 'विश्वास स्तर',
      keyFactors: 'मुख्य कारक',
      forecastBtn: 'अनुमान',
      compareChart: 'मंडी भाव तुलना (₹ / क्विंटल)',
      min: 'न्यूनतम',
      modal: 'मॉडल',
      max: 'अधिकतम',
    },
    assistant: {
      uploadPhoto: 'फोटो जोड़ें',
      analyzingPhoto: 'फोटो की जांच हो रही है…',
      removePhoto: 'फोटो हटाएं',
      photoPromptPlaceholder: 'इस फोटो के बारे में पूछें या सीधे भेजें…',
      historySavedLocally: 'चैट इतिहास आपके डिवाइस पर सहेजा जाता है।',
    },
    finance: {
      title: 'खर्च या आय जोड़ें',
      editTitle: 'प्रविष्टि संपादित करें',
      totalExpense: 'कुल खर्च',
      totalIncome: 'कुल आय',
      netProfit: 'शुद्ध लाभ / हानि',
      costPerAcre: 'प्रति एकड़ लागत',
      expense: 'खर्च',
      income: 'आय / बिक्री',
      amount: 'राशि (₹)',
      cropName: 'फसल का नाम',
      areaAcres: 'क्षेत्रफल (एकड़)',
      notes: 'टिप्पणी (वैकल्पिक)',
      chartByCategory: 'श्रेणी अनुसार',
      chartByMonth: 'माह अनुसार',
      signInNote: 'खर्च और आय सहेजने के लिए Google से साइन इन करें।',
    },
    diary: {
      title: 'डिजिटल कृषि डायरी',
      editTitle: 'डायरी प्रविष्टि संपादित करें',
      logTitle: 'शीर्षक',
      weatherNote: 'मौसम नोट (वैकल्पिक)',
      writeNotes: 'दैनिक नोट लिखें…',
      searchPlaceholder: 'डायरी में खोजें…',
      signInNote: 'डिजिटल कृषि डायरी रखने के लिए Google से साइन इन करें।',
    },
    irrigation: {
      title: 'स्मार्ट सिंचाई प्रबंधन',
      cropName: 'फसल का नाम',
      moisturePct: 'मिट्टी की नमी %',
      compute: 'समय-सारणी बनाएं',
      nextCheck: 'अगली नमी जांच',
      saveReminder: 'कार्य व रिमाइंडर सहेजें',
      reminderSaved: 'कृषि कार्य और सूचनाओं में सहेजा गया।',
      iotTitle: 'IoT / ESP32 सेंसर एकीकरण तैयार',
      iotDesc: 'हार्डवेयर स्थिति: डिस्कनेक्टेड (कोई नकली सेंसर डेटा नहीं)।',
    },
    community: {
      title: 'किसान समुदाय',
      postTitle: 'चर्चा का शीर्षक',
      cropTag: 'फसल टैग',
      placeholder: 'अपने खेत का अनुभव, जैविक सुझाव या प्रश्न साझा करें…',
      publish: 'पोस्ट करें',
      comments: 'टिप्पणियाँ',
      writeComment: 'टिप्पणी लिखें…',
      report: 'रिपोर्ट',
      hide: 'छिपाएं',
      restore: 'पुनर्स्थापित करें',
      signInNote: 'किसान समुदाय से जुड़ने के लिए Google से साइन इन करें।',
    },
    reports: {
      title: 'प्रिंट करने योग्य PDF रिपोर्ट',
      printBtn: 'प्रिंट / PDF सहेजें',
      reportHeading: 'பசுமைத் தொழில் — खेत सारांश रिपोर्ट',
      farmer: 'किसान',
      generated: 'तिथि',
      cropsSection: 'ट्रैक की गई फसलें',
      farmsSection: 'पंजीकृत खेत व भूखंड',
      financeSection: 'वित्तीय सारांश',
      diagnosesSection: 'हाल की AI जांच',
      soilSection: 'मिट्टी स्वास्थ्य रिपोर्ट',
      activitiesSection: 'हाल की गतिविधियाँ',
      diarySection: 'डायरी नोट्स',
      footerNote: 'AI सुझाव केवल मार्गदर्शन हेतु हैं। हमेशा लेबल और स्थानीय KVK अधिकारियों से परामर्श लें।',
    },
    profile: {
      signInTitle: 'पसुमै तोझिल में साइन इन करें',
      signInSubtitle: 'Google साइन-इन से खेत, जांच, डायरी और खर्च सुरक्षित रखें।',
      signOut: 'साइन आउट',
      googleBtn: 'Google से जारी रखें',
      openingGoogle: 'Google खुल रहा है…',
      formTitle: 'किसान प्रोफ़ाइल एवं भूमि विवरण',
      fullName: 'पूरा नाम',
      phone: 'फ़ोन नंबर',
      village: 'गाँव',
      district: 'जिला',
      state: 'राज्य',
      totalAcres: 'कुल खेती क्षेत्र (एकड़)',
      saveProfile: 'प्रोफ़ाइल सहेजें',
      saved: 'सहेजा गया',
      authNote: 'Google साइन-इन तुरंत उपलब्ध है। ईमेल/पासवर्ड लॉगिन के लिए Firebase Console में Email/Password प्रदाता सक्षम करें।',
    },
    admin: {
      title: 'एडमिन डैशबोर्ड',
      restricted: 'प्रशासक पहुंच केवल सत्यापित खातों के लिए है।',
      farmers: 'किसान खाते',
      posts: 'समुदाय पोस्ट',
      reported: 'रिपोर्ट किए गए पोस्ट',
      openConsults: 'खुले परामर्श',
      servicesTitle: 'सेवा स्थिति',
      farmerListTitle: 'पंजीकृत किसान',
      moderateCommunity: 'समुदाय प्रबंधन',
      reviewConsults: 'परामर्श देखें',
    },
  },
};
