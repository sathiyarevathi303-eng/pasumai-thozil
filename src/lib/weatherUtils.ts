import { Language } from '../types';

export function windDegreesToDirection(deg: number, lang: Language): string {
  const dirs: Record<Language, string[]> = {
    en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    ta: ['வடக்கு', 'வடகிழக்கு', 'கிழக்கு', 'தென்கிழக்கு', 'தெற்கு', 'தென்மேற்கு', 'மேற்கு', 'வடமேற்கு'],
    hi: ['उत्तर', 'उ.पू.', 'पूर्व', 'द.पू.', 'दक्षिण', 'द.प.', 'पश्चिम', 'उ.प.'],
  };
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return dirs[lang][idx];
}

export function describeWeatherCode(
  code: number,
  lang: Language
): { label: string; kind: 'sun' | 'cloud' | 'rain' | 'storm' | 'fog' } {
  if (code === 0) {
    return {
      kind: 'sun',
      label: lang === 'ta' ? 'தெளிவான வானம்' : lang === 'hi' ? 'साफ़ आसमान' : 'Clear Sky',
    };
  }
  if (code === 1 || code === 2) {
    return {
      kind: 'sun',
      label: lang === 'ta' ? 'பகுதி மேகமூட்டம்' : lang === 'hi' ? 'आंशिक बादल' : 'Partly Cloudy',
    };
  }
  if (code === 3) {
    return {
      kind: 'cloud',
      label: lang === 'ta' ? 'மேகமூட்டம்' : lang === 'hi' ? 'घने बादल' : 'Overcast',
    };
  }
  if (code === 45 || code === 48) {
    return {
      kind: 'fog',
      label: lang === 'ta' ? 'மூடுபனி' : lang === 'hi' ? 'कोहरा' : 'Mist / Fog',
    };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      kind: 'rain',
      label: lang === 'ta' ? 'மழை வாய்ப்பு' : lang === 'hi' ? 'वर्षा' : 'Rain / Showers',
    };
  }
  if (code >= 95) {
    return {
      kind: 'storm',
      label: lang === 'ta' ? 'இடியுடன் மழை' : lang === 'hi' ? 'आंधी-तूफान व वर्षा' : 'Thunderstorm',
    };
  }
  return {
    kind: 'cloud',
    label: lang === 'ta' ? 'மிதமான மேகம்' : lang === 'hi' ? 'हल्के बादल' : 'Cloudy',
  };
}

export function buildTodayWeatherSummary(
  tempMax: number,
  tempMin: number,
  rainProbMax: number,
  rainSum: number,
  windMax: number,
  lang: Language
): string {
  if (lang === 'ta') {
    const rainNote =
      rainProbMax >= 55
        ? `இன்று ${rainProbMax}% மழை வாய்ப்பு (${rainSum.toFixed(1)} மி.மீ). மருந்து தெளிப்பதை ஒத்திவைப்பது நல்லது.`
        : rainProbMax >= 25
        ? `லேசான மழை வாய்ப்பு (${rainProbMax}%). காலை நேர வயல் பணிகளுக்கு ஏற்றது.`
        : 'இன்று வறண்ட வானிலை. நீர்ப்பாசனம் மற்றும் இலைத் தெளிப்புக்கு ஏற்ற நாள்.';
    return `வெப்பநிலை ${Math.round(tempMin)}°C முதல் ${Math.round(tempMax)}°C வரை, காற்று அதிகபட்சம் ${Math.round(windMax)} கி.மீ/மணி. ${rainNote}`;
  }
  if (lang === 'hi') {
    const rainNote =
      rainProbMax >= 55
        ? `आज ${rainProbMax}% बारिश की संभावना (${rainSum.toFixed(1)} मिमी)। छिड़काव टालना बेहतर है।`
        : rainProbMax >= 25
        ? `हल्की बारिश की संभावना (${rainProbMax}%)। सुबह के कृषि कार्य उपयुक्त हैं।`
        : 'आज मौसम शुष्क रहेगा। सिंचाई और पत्तियों पर छिड़काव के लिए अच्छा दिन है।';
    return `तापमान ${Math.round(tempMin)}°C से ${Math.round(tempMax)}°C, हवा अधिकतम ${Math.round(windMax)} किमी/घंटा। ${rainNote}`;
  }
  const rainNote =
    rainProbMax >= 55
      ? `High rain chance today (${rainProbMax}%, ${rainSum.toFixed(1)} mm) — consider delaying foliar spraying.`
      : rainProbMax >= 25
      ? `Light chance of rain (${rainProbMax}%). Morning field work is ideal.`
      : 'Dry skies expected today — suitable for irrigation and scheduled field care.';
  return `Temperatures between ${Math.round(tempMin)}°C and ${Math.round(tempMax)}°C with gusts up to ${Math.round(windMax)} km/h. ${rainNote}`;
}
