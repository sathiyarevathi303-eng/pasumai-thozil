import { Language } from '../types';

export interface Strings {
  appName: string;
  tagline: string;
  enterApp: string;
  skipIntro: string;
  musicOn: string;
  musicOff: string;
  nav: {
    home: string;
    scan: string;
    crops: string;
    more: string;
  };
  home: {
    greeting: string;
    subtitle: string;
    locationLabel: string;
    useGps: string;
    refreshWeather: string;
    gpsDenied: string;
    gpsUnavailable: string;
    loadingWeather: string;
    weatherError: string;
    retry: string;
    chooseLocationPrompt: string;
    manualLocationTag: string;
    liveGpsTag: string;
    feelsLike: string;
    rainfall: string;
    rainProb: string;
    windSpeed: string;
    windDir: string;
    humidity: string;
    todaySummary: string;
    nextHours: string;
    nextDays: string;
    todayHighLow: string;
    quickScanTitle: string;
    quickScanDesc: string;
    quickCropsTitle: string;
    quickCropsDesc: string;
    quickCropsEmpty: string;
    openScan: string;
    openCrops: string;
    sourceLabel: string;
  };
  scan: {
    title: string;
    subtitle: string;
    takePhoto: string;
    takePhotoDesc: string;
    uploadPhoto: string;
    uploadPhotoDesc: string;
    trySample: string;
    sampleNote: string;
    cameraTitle: string;
    capture: string;
    cancelCamera: string;
    cameraPermissionErr: string;
    selectedImage: string;
    changePhoto: string;
    analyzeBtn: string;
    scanningLabel: string;
    scanSteps: string[];
    resultTitle: string;
    plantName: string;
    detectedCondition: string;
    confidence: string;
    severityLabel: string;
    severity: Record<string, string>;
    description: string;
    symptoms: string;
    uncertainWarning: string;
    retakePhoto: string;
    medicinesTitle: string;
    medicinesSubtitle: string;
    sampleMedicineNotice: string;
    tapToFlip: string;
    tapBack: string;
    brandLabel: string;
    priceLabel: string;
    packSizeLabel: string;
    dosageLabel: string;
    methodLabel: string;
    daysToUseLabel: string;
    durationLabel: string;
    safetyLabel: string;
    alternativesTitle: string;
    expertAdviceTitle: string;
    healthyBadge: string;
    scanAnother: string;
    errorTitle: string;
  };
  crops: {
    title: string;
    subtitle: string;
    myCropsTab: string;
    addCropTab: string;
    emptyTitle: string;
    emptyDesc: string;
    addFirstBtn: string;
    loadDemoBtn: string;
    demoTag: string;
    cropType: string;
    cropName: string;
    cropNamePlaceholder: string;
    variety: string;
    varietyPlaceholder: string;
    sowingDate: string;
    fieldLocation: string;
    fieldLocationPlaceholder: string;
    useGpsFill: string;
    fieldSize: string;
    unitAcre: string;
    unitCent: string;
    unitHectare: string;
    notes: string;
    notesPlaceholder: string;
    cropImage: string;
    choosePhoto: string;
    saveCrop: string;
    cropSaved: string;
    deleteCrop: string;
    daysAfterSowing: string;
    preSowing: string;
    harvestEta: string;
    currentStage: string;
    nextActivity: string;
    remindersTitle: string;
    fertilizerLabel: string;
    waterLabel: string;
    diseaseCheckLabel: string;
    treatmentLabel: string;
    fullTimeline: string;
    dayRange: string;
    completedLabel: string;
    activeLabel: string;
    upcomingLabel: string;
    customNotice: string;
    harvestReadyLabel: string;
  };
  more: {
    title: string;
    subtitle: string;
    overviewTab: string;
    webviewTab: string;
    websiteUrlLabel: string;
    websiteUrlPlaceholder: string;
    connectUrl: string;
    resetUrl: string;
    webviewNote: string;
    webviewFallback: string;
    openOverview: string;
    aboutTitle: string;
    aboutBody: string;
    purposeTitle: string;
    purposeBody: string;
    featuresTitle: string;
    features: { title: string; desc: string }[];
    howItWorksTitle: string;
    howItems: { title: string; desc: string }[];
    audioTitle: string;
    replayIntro: string;
  };
  voice: {
    buttonLabel: string;
    title: string;
    subtitle: string;
    listening: string;
    tapToSpeak: string;
    stopListening: string;
    thinking: string;
    speaking: string;
    stopSpeaking: string;
    readAloud: string;
    placeholder: string;
    send: string;
    micUnsupported: string;
    examplesLabel: string;
    examples: string[];
    clearChat: string;
    welcome: string;
  };
}

