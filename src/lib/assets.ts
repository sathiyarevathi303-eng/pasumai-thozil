export const APP_ASSETS = {
  heroFarm: '/src/assets/images/hero_tamilnadu_farm_1797864771344.jpg',
  sampleTomatoBlight: '/src/assets/images/sample_tomato_blight_1797864770929.jpg',
  cropPaddy: '/src/assets/images/crop_paddy_field_1797864771501.jpg',
  cropTomato: '/src/assets/images/crop_tomato_vine_1797864772763.jpg',
  cropBanana: '/src/assets/images/crop_banana_plantation_1797945248924.jpg',
  cropPulses: '/src/assets/images/crop_pulses_groundnut_1797945248739.jpg',
  cropTurmeric: '/src/assets/images/crop_turmeric_spices_1797945277104.jpg',
  medicineNeem: '/src/assets/images/medicine_neem_spray_1797864772292.jpg',
  medicineFungicide: '/src/assets/images/medicine_fungicide_bottle_1797864772632.jpg',
} as const;

export const TN_PRESET_LOCATIONS = [
  { key: 'thanjavur', lat: 10.787, lon: 79.1378, name: { ta: 'தஞ்சாவூர்', en: 'Thanjavur', hi: 'तंजावुर' } },
  { key: 'coimbatore', lat: 11.0168, lon: 76.9558, name: { ta: 'கோயம்புத்தூர்', en: 'Coimbatore', hi: 'कोयंबटूर' } },
  { key: 'madurai', lat: 9.9252, lon: 78.1198, name: { ta: 'மதுரை', en: 'Madurai', hi: 'मदुरै' } },
  { key: 'erode', lat: 11.341, lon: 77.7172, name: { ta: 'ஈரோடு', en: 'Erode', hi: 'इरोड' } },
  { key: 'salem', lat: 11.6643, lon: 78.146, name: { ta: 'சேலம்', en: 'Salem', hi: 'सेलम' } },
  { key: 'trichy', lat: 10.7905, lon: 78.7047, name: { ta: 'திருச்சிராப்பள்ளி', en: 'Tiruchirappalli', hi: 'तिरुचिरापल्ली' } },
  { key: 'chennai', lat: 13.0827, lon: 80.2707, name: { ta: 'சென்னை', en: 'Chennai', hi: 'चेन्नई' } },
] as const;