export const TRANSLATIONS: Record<Language, Strings> = {
  ta: {
    appName: 'பசுமைத் தொழில்',
    tagline: 'விவசாயத்தின் அறிவார்ந்த காவலன்.',
    enterApp: 'தொடங்கவும்',
    skipIntro: 'தவிர்',
    musicOn: 'இசை இயக்கத்தில்',
    musicOff: 'இசை நிறுத்தப்பட்டது',
    nav: {
      home: 'முகப்பு',
      scan: 'ஸ்கேன்',
      crops: 'பயிர்கள்',
      more: 'மேலும்',
    },
    home: {
      greeting: 'வணக்கம் விவசாயி',
      subtitle: 'உங்கள் வயலின் நேரடி வானிலை மற்றும் அறிவார்ந்த பராமரிப்பு',
      locationLabel: 'தற்போதைய இடம்',
      useGps: 'GPS இடம் எடு',
      refreshWeather: 'புதுப்பி',
      gpsDenied: 'இருப்பிட அனுமதி மறுக்கப்பட்டது. கீழே உள்ள ஊரைத் தேர்வு செய்யவும் அல்லது அனுமதியை இயக்கவும்.',
      gpsUnavailable: 'இந்த சாதனத்தில் GPS கிடைக்கவில்லை. ஊரைத் தேர்வு செய்யவும்.',
      loadingWeather: 'நேரடி வானிலை தரவு பெறப்படுகிறது…',
      weatherError: 'நேரடி வானிலையைப் பெற முடியவில்லை.',
      retry: 'மீண்டும் முயற்சி',
      chooseLocationPrompt: 'நேரடி வானிலையைப் பார்க்க GPS அனுமதியை இயக்கவும் அல்லது நகரத்தைத் தேர்ந்தெடுக்கவும்:',
      manualLocationTag: 'தேர்ந்தெடுத்த இடம்',
      liveGpsTag: 'நேரடி GPS',
      feelsLike: 'உணரப்படுவது',
      rainfall: 'மழை அளவு',
      rainProb: 'மழை வாய்ப்பு',
      windSpeed: 'காற்றின் வேகம்',
      windDir: 'காற்றின் திசை',
      humidity: 'ஈரப்பதம்',
      todaySummary: 'இன்றைய வானிலை சுருக்கம்',
      nextHours: 'அடுத்த 12 மணி நேர முன்னறிவிப்பு',
      nextDays: 'அடுத்த 3 நாட்கள்',
      todayHighLow: 'அதிகபட்சம் / குறைந்தபட்சம்',
      quickScanTitle: 'AI தாவர மருத்துவர்',
      quickScanDesc: 'இலை புகைப்படம் எடுத்து நோய் மற்றும் பாதுகாப்பான பராமரிப்பு அறிந்திடுங்கள்.',
      quickCropsTitle: 'என் பயிர்கள்',
      quickCropsDesc: 'பயிர் வளர்ச்சி நிலைகள் மற்றும் அட்டவணை.',
      quickCropsEmpty: 'முதல் பயிரைச் சேர்த்து வளர்ச்சி அட்டவணையைப் பெறுங்கள்.',
      openScan: 'பயிர் ஸ்கேன் செய்',
      openCrops: 'பயிர்கள் பார்க்க',
      sourceLabel: 'நேரடி தரவு: Open-Meteo',
    },
    scan: {
      title: 'AI தாவர மருத்துவர்',
      subtitle: 'உங்கள் பயிரை ஸ்கேன் செய்து நோய் அறிகுறி மற்றும் பாதுகாப்பான தீர்வைப் பெறுங்கள்',
      takePhoto: 'புகைப்படம் எடு',
      takePhotoDesc: 'கேமராவைத் திறந்து இலையை நேரடியாகப் படம் எடுக்கவும்',
      uploadPhoto: 'படம் பதிவேற்று',
      uploadPhotoDesc: 'கேலரியிலிருந்து தாவர அல்லது இலைப் படத்தைத் தேர்ந்தெடுக்கவும்',
      trySample: 'மாதிரி இலைப் படத்தைச் சோதிக்கவும்',
      sampleNote: 'டெமோ சோதனைப் படம் (உண்மையான Gemini AI மூலம் பகுப்பாய்வு செய்யப்படும்)',
      cameraTitle: 'பயிர் கேமரா',
      capture: 'படம் எடு',
      cancelCamera: 'ரத்து',
      cameraPermissionErr: 'கேமரா அனுமதி கிடைக்கவில்லை. படம் பதிவேற்றும் விருப்பத்தைப் பயன்படுத்தவும்.',
      selectedImage: 'தேர்ந்தெடுக்கப்பட்ட படம்',
      changePhoto: 'மாற்று',
      analyzeBtn: 'AI மூலம் ஆய்வு செய்',
      scanningLabel: 'AI இலைப் பகுப்பாய்வு நடைபெறுகிறது…',
      scanSteps: [
        'இலைப் படம் தயாராகிறது…',
        'இலையின் நிறம் மற்றும் புள்ளிகள் ஆய்வு…',
        'பயிர் நோய் அறிகுறிகள் ஒப்பீடு…',
        'பாதுகாப்பான பராமரிப்பு வழிகாட்டல் தயாரிப்பு…',
      ],
      resultTitle: 'பரிசோதனை முடிவு',
      plantName: 'தாவரத்தின் பெயர்',
      detectedCondition: 'கண்டறியப்பட்ட நிலை',
      confidence: 'AI நம்பகத்தன்மை',
      severityLabel: 'தீவிர நிலை',
      severity: {
        none: 'நோய் இல்லை',
        low: 'குறைவு',
        moderate: 'மிதமானது',
        high: 'அதிகம்',
        unknown: 'தெளிவற்றது',
      },
      description: 'விளக்கம்',
      symptoms: 'அறிகுறிகள்',
      uncertainWarning: 'முக்கிய குறிப்பு: இந்தப் படத்தின் முடிவு முழுமையாகத் தெளிவாக இல்லை. தெளிவான இலைப் படத்தை மீண்டும் பதிவேற்றவும் அல்லது உள்ளூர் வேளாண்மை அலுவலரின் (KVK) ஆலோசனையைப் பெறவும்.',
      retakePhoto: 'வேறு படம் எடு',
      medicinesTitle: 'மருந்து பரிந்துரை வழிகாட்டி',
      medicinesSubtitle: 'விரிவான விவரங்களுக்கு கார்டைத் தட்டித் திருப்பவும்',
      sampleMedicineNotice: 'மாதிரி / குறிப்புத் தரவு: விலை மற்றும் பெயர்கள் வழிகாட்டுதலுக்காக மட்டுமே. தெளிப்பதற்கு முன் அங்கீகரிக்கப்பட்ட பாட்டில் லேபிள் அளவு மற்றும் வேளாண் நிபுணர் ஆலோசனையைப் பின்பற்றவும்.',
      tapToFlip: 'திருப்பிப் பார்க்க தட்டவும்',
      tapBack: 'முன்பக்கம் திரும்ப',
      brandLabel: 'பிராண்ட் குறிப்பு',
      priceLabel: 'மாதிரி விலை',
      packSizeLabel: 'பாட்டில் / பொட்டல அளவு',
      dosageLabel: 'பயன்படுத்தும் அளவு (லேபிள் படி)',
      methodLabel: 'பயன்படுத்தும் முறை',
      daysToUseLabel: 'இடைவெளி / நாட்கள்',
      durationLabel: 'சிகிச்சை காலம்',
      safetyLabel: 'பாதுகாப்பு முன்னெச்சரிக்கை',
      alternativesTitle: 'மாற்று மற்றும் இயற்கை முறைகள்',
      expertAdviceTitle: 'வேளாண் ஆலோசனை',
      healthyBadge: 'ஆரோக்கியமான பயிர்',
      scanAnother: 'மற்றொரு பயிர் ஸ்கேன்',
      errorTitle: 'பகுப்பாய்வு பிழை',
    },
    crops: {
      title: 'என் பயிர்கள்',
      subtitle: 'பயிர் வளர்ச்சி நிலைகள், உரம், நீர் மற்றும் அறுவடை அட்டவணை',
      myCropsTab: 'என் பயிர்கள்',
      addCropTab: 'பயிர் சேர்',
      emptyTitle: 'இன்னும் பயிர்கள் சேர்க்கப்படவில்லை',
      emptyDesc: 'உங்கள் பயிரைச் சேர்த்தால் விதைத்த நாள் அடிப்படையில் பயிர்-சார்ந்த வளர்ச்சி அட்டவணை மற்றும் நினைவூட்டல்கள் தானாகக் கணக்கிடப்படும்.',
      addFirstBtn: 'முதல் பயிர் சேர்',
      loadDemoBtn: 'மாதிரி பயிர்களை ஏற்று (டெமோ)',
      demoTag: 'டெமோ மாதிரி',
      cropType: 'பயிர் வகை',
      cropName: 'பயிரின் பெயர்',
      cropNamePlaceholder: 'எ.கா: தக்காளி, நெல், வாழை',
      variety: 'ரகம்',
      varietyPlaceholder: 'எ.கா: PKM-1, பொன்னி, G9',
      sowingDate: 'விதைத்த / நடவு தேதி',
      fieldLocation: 'வயலின் இடம்',
      fieldLocationPlaceholder: 'எ.கா: தஞ்சாவூர் வடக்கு நிலம்',
      useGpsFill: 'GPS',
      fieldSize: 'நிலத்தின் அளவு',
      unitAcre: 'ஏக்கர்',
      unitCent: 'சென்ட்',
      unitHectare: 'ஹெக்டேர்',
      notes: 'கூடுதல் குறிப்புகள் (விருப்பமானது)',
      notesPlaceholder: 'மண் வகை, பாசன முறை போன்றவை…',
      cropImage: 'பயிர் படம்',
      choosePhoto: 'படம் தேர்வு செய்',
      saveCrop: 'பயிரைச் சேமி',
      cropSaved: 'பயிர் சேமிக்கப்பட்டது!',
      deleteCrop: 'நீக்கு',
      daysAfterSowing: 'விதைத்த நாட்கள்',
      preSowing: 'விதைப்பு வரவுள்ளது',
      harvestEta: 'எதிர்பார்க்கப்படும் அறுவடை',
      currentStage: 'தற்போதைய நிலை',
      nextActivity: 'அடுத்த எதிர்பார்க்கப்படும் பணி',
      remindersTitle: 'நினைவூட்டல்கள் & வழிகாட்டுதல்',
      fertilizerLabel: 'உரம்',
      waterLabel: 'நீர்ப்பாசனம்',
      diseaseCheckLabel: 'நோய் ஆய்வு',
      treatmentLabel: 'பராமரிப்பு குறிப்பு',
      fullTimeline: 'முழு வளர்ச்சி அட்டவணை',
      dayRange: 'நாள்',
      completedLabel: 'முடிந்தது',
      activeLabel: 'நடப்பில்',
      upcomingLabel: 'வரவுள்ளது',
      customNotice: 'குறிப்பு: தனிப்பயன் பயிருக்கு பொதுவான அட்டவணை காட்டப்படுகிறது.',
      harvestReadyLabel: 'அறுவடைக்கு தயார் நிலை',
    },
    more: {
      title: 'மேலும்',
      subtitle: 'பசுமைத் தொழில் திட்ட விவரங்கள் மற்றும் இணையதளம்',
      overviewTab: 'திட்ட அறிமுகம்',
      webviewTab: 'இணையதளம் (Web View)',
      websiteUrlLabel: 'அதிகாரப்பூர்வ இணையதள முகவரி (URL)',
      websiteUrlPlaceholder: 'https://example.com',
      connectUrl: 'இணை',
      resetUrl: 'மீட்டமை',
      webviewNote: 'உங்கள் திட்ட இணையதள URL ஐக் கொடுத்தால் அது இங்கே உட்பொதிந்து திறக்கப்படும்.',
      webviewFallback: 'இணையதளம் இன்னும் இணைக்கப்படவில்லை. கீழே டெமோ தகவல் பக்கம் உள்ளது.',
      openOverview: 'அறிமுகப் பக்கம்',
      aboutTitle: 'பசுமைத் தொழில் பற்றி',
      aboutBody: 'பசுமைத் தொழில் என்பது விவசாயிகளுக்காக உருவாக்கப்பட்ட அறிவார்ந்த வேளாண்மை துணைப் பயன்பாடாகும். நேரடி GPS வானிலை, AI இலை நோய் கண்டறிதல், பயிர் வளர்ச்சி அட்டவணை மற்றும் தமிழ் குரல் AI உதவியாளர் ஆகியவற்றை எளிய முறையில் ஒரே இடத்தில் வழங்குகிறது.',
      purposeTitle: 'திட்டத்தின் நோக்கம்',
      purposeBody: 'விவசாயிகள் தங்கள் தாய்மொழியிலேயே உடனடி வானிலை முன்னறிவிப்பு, பயிர் நோய் விழிப்புணர்வு, மற்றும் பாதுகாப்பான பராமரிப்பு தகவல்களைப் பெற்று, நீர் மற்றும் இடுபொருள் செலவுகளை குறைக்க உதவுவது.',
      featuresTitle: 'முக்கிய அம்சங்கள்',
      features: [
        { title: 'நேரடி GPS வானிலை', desc: 'Open-Meteo API மூலம் உங்கள் இருப்பிட வெப்பநிலை, மழை வாய்ப்பு, காற்று மற்றும் ஈரப்பதம்.' },
        { title: 'AI தாவர மருத்துவர்', desc: 'கேமரா அல்லது கேலரி இலைப் படங்களை Gemini AI மூலம் ஆய்வு செய்து அறிகுறி மற்றும் மாற்று தீர்வுகள்.' },
        { title: 'பயிர் வளர்ச்சி கண்காணிப்பு', desc: 'நெல், தக்காளி, வாழை உள்ளிட்ட பயிர்களுக்கு தனித்தனி 6-நிலை வளர்ச்சி அட்டவணை.' },
        { title: 'தமிழ் குரல் AI உதவியாளர்', desc: 'தமிழ், English மற்றும் हिन्दी மொழிகளில் பேசி கேள்வி கேட்டு பதிலை ஒலியாகக் கேட்கலாம்.' },
      ],
      howItWorksTitle: 'இது எவ்வாறு செயல்படுகிறது',
      howItems: [
        { title: '1. AI தாவர மருத்துவர்', desc: 'இலையின் தெளிவான புகைப்படம் எடுக்கப்பட்டு, AI மாதிரி மூலம் புள்ளிகள், நிற மாற்றம் மற்றும் சாத்தியமான நோய்கள் ஆய்வு செய்யப்பட்டு, பாதுகாப்பான லேபிள் வழிகாட்டுதல் வழங்கப்படுகிறது.' },
        { title: '2. பயிர் கண்காணிப்பு', desc: 'பயிரைச் சேமித்தவுடன் விதைத்த தேதியிலிருந்து எத்தனை நாட்கள் ஆகிறது என்பதைக் கணக்கிட்டு உரம், நீர் மற்றும் நோய் ஆய்வு நினைவூட்டல்களைக் காட்டுகிறது.' },
        { title: '3. வானிலை கண்காணிப்பு', desc: 'சாதனத்தின் GPS அனுமதியுடன் நேரடி வானிலை மற்றும் அடுத்த 12 மணி நேர மழை வாய்ப்பைச் சுருக்கமாகக் காட்டுகிறது.' },
      ],
      audioTitle: 'பின்னணி இசை & அறிமுகம்',
      replayIntro: 'தொடக்க அனிமேஷனை மீண்டும் பார்க்க',
    },
    voice: {
      buttonLabel: 'குரல் AI',
      title: 'தமிழ் குரல் AI உதவியாளர்',
      subtitle: 'பயிர், நோய், உரம், வானிலை குறித்துப் பேசி அல்லது தட்டச்சு செய்து கேளுங்கள்',
      listening: 'கேட்டுக் கொண்டிருக்கிறேன்… பேசுங்கள்',
      tapToSpeak: 'பேச தட்டவும்',
      stopListening: 'நிறுத்து',
      thinking: 'பதில் தயாராகிறது…',
      speaking: 'பதில் வாசிக்கப்படுகிறது…',
      stopSpeaking: 'ஒலி நிறுத்து',
      readAloud: 'வாசித்து காட்டு',
      placeholder: 'உங்கள் விவசாயக் கேள்வியை எழுதுங்கள்…',
      send: 'அனுப்பு',
      micUnsupported: 'இந்த உலாவியில் குரல் பதிவு ஆதரிக்கப்படவில்லை. கீழே தட்டச்சு செய்து கேளுங்கள்.',
      examplesLabel: 'மாதிரி கேள்விகள்',
      examples: [
        'என்னுடைய தக்காளி செடியில் இலை மஞ்சளாக மாறுகிறது. என்ன செய்யலாம்?',
        'இன்றைய வானிலையில் பயிர்களுக்கு மருந்து தெளிக்கலாமா?',
        'நெல் வயலில் தூர் கட்டும் நேரத்தில் என்ன பராமரிப்பு செய்ய வேண்டும்?',
      ],
      clearChat: 'அழி',
      welcome: 'வணக்கம்! உங்கள் பயிர், இலை நோய், உரம் அல்லது வானிலை பற்றிய எந்தக் கேள்வியையும் தமிழ் குரலில் கேளுங்கள்.',
    },
  },
  en: {
    appName: 'Pasumai Thozhil',
    tagline: 'Smart Guardian of Agriculture.',
    enterApp: 'Get Started',
    skipIntro: 'Skip',
    musicOn: 'BGM On',
    musicOff: 'BGM Muted',
    nav: {
      home: 'Home',
      scan: 'Scan',
      crops: 'Add Crops',
      more: 'More',
    },
    home: {
      greeting: 'Welcome, Farmer',
      subtitle: 'Live weather and intelligent field guidance for your location',
      locationLabel: 'Current Location',
      useGps: 'Use GPS',
      refreshWeather: 'Refresh',
      gpsDenied: 'Location permission denied. Pick a city below or enable location access in browser settings.',
      gpsUnavailable: 'GPS is unavailable on this device. Choose a city below.',
      loadingWeather: 'Fetching live weather data…',
      weatherError: 'Unable to fetch live weather right now.',
      retry: 'Retry',
      chooseLocationPrompt: 'Enable GPS or select a nearby city for live Open-Meteo weather:',
      manualLocationTag: 'Selected City',
      liveGpsTag: 'Live GPS',
      feelsLike: 'Feels like',
      rainfall: 'Rainfall',
      rainProb: 'Rain Chance',
      windSpeed: 'Wind Speed',
      windDir: 'Direction',
      humidity: 'Humidity',
      todaySummary: "Today's Weather Summary",
      nextHours: 'Next 12 Hours Forecast',
      nextDays: 'Next 3 Days',
      todayHighLow: 'High / Low',
      quickScanTitle: 'AI Plant Doctor',
      quickScanDesc: 'Photograph a leaf for instant disease screening and safe guidance.',
      quickCropsTitle: 'My Crops',
      quickCropsDesc: 'Track crop-specific growth stages and reminders.',
      quickCropsEmpty: 'Add your first crop to calculate its stage-wise timeline.',
      openScan: 'Scan Crop',
      openCrops: 'View Crops',
      sourceLabel: 'Live data: Open-Meteo',
    },
    scan: {
      title: 'AI Plant Doctor',
      subtitle: 'Scan your crop leaf for disease detection and label-safe care guidance',
      takePhoto: 'Take Photo',
      takePhotoDesc: 'Open camera to photograph a plant or leaf directly',
      uploadPhoto: 'Upload Photo',
      uploadPhotoDesc: 'Choose an existing plant or leaf photo from gallery',
      trySample: 'Try Sample Tomato Leaf',
      sampleNote: 'Demo sample leaf — analyzed live by Gemini AI',
      cameraTitle: 'Crop Camera',
      capture: 'Capture',
      cancelCamera: 'Cancel',
      cameraPermissionErr: 'Camera access was unavailable. Please use Upload Photo instead.',
      selectedImage: 'Selected Image',
      changePhoto: 'Change',
      analyzeBtn: 'Analyze with AI',
      scanningLabel: 'Scanning plant image…',
      scanSteps: [
        'Preparing leaf image…',
        'Inspecting leaf spots and color patterns…',
        'Cross-checking crop disease indicators…',
        'Compiling safe treatment recommendations…',
      ],
      resultTitle: 'Diagnosis Result',
      plantName: 'Plant Name',
      detectedCondition: 'Detected Condition',
      confidence: 'AI Confidence',
      severityLabel: 'Severity',
      severity: {
        none: 'None',
        low: 'Low',
        moderate: 'Moderate',
        high: 'High',
        unknown: 'Uncertain',
      },
      description: 'Description',
      symptoms: 'Visible Symptoms',
      uncertainWarning: 'Important: This visual screening is uncertain. Please take another clear close-up photo in daylight or verify with your local agricultural officer.',
      retakePhoto: 'Take Another Photo',
      medicinesTitle: 'Treatment Reference Cards',
      medicinesSubtitle: 'Tap any card to flip for application details & safety',
      sampleMedicineNotice: 'Sample / reference product data: prices and examples are indicative only. Always verify approved product label dosage and consult a licensed agricultural expert.',
      tapToFlip: 'Tap to flip',
      tapBack: 'Tap to flip back',
      brandLabel: 'Brand Example',
      priceLabel: 'Indicative Price',
      packSizeLabel: 'Pack / Bottle Size',
      dosageLabel: 'Recommended Quantity',
      methodLabel: 'Application Method',
      daysToUseLabel: 'Usage Interval',
      durationLabel: 'Treatment Duration',
      safetyLabel: 'Safety Precautions',
      alternativesTitle: 'Alternative & Organic Treatments',
      expertAdviceTitle: 'Field Guidance',
      healthyBadge: 'Healthy Plant',
      scanAnother: 'Scan Another Crop',
      errorTitle: 'Analysis Error',
    },
    crops: {
      title: 'Add Crops',
      subtitle: 'Crop-specific timelines, fertilizer cues, irrigation & harvest tracking',
      myCropsTab: 'My Crops',
      addCropTab: 'Add New Crop',
      emptyTitle: 'No crops tracked yet',
      emptyDesc: 'Add a crop with its sowing date to calculate a tailored 6-stage growth schedule and reminders.',
      addFirstBtn: 'Add First Crop',
      loadDemoBtn: 'Load Sample Crops (Demo)',
      demoTag: 'Demo Sample',
      cropType: 'Crop Type',
      cropName: 'Crop Name',
      cropNamePlaceholder: 'e.g., Tomato, Paddy, Banana',
      variety: 'Variety',
      varietyPlaceholder: 'e.g., PKM-1, Ponni, G9',
      sowingDate: 'Sowing / Planting Date',
      fieldLocation: 'Field Location',
      fieldLocationPlaceholder: 'e.g., Thanjavur North Plot',
      useGpsFill: 'GPS',
      fieldSize: 'Field Size',
      unitAcre: 'Acre',
      unitCent: 'Cent',
      unitHectare: 'Hectare',
      notes: 'Optional Notes',
      notesPlaceholder: 'Soil type, drip setup, remarks…',
      cropImage: 'Crop Image',
      choosePhoto: 'Choose Photo',
      saveCrop: 'Save Crop',
      cropSaved: 'Crop saved to My Crops!',
      deleteCrop: 'Delete',
      daysAfterSowing: 'Days After Sowing',
      preSowing: 'Sowing upcoming',
      harvestEta: 'Estimated Harvest',
      currentStage: 'Current Stage',
      nextActivity: 'Next Expected Activity',
      remindersTitle: 'Reminders & Guidance',
      fertilizerLabel: 'Fertilizer',
      waterLabel: 'Irrigation',
      diseaseCheckLabel: 'Disease Check',
      treatmentLabel: 'Treatment Note',
      fullTimeline: 'Stage-wise Timeline',
      dayRange: 'Day',
      completedLabel: 'Completed',
      activeLabel: 'Active',
      upcomingLabel: 'Upcoming',
      customNotice: 'Note: Using a general 6-stage guideline for this custom crop.',
      harvestReadyLabel: 'Approaching / Ready to Harvest',
    },
    more: {
      title: 'More',
      subtitle: 'About Pasumai Thozhil and official project web view',
      overviewTab: 'Project Info',
      webviewTab: 'Website Web View',
      websiteUrlLabel: 'Official Website URL',
      websiteUrlPlaceholder: 'https://example.com',
      connectUrl: 'Connect',
      resetUrl: 'Reset',
      webviewNote: 'Enter your official project website URL to load it inside the embedded web view.',
      webviewFallback: 'No website URL is connected yet. Showing the clean project overview below.',
      openOverview: 'View Overview',
      aboutTitle: 'About Pasumai Thozhil',
      aboutBody: 'Pasumai Thozhil ("பசுமைத் தொழில்") is a smart agriculture companion designed to give farmers fast access to live GPS weather, AI-assisted plant leaf screening, crop-specific growth tracking, and multilingual voice guidance.',
      purposeTitle: 'App Purpose',
      purposeBody: 'To empower everyday farm decisions in Tamil, English, and Hindi with clear, label-responsible agricultural insights and real-time weather awareness.',
      featuresTitle: 'Core Features',
      features: [
        { title: 'Live GPS Weather', desc: 'Real-time temperature, rainfall forecast, rain probability, wind, and humidity via Open-Meteo.' },
        { title: 'AI Plant Doctor', desc: 'Camera & gallery leaf upload analyzed via Gemini AI with flip-style reference treatment cards.' },
        { title: 'Crop Growth Tracking', desc: 'Distinct 6-stage timelines for paddy, tomato, banana, chilli, cotton, groundnut, turmeric, onion & more.' },
        { title: 'Voice AI Assistant', desc: 'Speak or type questions in Tamil, English, or Hindi with spoken read-aloud responses.' },
      ],
      howItWorksTitle: 'How It Works',
      howItems: [
        { title: '1. AI Plant Doctor', desc: 'Upload a daylight leaf photo. Gemini visually checks symptoms, severity, and confidence, and suggests organic alternatives plus label-safe reference products.' },
        { title: '2. Crop Tracking', desc: 'Saved locally on your device, each crop calculates Days After Sowing (DAS) and surfaces fertilizer, irrigation, and inspection reminders for the current stage.' },
        { title: '3. Weather Monitoring', desc: 'Using device GPS coordinates (or a selected city), live weather forecasts help decide safe timing for irrigation and spraying.' },
      ],
      audioTitle: 'Ambient Audio & Intro',
      replayIntro: 'Replay Opening Animation',
    },
    voice: {
      buttonLabel: 'Voice AI',
      title: 'Voice AI Assistant',
      subtitle: 'Ask by voice or text about crops, pests, weather, or irrigation',
      listening: 'Listening… speak now',
      tapToSpeak: 'Tap to Speak',
      stopListening: 'Stop',
      thinking: 'Thinking…',
      speaking: 'Speaking reply…',
      stopSpeaking: 'Stop Audio',
      readAloud: 'Read Aloud',
      placeholder: 'Type your farming question…',
      send: 'Send',
      micUnsupported: 'Speech recognition is not supported in this browser. Type your question below.',
      examplesLabel: 'Try Asking',
      examples: [
        'My tomato leaves are turning yellow. What should I check?',
        'Based on today’s weather, is it safe to spray?',
        'What care is important during paddy tillering stage?',
      ],
      clearChat: 'Clear',
      welcome: 'Hello! Ask me anything about your crops, leaf symptoms, fertilizer timing, or today’s weather.',
    },
  },
  hi: {
    appName: 'पसुमै तोज़िल',
    tagline: 'कृषि का बुद्धिमान रक्षक।',
    enterApp: 'शुरू करें',
    skipIntro: 'छोड़ें',
    musicOn: 'संगीत चालू',
    musicOff: 'संगीत बंद',
    nav: {
      home: 'होम',
      scan: 'स्कैन',
      crops: 'फसलें',
      more: 'और',
    },
    home: {
      greeting: 'नमस्ते किसान भाई',
      subtitle: 'आपके स्थान का लाइव मौसम और स्मार्ट कृषि मार्गदर्शन',
      locationLabel: 'वर्तमान स्थान',
      useGps: 'GPS लें',
      refreshWeather: 'ताज़ा करें',
      gpsDenied: 'लोकेशन अनुमति अस्वीकृत। नीचे शहर चुनें या ब्राउज़र में लोकेशन चालू करें।',
      gpsUnavailable: 'इस डिवाइस पर GPS उपलब्ध नहीं है। नीचे शहर चुनें।',
      loadingWeather: 'लाइव मौसम जानकारी लोड हो रही है…',
      weatherError: 'अभी लाइव मौसम प्राप्त नहीं हो सका।',
      retry: 'पुनः प्रयास',
      chooseLocationPrompt: 'लाइव मौसम के लिए GPS चालू करें या नज़दीकी शहर चुनें:',
      manualLocationTag: 'चयनित शहर',
      liveGpsTag: 'लाइव GPS',
      feelsLike: 'महसूस तापमान',
      rainfall: 'वर्षा मात्रा',
      rainProb: 'बारिश संभावना',
      windSpeed: 'हवा गति',
      windDir: 'हवा दिशा',
      humidity: 'नमी',
      todaySummary: 'आज का मौसम सारांश',
      nextHours: 'अगले 12 घंटों का पूर्वानुमान',
      nextDays: 'अगले 3 दिन',
      todayHighLow: 'अधिकतम / न्यूनतम',
      quickScanTitle: 'AI पादप डॉक्टर',
      quickScanDesc: 'पत्ती की फोटो लेकर रोग पहचान और सुरक्षित देखभाल जानें।',
      quickCropsTitle: 'मेरी फसलें',
      quickCropsDesc: 'फसल के विकास चरण और अनुस्मारक देखें।',
      quickCropsEmpty: 'विकास समय-सारणी देखने के लिए पहली फसल जोड़ें।',
      openScan: 'फसल स्कैन करें',
      openCrops: 'फसलें देखें',
      sourceLabel: 'लाइव डेटा: Open-Meteo',
    },
    scan: {
      title: 'AI पादप डॉक्टर',
      subtitle: 'रोग लक्षण और सुरक्षित सलाह के लिए अपनी फसल स्कैन करें',
      takePhoto: 'फोटो लें',
      takePhotoDesc: 'कैमरा खोलकर सीधे पत्ती की फोटो खींचें',
      uploadPhoto: 'फोटो अपलोड करें',
      uploadPhotoDesc: 'गैलरी से पौधे या पत्ती की फोटो चुनें',
      trySample: 'नमूना टमाटर पत्ती आज़माएं',
      sampleNote: 'डेमो नमूना फोटो — Gemini AI द्वारा लाइव जांचा जाएगा',
      cameraTitle: 'फसल कैमरा',
      capture: 'खींचें',
      cancelCamera: 'रद्द करें',
      cameraPermissionErr: 'कैमरा अनुमति नहीं मिली। कृपया फोटो अपलोड करें।',
      selectedImage: 'चुनी हुई फोटो',
      changePhoto: 'बदलें',
      analyzeBtn: 'AI से जांच करें',
      scanningLabel: 'फोटो का विश्लेषण हो रहा है…',
      scanSteps: [
        'फोटो तैयार की जा रही है…',
        'पत्ती के रंग व धब्बों की जांच…',
        'रोग लक्षणों का मिलान…',
        'सुरक्षित देखभाल सुझाव तैयार…',
      ],
      resultTitle: 'जांच परिणाम',
      plantName: 'पौधे का नाम',
      detectedCondition: 'पहचानी गई स्थिति',
      confidence: 'AI विश्वास स्तर',
      severityLabel: 'गंभीरता',
      severity: {
        none: 'कोई रोग नहीं',
        low: 'कम',
        moderate: 'मध्यम',
        high: 'अधिक',
        unknown: 'अस्पष्ट',
      },
      description: 'विवरण',
      symptoms: 'लक्षण',
      uncertainWarning: 'महत्वपूर्ण: यह जांच पूरी तरह स्पष्ट नहीं है। दिन की रोशनी में स्पष्ट फोटो लें या स्थानीय कृषि अधिकारी से जांच कराएं।',
      retakePhoto: 'दूसरी फोटो लें',
      medicinesTitle: 'दवा संदर्भ कार्ड',
      medicinesSubtitle: 'उपयोग विधि और सुरक्षा देखने के लिए कार्ड पलटें',
      sampleMedicineNotice: 'नमूना / संदर्भ उत्पाद डेटा: कीमतें और नाम केवल जानकारी के लिए हैं। छिड़काव से पहले प्रमाणित बोतल लेबल और कृषि विशेषज्ञ की सलाह अवश्य लें।',
      tapToFlip: 'पलटने के लिए टैप करें',
      tapBack: 'वापस पलटें',
      brandLabel: 'ब्रांड उदाहरण',
      priceLabel: 'अनुमानित कीमत',
      packSizeLabel: 'पैक / बोतल आकार',
      dosageLabel: 'मात्रा (लेबल अनुसार)',
      methodLabel: 'प्रयोग विधि',
      daysToUseLabel: 'अंतराल / दिन',
      durationLabel: 'उपचार अवधि',
      safetyLabel: 'सुरक्षा सावधानियां',
      alternativesTitle: 'वैकल्पिक और जैविक उपाय',
      expertAdviceTitle: 'कृषि मार्गदर्शन',
      healthyBadge: 'स्वस्थ पौधा',
      scanAnother: 'अन्य फसल स्कैन करें',
      errorTitle: 'विश्लेषण त्रुटि',
    },
    crops: {
      title: 'मेरी फसलें',
      subtitle: 'फसल-वार विकास अवस्था, खाद, सिंचाई और कटाई समय-सारणी',
      myCropsTab: 'मेरी फसलें',
      addCropTab: 'फसल जोड़ें',
      emptyTitle: 'अभी कोई फसल नहीं जोड़ी गई',
      emptyDesc: 'बुवाई तिथि के साथ फसल जोड़कर 6-चरणीय विकास योजना और अनुस्मारक पाएं।',
      addFirstBtn: 'पहली फसल जोड़ें',
      loadDemoBtn: 'नमूना फसलें लोड करें (डेमो)',
      demoTag: 'डेमो नमूना',
      cropType: 'फसल का प्रकार',
      cropName: 'फसल का नाम',
      cropNamePlaceholder: 'जैसे: टमाटर, धान, केला',
      variety: 'किस्म',
      varietyPlaceholder: 'जैसे: PKM-1, पोन्नी, G9',
      sowingDate: 'बुवाई / रोपाई तिथि',
      fieldLocation: 'खेत का स्थान',
      fieldLocationPlaceholder: 'जैसे: तंजावुर उत्तरी खेत',
      useGpsFill: 'GPS',
      fieldSize: 'खेत का आकार',
      unitAcre: 'एकड़',
      unitCent: 'सेंट',
      unitHectare: 'हेक्टेयर',
      notes: 'अतिरिक्त नोट्स (वैकल्पिक)',
      notesPlaceholder: 'मिट्टी का प्रकार, सिंचाई तरीका…',
      cropImage: 'फसल फोटो',
      choosePhoto: 'फोटो चुनें',
      saveCrop: 'फसल सहेजें',
      cropSaved: 'फसल सहेजी गई!',
      deleteCrop: 'हटाएं',
      daysAfterSowing: 'बुवाई के बाद दिन',
      preSowing: 'बुवाई आने वाली है',
      harvestEta: 'अनुमानित कटाई',
      currentStage: 'वर्तमान अवस्था',
      nextActivity: 'अगली अपेक्षित गतिविधि',
      remindersTitle: 'अनुस्मारक और सुझाव',
      fertilizerLabel: 'उर्वरक / खाद',
      waterLabel: 'सिंचाई',
      diseaseCheckLabel: 'रोग जांच',
      treatmentLabel: 'उपचार नोट',
      fullTimeline: 'पूर्ण विकास समय-सारणी',
      dayRange: 'दिन',
      completedLabel: 'पूर्ण',
      activeLabel: 'सक्रिय',
      upcomingLabel: 'आगामी',
      customNotice: 'नोट: इस कस्टम फसल के लिए सामान्य 6-चरणीय समय-सारणी दिख रही है।',
      harvestReadyLabel: 'कटाई के लिए तैयार',
    },
    more: {
      title: 'और',
      subtitle: 'पसुमै तोज़िल की जानकारी और आधिकारिक वेबसाइट',
      overviewTab: 'परियोजना परिचय',
      webviewTab: 'वेबसाइट (Web View)',
      websiteUrlLabel: 'आधिकारिक वेबसाइट URL',
      websiteUrlPlaceholder: 'https://example.com',
      connectUrl: 'जोड़ें',
      resetUrl: 'रीसेट',
      webviewNote: 'आधिकारिक वेबसाइट का URL दर्ज करके उसे ऐप के भीतर खोलें।',
      webviewFallback: 'अभी कोई वेबसाइट URL जुड़ा नहीं है। नीचे डेमो परिचय पृष्ठ दिखाया गया है।',
      openOverview: 'परिचय देखें',
      aboutTitle: 'पसुमै तोज़िल के बारे में',
      aboutBody: 'पसुमै तोज़िल किसानों के लिए लाइव GPS मौसम, AI पत्ती जांच, फसल-वार विकास समय-सारणी और बहुभाषी आवाज़ सहायक वाला आधुनिक कृषि ऐप है।',
      purposeTitle: 'ऐप का उद्देश्य',
      purposeBody: 'तमिल, अंग्रेज़ी और हिन्दी में सटीक मौसम और सुरक्षित फसल जानकारी देकर किसानों के निर्णयों को सरल बनाना।',
      featuresTitle: 'मुख्य विशेषताएं',
      features: [
        { title: 'लाइव GPS मौसम', desc: 'Open-Meteo द्वारा वास्तविक तापमान, वर्षा संभावना, हवा और नमी।' },
        { title: 'AI पादप डॉक्टर', desc: 'कैमरा/गैलरी फोटो का Gemini AI विश्लेषण और फ्लिप दवा संदर्भ कार्ड।' },
        { title: 'फसल ट्रैकिंग', desc: 'धान, टमाटर, केला, मिर्च, मूंगफली, कपास आदि की अलग 6-चरणीय योजना।' },
        { title: 'वॉइस AI सहायक', desc: 'बोलकर या लिखकर सवाल पूछें और जवाब आवाज़ में सुनें।' },
      ],
      howItWorksTitle: 'यह कैसे काम करता है',
      howItems: [
        { title: '1. AI पादप डॉक्टर', desc: 'दिन की रोशनी में पत्ती की फोटो अपलोड करें। AI लक्षण व गंभीरता जांचकर जैविक उपाय और सुरक्षित संदर्भ दिखाता है।' },
        { title: '2. फसल ट्रैकिंग', desc: 'स्थानीय स्टोरेज में सुरक्षित रिकॉर्ड के आधार पर खाद, पानी और रोग जांच की समय-सारणी बनती है।' },
        { title: '3. मौसम निगरानी', desc: 'GPS लोकेशन से वास्तविक मौसम और बारिश संभावना सिंचाई व छिड़काव का सही समय बताती है।' },
      ],
      audioTitle: 'पृष्ठभूमि संगीत व परिचय',
      replayIntro: 'प्रारंभिक एनीमेशन दोबारा देखें',
    },
    voice: {
      buttonLabel: 'वॉइस AI',
      title: 'वॉइस AI सहायक',
      subtitle: 'फसल, रोग, खाद या मौसम के बारे में बोलकर या लिखकर पूछें',
      listening: 'सुन रहा हूँ… बोलिए',
      tapToSpeak: 'बोलने के लिए टैप करें',
      stopListening: 'रोकें',
      thinking: 'जवाब तैयार हो रहा है…',
      speaking: 'जवाब सुनाया जा रहा है…',
      stopSpeaking: 'ऑडियो रोकें',
      readAloud: 'पढ़कर सुनाएं',
      placeholder: 'अपना कृषि प्रश्न लिखें…',
      send: 'भेजें',
      micUnsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। नीचे टाइप करके पूछें।',
      examplesLabel: 'पूछकर देखें',
      examples: [
        'मेरे टमाटर के पौधे की पत्तियां पीली हो रही हैं। क्या करें?',
        'आज के मौसम में क्या छिड़काव करना सुरक्षित है?',
        'धान में कल्ले निकलने पर क्या देखभाल करें?',
      ],
      clearChat: 'साफ करें',
      welcome: 'नमस्ते! अपनी फसल, पत्तियों के लक्षण, खाद या आज के मौसम के बारे में कुछ भी पूछें।',
    },
  },
};
