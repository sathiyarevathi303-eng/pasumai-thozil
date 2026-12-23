import 'dotenv/config';
import express, { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 45,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment and try again.' },
});
app.use('/api/', apiLimiter);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function mapLanguageName(lang: string): string {
  if (lang === 'ta') return 'Tamil (தமிழ்)';
  if (lang === 'hi') return 'Hindi (हिन्दी)';
  return 'English';
}

function isTransientGeminiError(err: unknown): boolean {
  const raw = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    raw.includes('503') ||
    raw.includes('504') ||
    raw.includes('429') ||
    raw.includes('unavailable') ||
    raw.includes('high demand') ||
    raw.includes('overloaded') ||
    raw.includes('temporarily') ||
    raw.includes('deadline') ||
    raw.includes('timeout') ||
    raw.includes('resource_exhausted') ||
    raw.includes('internal')
  );
}

const FAST_MODEL_CHAIN: Array<{
  model: string;
  thinkingLevel: 'minimal' | 'low';
}> = [
  { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' },
  { model: 'gemini-4-hydrogen', thinkingLevel: 'low' },
  { model: 'gemini-helium', thinkingLevel: 'minimal' },
];

async function createInteractionWithFallback(
  ai: GoogleGenAI,
  params: {
    input: unknown;
    system_instruction?: string;
    response_format?: Record<string, unknown>;
  }
) {
  let lastError: unknown;
  for (let i = 0; i < FAST_MODEL_CHAIN.length; i += 1) {
    const candidate = FAST_MODEL_CHAIN[i];
    try {
      const interaction = await ai.interactions.create({
        model: candidate.model,
        input: params.input as Parameters<typeof ai.interactions.create>[0]['input'],
        ...(params.system_instruction ? { system_instruction: params.system_instruction } : {}),
        ...(params.response_format
          ? {
              response_format: params.response_format as Parameters<
                typeof ai.interactions.create
              >[0]['response_format'],
            }
          : {}),
        generation_config: { thinking_level: candidate.thinkingLevel },
        store: false,
      });
      return { interaction, modelUsed: candidate.model };
    } catch (err) {
      lastError = err;
      if (!isTransientGeminiError(err) || i === FAST_MODEL_CHAIN.length - 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * (i + 1)));
    }
  }
  throw lastError;
}

function formatGeminiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw === 'MISSING_GEMINI_API_KEY') {
    return {
      status: 503,
      code: 'MISSING_API_KEY',
      message: 'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.',
    };
  }
  const lower = raw.toLowerCase();
  if (lower.includes('403') || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'API key was rejected by the AI service. Please verify your key in Settings > Secrets.',
    };
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'RATE_LIMIT',
      message: 'AI service quota or rate limit reached. Please try again in a moment.',
    };
  }
  if (lower.includes('503') || lower.includes('high demand') || lower.includes('unavailable') || lower.includes('overloaded')) {
    return {
      status: 503,
      code: 'HIGH_DEMAND',
      message: 'AI service is temporarily busy due to high demand. Please wait a few seconds and tap Retry.',
    };
  }
  return {
    status: 502,
    code: 'AI_UPSTREAM_ERROR',
    message: raw.slice(0, 260) || 'Unable to reach AI analysis service right now.',
  };
}

function sanitizeImagePayload(imageBase64: string, mimeType?: string) {
  const cleanMime =
    mimeType && /^image\/(jpeg|jpg|png|webp|gif)$/i.test(mimeType)
      ? mimeType.toLowerCase() === 'image/jpg'
        ? 'image/jpeg'
        : mimeType.toLowerCase()
      : 'image/jpeg';
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  return { cleanMime, cleanBase64 };
}

function deriveWeatherAlerts(
  current: { temperature: number; humidity: number; windSpeed: number; precipitation: number },
  today: { tempMax: number; rainSum: number; rainProbMax: number; windSpeedMax: number },
  daily: Array<{ date: string; rainSum: number; rainProbMax: number; tempMax: number }>,
  lang: string
) {
  const alerts: Array<{ level: 'high' | 'moderate' | 'info'; code: string; title: string; advice: string }> = [];

  const isTa = lang === 'ta';
  const isHi = lang === 'hi';

  const maxRainNext48 = Math.max(today.rainSum, daily[1]?.rainSum ?? 0);
  const maxProbNext48 = Math.max(today.rainProbMax, daily[1]?.rainProbMax ?? 0);

  if (maxRainNext48 >= 15 || maxProbNext48 >= 75) {
    alerts.push({
      level: 'high',
      code: 'HEAVY_RAIN',
      title: isTa ? 'கனமழை எச்சரிக்கை' : isHi ? 'भारी बारिश की चेतावनी' : 'Heavy Rain Alert',
      advice: isTa
        ? 'அடுத்த 48 மணி நேரத்தில் மழை அதிகமாக இருக்கலாம். உரம்/மருந்து தெளிப்பதைத் தள்ளி வைத்து வடிகால் வாய்க்கால்களைச் சுத்தப்படுத்தவும்.'
        : isHi
        ? 'अगले 48 घंटों में तेज बारिश की संभावना है। छिड़काव रोकें और जल निकासी साफ रखें।'
        : 'High rainfall expected within 48 hours. Postpone spraying/fertilizer and clear field drainage.',
    });
  }

  if (today.tempMax >= 37 || current.temperature >= 36) {
    alerts.push({
      level: 'moderate',
      code: 'HEAT_STRESS',
      title: isTa ? 'உயர் வெப்ப எச்சரிக்கை' : isHi ? 'उच्च तापमान चेतावनी' : 'Heat Stress Risk',
      advice: isTa
        ? 'அதிகாலை அல்லது மாலை வேளையில் மட்டும் பாசனம் செய்யவும். ஈரப்பதம் காக்க மூடாக்கு (Mulching) இடவும்.'
        : isHi
        ? 'सुबह जल्दी या शाम को सिंचाई करें और नमी बचाने के लिए मल्चिंग करें।'
        : 'Irrigate only during early morning or evening. Use light mulching to reduce moisture loss.',
    });
  }

  if (today.windSpeedMax >= 25 || current.windSpeed >= 22) {
    alerts.push({
      level: 'moderate',
      code: 'HIGH_WIND',
      title: isTa ? 'வேகமான காற்று எச்சரிக்கை' : isHi ? 'तेज़ हवा की चेतावनी' : 'High Wind Advisory',
      advice: isTa
        ? 'காற்று அதிகம் உள்ளபோது மருந்து தெளிக்க வேண்டாம்; தெளிப்பு மற்ற இடங்களில் சிதறும்.'
        : isHi
        ? 'तेज़ हवा के दौरान छिड़काव से बचें; इससे दवा का बहाव हो सकता है।'
        : 'Avoid foliar spraying during strong winds to prevent spray drift and uneven coverage.',
    });
  }

  if (current.humidity >= 82 && current.temperature >= 20 && current.temperature <= 32) {
    alerts.push({
      level: 'info',
      code: 'FUNGAL_RISK',
      title: isTa ? 'பூஞ்சை நோய் அபாய ஈரப்பதம்' : isHi ? 'फफूंद रोग जोखिम नमी' : 'Humid Fungal Risk Window',
      advice: isTa
        ? 'ஈரப்பதம் அதிகம் உள்ளது. இலைகளில் புள்ளிகள் அல்லது அழுகல் அறிகுறிகளைக் கண்காணிக்கவும்.'
        : isHi
        ? 'नमी अधिक है। पत्तियों पर धब्बे या सड़न के शुरुआती लक्षणों की जांच करें।'
        : 'High humidity favors fungal leaf diseases. Inspect dense foliage and improve airflow.',
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      level: 'info',
      code: 'SAFE_WINDOW',
      title: isTa ? 'வழக்கமான வயல் பணிக்கு ஏற்ற வானிலை' : isHi ? 'सामान्य खेती कार्य के लिए अनुकूल' : 'Favorable Field Window',
      advice: isTa
        ? 'இன்று மழை மற்றும் காற்று மிதமாக உள்ளதால் வழக்கமான பராமரிப்பு மற்றும் அதிகாலை தெளிப்பு பணிகளைச் செய்யலாம்.'
        : isHi
        ? 'आज मौसम संतुलित है। सामान्य देखभाल और सुबह का छिड़काव सुरक्षित रूप से किया जा सकता है।'
        : 'Moderate weather today. Suitable for routine monitoring, irrigation, and early-morning spraying.',
    });
  }

  return alerts;
}

// 0. Health Endpoint (No secrets leaked)
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      openMeteoLive: true,
      agmarknetConfigured: Boolean(process.env.DATA_GOV_IN_API_KEY),
      iotHardwareConnected: false,
    },
  });
});

// 1. Live GPS Weather Proxy (Open-Meteo 7-day + Alerts + Reverse Geocode)
app.get('/api/weather', async (req: Request, res: Response) => {
  try {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    const lang = typeof req.query.lang === 'string' ? req.query.lang : 'ta';

    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
    }

    const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
    weatherUrl.searchParams.set('latitude', lat.toFixed(4));
    weatherUrl.searchParams.set('longitude', lon.toFixed(4));
    weatherUrl.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m,is_day'
    );
    weatherUrl.searchParams.set(
      'hourly',
      'temperature_2m,precipitation_probability,precipitation,weather_code,relative_humidity_2m'
    );
    weatherUrl.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max'
    );
    weatherUrl.searchParams.set('timezone', 'auto');
    weatherUrl.searchParams.set('forecast_days', '7');

    const geoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      lat.toFixed(4)
    )}&longitude=${encodeURIComponent(lon.toFixed(4))}&localityLanguage=${encodeURIComponent(
      lang === 'ta' ? 'ta' : lang === 'hi' ? 'hi' : 'en'
    )}`;

    const [weatherResp, geoResp] = await Promise.all([
      fetch(weatherUrl.toString(), { signal: AbortSignal.timeout(10000) }),
      fetch(geoUrl, { signal: AbortSignal.timeout(6000) }).catch(() => null),
    ]);

    if (!weatherResp.ok) {
      return res.status(502).json({ error: 'Live weather service returned an unexpected response.' });
    }

    const weatherData = (await weatherResp.json()) as {
      timezone?: string;
      current?: {
        time: string;
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        precipitation: number;
        rain: number;
        weather_code: number;
        wind_speed_10m: number;
        wind_direction_10m: number;
        is_day: number;
      };
      hourly?: {
        time: string[];
        temperature_2m: number[];
        precipitation_probability: number[];
        precipitation: number[];
        weather_code: number[];
        relative_humidity_2m: number[];
      };
      daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_sum: number[];
        precipitation_probability_max: number[];
        wind_speed_10m_max: number[];
      };
    };

    let placeName = '';
    if (geoResp && geoResp.ok) {
      try {
        const geo = (await geoResp.json()) as {
          city?: string;
          locality?: string;
          principalSubdivision?: string;
        };
        const parts = [geo.locality || geo.city, geo.principalSubdivision].filter(Boolean);
        placeName = parts.join(', ');
      } catch {
        placeName = '';
      }
    }

    const currentIso = weatherData.current?.time ?? '';
    const currentHourPrefix = currentIso.slice(0, 13);
    const hourlyTimes = weatherData.hourly?.time ?? [];
    let startIdx = hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix));
    if (startIdx < 0) startIdx = 0;

    const nextHours = hourlyTimes.slice(startIdx, startIdx + 12).map((time, offset) => {
      const idx = startIdx + offset;
      return {
        time,
        temp: weatherData.hourly?.temperature_2m[idx] ?? 0,
        rainProb: weatherData.hourly?.precipitation_probability[idx] ?? 0,
        precipitation: weatherData.hourly?.precipitation[idx] ?? 0,
        weatherCode: weatherData.hourly?.weather_code[idx] ?? 0,
        humidity: weatherData.hourly?.relative_humidity_2m[idx] ?? 0,
      };
    });

    const currentOut = {
      temperature: weatherData.current?.temperature_2m ?? 0,
      apparentTemperature: weatherData.current?.apparent_temperature ?? 0,
      humidity: weatherData.current?.relative_humidity_2m ?? 0,
      precipitation: weatherData.current?.precipitation ?? 0,
      rain: weatherData.current?.rain ?? 0,
      weatherCode: weatherData.current?.weather_code ?? 0,
      windSpeed: weatherData.current?.wind_speed_10m ?? 0,
      windDirection: weatherData.current?.wind_direction_10m ?? 0,
      isDay: weatherData.current?.is_day ?? 1,
    };

    const todayDaily = {
      tempMax: weatherData.daily?.temperature_2m_max[0] ?? currentOut.temperature,
      tempMin: weatherData.daily?.temperature_2m_min[0] ?? currentOut.temperature,
      rainSum: weatherData.daily?.precipitation_sum[0] ?? 0,
      rainProbMax: weatherData.daily?.precipitation_probability_max[0] ?? 0,
      windSpeedMax: weatherData.daily?.wind_speed_10m_max[0] ?? 0,
      weatherCode: weatherData.daily?.weather_code[0] ?? currentOut.weatherCode,
    };

    const nextDays = (weatherData.daily?.time ?? []).map((date, idx) => ({
      date,
      weatherCode: weatherData.daily?.weather_code[idx] ?? 0,
      tempMax: weatherData.daily?.temperature_2m_max[idx] ?? 0,
      tempMin: weatherData.daily?.temperature_2m_min[idx] ?? 0,
      rainSum: weatherData.daily?.precipitation_sum[idx] ?? 0,
      rainProbMax: weatherData.daily?.precipitation_probability_max[idx] ?? 0,
      windSpeedMax: weatherData.daily?.wind_speed_10m_max[idx] ?? 0,
    }));

    const alerts = deriveWeatherAlerts(currentOut, todayDaily, nextDays, lang);

    return res.json({
      source: 'Open-Meteo Live API',
      fetchedAt: new Date().toISOString(),
      location: {
        lat,
        lon,
        placeName: placeName || `${lat.toFixed(3)}°N, ${lon.toFixed(3)}°E`,
        timezone: weatherData.timezone || 'auto',
      },
      current: currentOut,
      today: todayDaily,
      hourly: nextHours,
      daily: nextDays,
      alerts,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to fetch live weather.';
    return res.status(502).json({ error: msg });
  }
});

// 2. AI Plant Doctor (Multimodal Disease Screening)
const imageBodySchema = z.object({
  imageBase64: z.string().min(100),
  mimeType: z.string().optional(),
  language: z.string().optional(),
});

app.post('/api/analyze-plant', async (req: Request, res: Response) => {
  try {
    const parsedBody = imageBodySchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({ error: 'Valid plant image data is required.' });
    }
    const { imageBase64, mimeType, language } = parsedBody.data;
    const { cleanMime, cleanBase64 } = sanitizeImagePayload(imageBase64, mimeType);
    if (cleanBase64.length < 100) {
      return res.status(400).json({ error: 'Invalid image payload.' });
    }

    const targetLang = mapLanguageName(language || 'ta');
    const ai = getGeminiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        isPlantImage: { type: 'boolean' },
        plantName: { type: 'string' },
        diseaseName: { type: 'string' },
        isHealthy: { type: 'boolean' },
        isUncertain: { type: 'boolean' },
        confidencePercent: { type: 'integer' },
        severity: { type: 'string' },
        description: { type: 'string' },
        symptoms: { type: 'array', items: { type: 'string' } },
        expertAdvice: { type: 'string' },
        medicines: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              brandExample: { type: 'string' },
              category: { type: 'string' },
              indicativePriceINR: { type: 'integer' },
              packSize: { type: 'string' },
              recommendedDosage: { type: 'string' },
              applicationMethod: { type: 'string' },
              daysToUse: { type: 'string' },
              treatmentDuration: { type: 'string' },
              safetyPrecautions: { type: 'string' },
            },
            required: [
              'name',
              'brandExample',
              'category',
              'indicativePriceINR',
              'packSize',
              'recommendedDosage',
              'applicationMethod',
              'daysToUse',
              'treatmentDuration',
              'safetyPrecautions',
            ],
          },
        },
        alternativeTreatments: { type: 'array', items: { type: 'string' } },
      },
      required: [
        'isPlantImage',
        'plantName',
        'diseaseName',
        'isHealthy',
        'isUncertain',
        'confidencePercent',
        'severity',
        'description',
        'symptoms',
        'expertAdvice',
        'medicines',
        'alternativeTreatments',
      ],
    };

    const prompt = `You are a careful, responsible agricultural plant pathologist assisting farmers in India.
Analyze this plant/crop image carefully and respond strictly in ${targetLang} for all human-readable text fields (keep "severity" strictly as one of: "none", "low", "moderate", "high", "unknown"; keep "category" strictly as one of: "organic", "fungicide", "bactericide", "insecticide", "nutrient").

Critical safety rules:
1. If the photo does NOT show a plant/leaf clearly, or is blurry/dark/ambiguous, set isUncertain: true, confidencePercent below 60, and ask the farmer to upload a clear close-up photo or verify with a local agricultural officer (வேளாண்மை அலுவலர் / KVK).
2. Do NOT present AI predictions as guaranteed diagnoses. Do NOT invent unverified chemical dosages — explicitly remind the farmer to verify the approved CIBRC printed product label dosage.
3. Indicative prices in INR must be realistic approximate demo references.
4. Always provide practical organic and cultural alternatives.
5. Return valid JSON matching the schema.`;

    const { interaction, modelUsed } = await createInteractionWithFallback(ai, {
      input: [
        { type: 'image', mime_type: cleanMime, data: cleanBase64 },
        { type: 'text', text: prompt },
      ],
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) {
      return res.status(502).json({ error: 'AI returned an empty analysis response. Please retry.' });
    }

    const parsed = JSON.parse(outputText);
    return res.json({
      ...parsed,
      modelUsed,
      analyzedAt: new Date().toISOString(),
      disclaimer:
        'AI visual screening & sample reference product data — not a guaranteed diagnosis. Always verify printed product labels and consult a local agriculture officer (KVK).',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 3. AI Pest Identification (Separate IPM Module)
app.post('/api/identify-pest', async (req: Request, res: Response) => {
  try {
    const parsedBody = imageBodySchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({ error: 'Valid crop or insect photo is required.' });
    }
    const { imageBase64, mimeType, language } = parsedBody.data;
    const { cleanMime, cleanBase64 } = sanitizeImagePayload(imageBase64, mimeType);
    const targetLang = mapLanguageName(language || 'ta');
    const ai = getGeminiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        isUncertain: { type: 'boolean' },
        pestName: { type: 'string' },
        affectedCrop: { type: 'string' },
        severity: { type: 'string' },
        confidencePercent: { type: 'integer' },
        damageSymptoms: { type: 'array', items: { type: 'string' } },
        ipmStrategies: { type: 'array', items: { type: 'string' } },
        biologicalControls: { type: 'array', items: { type: 'string' } },
        preventionTips: { type: 'array', items: { type: 'string' } },
        safetyGuidance: { type: 'string' },
        description: { type: 'string' },
      },
      required: [
        'isUncertain',
        'pestName',
        'affectedCrop',
        'severity',
        'confidencePercent',
        'damageSymptoms',
        'ipmStrategies',
        'biologicalControls',
        'preventionTips',
        'safetyGuidance',
        'description',
      ],
    };

    const prompt = `You are an agricultural entomologist practicing Integrated Pest Management (IPM) for Indian farmers.
Inspect this photo for agricultural pests or insect damage. Reply in ${targetLang} (keep "severity" strictly one of: "none", "low", "moderate", "high", "unknown").
Prioritize cultural, mechanical (sticky traps, pheromone traps), and biological controls (neem oil, Trichogramma, ladybirds) BEFORE chemical options. Never invent chemical dosages — always advise checking CIBRC-approved product labels and consulting KVK/agricultural officers. Return strict JSON.`;

    const { interaction, modelUsed } = await createInteractionWithFallback(ai, {
      input: [
        { type: 'image', mime_type: cleanMime, data: cleanBase64 },
        { type: 'text', text: prompt },
      ],
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) return res.status(502).json({ error: 'Empty pest analysis response.' });
    return res.json({
      ...JSON.parse(outputText),
      modelUsed,
      analyzedAt: new Date().toISOString(),
      disclaimer:
        'Visual AI screening only. Confirm pest identity with your local KVK/agricultural extension officer before chemical application.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 4. AI Crop Recommendation Engine
const cropRecSchema = z.object({
  language: z.string().optional(),
  district: z.string().max(100).optional(),
  soilType: z.string().max(80),
  ph: z.number().min(3).max(10).optional(),
  nitrogen: z.number().min(0).max(5000).optional(),
  phosphorus: z.number().min(0).max(5000).optional(),
  potassium: z.number().min(0).max(5000).optional(),
  season: z.string().max(60),
  irrigation: z.string().max(80),
  areaAcres: z.number().positive().max(10000),
  weatherSummary: z.string().max(300).optional(),
});

app.post('/api/recommend-crops', async (req: Request, res: Response) => {
  try {
    const parsedBody = cropRecSchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({ error: 'Please provide valid soil, season, and farm inputs.' });
    }
    const d = parsedBody.data;
    const targetLang = mapLanguageName(d.language || 'ta');
    const ai = getGeminiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        recommendations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              cropName: { type: 'string' },
              suitabilityScore: { type: 'integer' },
              durationDays: { type: 'string' },
              waterRequirement: { type: 'string' },
              reason: { type: 'string' },
              rotationTip: { type: 'string' },
              riskNote: { type: 'string' },
            },
            required: ['cropName', 'suitabilityScore', 'durationDays', 'waterRequirement', 'reason', 'rotationTip', 'riskNote'],
          },
        },
        generalAdvice: { type: 'string' },
      },
      required: ['recommendations', 'generalAdvice'],
    };

    const prompt = `You are a Tamil Nadu & Indian agronomy advisor. Recommend 4 practical crops suited for these farmer inputs. Reply strictly in ${targetLang}.
Inputs:
- District/Region: ${d.district || 'Tamil Nadu'}
- Soil Type: ${d.soilType}
- Soil pH: ${d.ph ?? 'Not provided'}
- NPK (kg/ha): N=${d.nitrogen ?? 'NA'}, P=${d.phosphorus ?? 'NA'}, K=${d.potassium ?? 'NA'}
- Season: ${d.season}
- Irrigation: ${d.irrigation}
- Area: ${d.areaAcres} acres
- Weather Context: ${d.weatherSummary || 'Normal tropical'}
Return realistic suitability scores (0–100), duration, water needs, rotation advice, and honest risk notes. Never guarantee yields or profits.`;

    const { interaction } = await createInteractionWithFallback(ai, {
      input: prompt,
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) return res.status(502).json({ error: 'Empty recommendation response.' });
    return res.json({
      ...JSON.parse(outputText),
      generatedAt: new Date().toISOString(),
      disclaimer: 'AI agronomic estimate — validate variety selection with local TNAU/KVK guidelines.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 5. AI Soil Health Analyzer (Lab values OR lab report image)
const soilSchema = z.object({
  language: z.string().optional(),
  fieldName: z.string().max(120).optional(),
  soilType: z.string().max(80),
  ph: z.number().min(0).max(14).optional(),
  nitrogen: z.number().min(0).max(5000).optional(),
  phosphorus: z.number().min(0).max(5000).optional(),
  potassium: z.number().min(0).max(5000).optional(),
  ec: z.number().min(0).max(100).optional(),
  organicCarbon: z.number().min(0).max(30).optional(),
  imageBase64: z.string().optional(),
  mimeType: z.string().optional(),
});

app.post('/api/analyze-soil', async (req: Request, res: Response) => {
  try {
    const parsedBody = soilSchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({ error: 'Invalid soil parameter values.' });
    }
    const d = parsedBody.data;
    const targetLang = mapLanguageName(d.language || 'ta');
    const ai = getGeminiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        healthRating: { type: 'string' },
        healthScore: { type: 'integer' },
        summary: { type: 'string' },
        deficiencies: { type: 'array', items: { type: 'string' } },
        recommendations: { type: 'array', items: { type: 'string' } },
        organicImprovements: { type: 'array', items: { type: 'string' } },
        suitableCrops: { type: 'array', items: { type: 'string' } },
        labNote: { type: 'string' },
      },
      required: [
        'healthRating',
        'healthScore',
        'summary',
        'deficiencies',
        'recommendations',
        'organicImprovements',
        'suitableCrops',
        'labNote',
      ],
    };

    const promptText = `You are a soil science advisor helping farmers in India interpret soil test data. Respond in ${targetLang}.
Field: ${d.fieldName || 'Main Plot'}
Soil Type: ${d.soilType}
Measured Lab Inputs: pH=${d.ph ?? 'Not provided'}, N=${d.nitrogen ?? 'Not provided'} kg/ha, P=${d.phosphorus ?? 'Not provided'} kg/ha, K=${d.potassium ?? 'Not provided'} kg/ha, EC=${d.ec ?? 'Not provided'} dS/m, Organic Carbon=${d.organicCarbon ?? 'Not provided'}%.
CRITICAL HONESTY RULE: If an image is attached, treat it ONLY as a printed soil-lab report document to read values from. Never claim a raw photograph of dirt/soil alone can determine lab-grade NPK, pH, EC, or Organic Carbon. Remind farmers to get an official Soil Health Card lab test when values are missing.`;

    const inputPayload = d.imageBase64
      ? [
          {
            type: 'image',
            mime_type: sanitizeImagePayload(d.imageBase64, d.mimeType).cleanMime,
            data: sanitizeImagePayload(d.imageBase64, d.mimeType).cleanBase64,
          },
          { type: 'text', text: promptText },
        ]
      : promptText;

    const { interaction } = await createInteractionWithFallback(ai, {
      input: inputPayload,
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) return res.status(502).json({ error: 'Empty soil analysis response.' });
    return res.json({
      ...JSON.parse(outputText),
      analyzedAt: new Date().toISOString(),
      disclaimer:
        'A raw soil photograph cannot measure exact NPK, pH, or micronutrients. Use an authorized soil testing lab / Soil Health Card for accurate dosage planning.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 6. Live Agricultural Market Prices (Official data.gov.in AGMARKNET API ONLY — zero demo data)
const AGMARKNET_RESOURCE_URL = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';
const MARKET_CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedMarketResult {
  fetchedAt: string;
  records: Array<{
    commodity: string;
    variety?: string;
    grade?: string;
    market: string;
    district: string;
    state: string;
    minPrice: number;
    maxPrice: number;
    modalPrice: number;
    unit: string;
    arrivalDate: string;
    trend: 'up' | 'down' | 'stable';
  }>;
  ts: number;
}

const marketCache = new Map<string, CachedMarketResult>();
const agmarknetHistory = new Map<string, Array<{ date: string; minPrice: number; maxPrice: number; modalPrice: number }>>();

function recordPriceHistorySnapshot(
  commodity: string,
  market: string,
  date: string,
  minPrice: number,
  maxPrice: number,
  modalPrice: number
) {
  if (!date || modalPrice <= 0) return;
  const key = `${commodity.trim().toLowerCase()}|${market.trim().toLowerCase()}`;
  const list = agmarknetHistory.get(key) || [];
  const idx = list.findIndex((p) => p.date === date);
  const entry = { date, minPrice, maxPrice, modalPrice };
  if (idx >= 0) list[idx] = entry;
  else list.push(entry);
  list.sort((a, b) => a.date.localeCompare(b.date));
  agmarknetHistory.set(key, list.slice(-30));
}

function getPriceHistoryFor(commodity: string, market: string) {
  const key = `${commodity.trim().toLowerCase()}|${market.trim().toLowerCase()}`;
  return agmarknetHistory.get(key) || [];
}

app.get('/api/market-prices', async (req: Request, res: Response) => {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const stateParam = typeof req.query.state === 'string' ? req.query.state.trim() : 'Tamil Nadu';
  const districtParam = typeof req.query.district === 'string' ? req.query.district.trim() : '';
  const marketFilter = typeof req.query.market === 'string' ? req.query.market.trim().toLowerCase() : '';
  const forceRefresh = req.query.refresh === '1';
  const apiKey = process.env.DATA_GOV_IN_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      sourceMode: 'unconfigured',
      sourceLabel: 'Official data.gov.in AGMARKNET API',
      error:
        'DATA_GOV_IN_API_KEY is not configured in backend .env. Verified live AGMARKNET mandi prices are unavailable until the API key is set on the server.',
      fetchedAt: new Date().toISOString(),
      records: [],
    });
  }

  const cacheKey = `${stateParam.toLowerCase()}|${districtParam.toLowerCase()}|${query.toLowerCase()}`;
  const cached = marketCache.get(cacheKey);
  if (!forceRefresh && cached && Date.now() - cached.ts < MARKET_CACHE_TTL_MS) {
    const filtered = marketFilter
      ? cached.records.filter((r) => r.market.toLowerCase().includes(marketFilter))
      : cached.records;
    return res.json({
      sourceMode: 'live',
      sourceLabel: 'Official data.gov.in AGMARKNET API (cached)',
      fetchedAt: cached.fetchedAt,
      cached: true,
      records: filtered.map((r) => ({
        ...r,
        history: getPriceHistoryFor(r.commodity, r.market),
      })),
    });
  }

  try {
    const url = new URL(AGMARKNET_RESOURCE_URL);
    url.searchParams.set('api-key', apiKey);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '100');
    if (stateParam && stateParam.toLowerCase() !== 'all') {
      url.searchParams.set('filters[state]', stateParam);
    }
    if (districtParam) {
      url.searchParams.set('filters[district]', districtParam);
    }
    if (query) {
      url.searchParams.set('filters[commodity]', query);
    }

    const resp = await fetch(url.toString(), { signal: AbortSignal.timeout(12000) });
    if (!resp.ok) {
      const detail = resp.status === 403 ? 'API key rejected by data.gov.in.' : `Upstream returned HTTP ${resp.status}.`;
      return res.status(502).json({
        sourceMode: 'error',
        sourceLabel: 'Official data.gov.in AGMARKNET API',
        error: `Unable to fetch live AGMARKNET data. ${detail}`,
        fetchedAt: new Date().toISOString(),
        records: [],
      });
    }

    const json = (await resp.json()) as {
      records?: Array<Record<string, string>>;
      message?: string;
    };

    const rawRecords = Array.isArray(json.records) ? json.records : [];
    const normalized = rawRecords
      .map((r) => {
        const commodity = (r.commodity || '').trim();
        const marketName = (r.market || '').trim();
        const district = (r.district || '').trim();
        const market = [marketName, district].filter(Boolean).join(', ') || 'Unknown Market';
        const state = (r.state || stateParam || '').trim();
        const minPrice = Number(r.min_price) || 0;
        const maxPrice = Number(r.max_price) || 0;
        const modalPrice = Number(r.modal_price) || 0;
        const arrivalDate = (r.arrival_date || '').trim();

        if (!commodity || modalPrice <= 0) return null;
        recordPriceHistorySnapshot(commodity, market, arrivalDate, minPrice, maxPrice, modalPrice);
        const hist = getPriceHistoryFor(commodity, market);
        let trend: 'up' | 'down' | 'stable' = 'stable';
        if (hist.length >= 2) {
          const prev = hist[hist.length - 2].modalPrice;
          const curr = hist[hist.length - 1].modalPrice;
          if (curr > prev) trend = 'up';
          else if (curr < prev) trend = 'down';
        }
        return {
          commodity,
          variety: (r.variety || '').trim() || undefined,
          grade: (r.grade || '').trim() || undefined,
          market,
          district,
          state,
          minPrice,
          maxPrice,
          modalPrice,
          unit: '₹ / Quintal',
          arrivalDate,
          trend,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const fetchedAt = new Date().toISOString();
    marketCache.set(cacheKey, { fetchedAt, records: normalized, ts: Date.now() });

    const filtered = marketFilter
      ? normalized.filter((r) => r.market.toLowerCase().includes(marketFilter))
      : normalized;

    return res.json({
      sourceMode: 'live',
      sourceLabel: 'Official data.gov.in AGMARKNET API',
      fetchedAt,
      cached: false,
      records: filtered.map((r) => ({
        ...r,
        history: getPriceHistoryFor(r.commodity, r.market),
      })),
    });
  } catch (err) {
    return res.status(502).json({
      sourceMode: 'error',
      sourceLabel: 'Official data.gov.in AGMARKNET API',
      error:
        err instanceof Error && err.name === 'TimeoutError'
          ? 'data.gov.in AGMARKNET request timed out. Please retry.'
          : 'Unable to reach official data.gov.in AGMARKNET service right now.',
      fetchedAt: new Date().toISOString(),
      records: [],
    });
  }
});

// 7. AI Price Trend Forecast (Explicitly Labeled Estimate using Verified Price Context)
const forecastSchema = z.object({
  commodity: z.string().min(1).max(80),
  currentModalPrice: z.number().positive().max(500000),
  market: z.string().max(100).optional(),
  history: z
    .array(z.object({ date: z.string(), modalPrice: z.number() }))
    .max(30)
    .optional(),
  language: z.string().optional(),
});

app.post('/api/price-forecast', async (req: Request, res: Response) => {
  try {
    const parsedBody = forecastSchema.safeParse(req.body);
    if (!parsedBody.success) return res.status(400).json({ error: 'Valid commodity and modal price required.' });
    const d = parsedBody.data;
    const targetLang = mapLanguageName(d.language || 'ta');
    const ai = getGeminiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        outlook: { type: 'string' },
        confidenceLevel: { type: 'string' },
        weeklyEstimates: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string' },
              estimatedPrice: { type: 'integer' },
            },
            required: ['label', 'estimatedPrice'],
          },
        },
        factors: { type: 'array', items: { type: 'string' } },
        sellingAdvice: { type: 'string' },
      },
      required: ['outlook', 'confidenceLevel', 'weeklyEstimates', 'factors', 'sellingAdvice'],
    };

    const histText =
      d.history && d.history.length > 0
        ? d.history.map((h) => `${h.date}: ₹${h.modalPrice}`).join(', ')
        : 'Only today snapshot available.';

    const prompt = `Provide a cautious, illustrative 4-week seasonal mandi price trend ESTIMATE for ${d.commodity} at ${d.market || 'market'} starting from verified AGMARKNET modal price ₹${d.currentModalPrice}/quintal.
Observed history: ${histText}.
Reply in ${targetLang}.
Important: Never guarantee future market prices. Label outlook conservatively (low/moderate confidence) and generate 5 data points ("Now", "Wk +1", "Wk +2", "Wk +3", "Wk +4").`;

    const { interaction } = await createInteractionWithFallback(ai, {
      input: prompt,
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });
    const outputText = interaction.output_text?.trim();
    if (!outputText) return res.status(502).json({ error: 'Empty forecast response.' });
    return res.json({
      ...JSON.parse(outputText),
      isEstimate: true,
      disclaimer:
        'Illustrative AI market estimate based on verified current AGMARKNET rate — actual mandi prices fluctuate based on arrivals, weather, and demand. Not financial advice.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 8. Smart Irrigation Schedule Advisor
const irrigationSchema = z.object({
  cropName: z.string().max(100),
  soilType: z.string().max(80),
  moisturePercent: z.number().min(0).max(100),
  stage: z.string().max(100).optional(),
  rainNext48Mm: z.number().min(0).max(500).optional(),
  rainProbPct: z.number().min(0).max(100).optional(),
  language: z.string().optional(),
});

app.post('/api/irrigation-plan', async (req: Request, res: Response) => {
  try {
    const parsedBody = irrigationSchema.safeParse(req.body);
    if (!parsedBody.success) return res.status(400).json({ error: 'Valid irrigation input required.' });
    const d = parsedBody.data;
    const rainMm = d.rainNext48Mm ?? 0;
    const rainProb = d.rainProbPct ?? 0;
    const isTa = d.language === 'ta';
    const isHi = d.language === 'hi';

    let action = 'water_today';
    let recommendation = '';
    let nextCheckHours = 24;

    if (rainMm >= 8 || rainProb >= 70) {
      action = 'skip_rain';
      nextCheckHours = 48;
      recommendation = isTa
        ? 'அடுத்த 48 மணி நேரத்தில் மழை வாய்ப்பு அதிகம் என்பதால் இன்று நீர்ப்பாசனத்தைத் தள்ளி வைக்கவும்.'
        : isHi
        ? 'अगले 48 घंटों में बारिश की संभावना अधिक है, इसलिए आज सिंचाई स्थगित करें।'
        : 'Rain is likely within 48 hours. Pause scheduled irrigation and reassess after rainfall.';
    } else if (d.moisturePercent >= 65) {
      action = 'skip_moist';
      nextCheckHours = 36;
      recommendation = isTa
        ? 'மண் ஈரப்பதம் போதுமான அளவு உள்ளது. அதிக நீர் தேங்காமல் தவிர்க்கவும்.'
        : isHi
        ? 'मिट्टी में पर्याप्त नमी है। अतिरिक्त सिंचाई से बचें।'
        : 'Soil moisture is sufficient. Hold irrigation to prevent waterlogging and root stress.';
    } else if (d.moisturePercent < 35) {
      action = 'water_urgent';
      nextCheckHours = 12;
      recommendation = isTa
        ? 'மண் ஈரப்பதம் குறைவாக உள்ளது. அதிகாலை அல்லது மாலை வேளையில் உடனடியாக நீர் பாய்ச்சவும்.'
        : isHi
        ? 'मिट्टी में नमी कम है। सुबह या शाम को जल्द सिंचाई करें।'
        : 'Soil moisture is low. Irrigate promptly during early morning or evening hours.';
    } else {
      recommendation = isTa
        ? 'இன்று மாலை மிதமான அளவு நீர் பாய்ச்சுவது பயிர் வளர்ச்சிக்கு உகந்தது.'
        : isHi
        ? 'आज शाम हल्की/मध्यम सिंचाई फसल के लिए उपयुक्त है।'
        : 'Schedule moderate irrigation this evening to maintain optimal root-zone moisture.';
    }

    return res.json({
      action,
      recommendation,
      nextCheckHours,
      sensorMode: 'manual_input',
      iotNote: 'ESP32 / IoT hardware is currently disconnected; calculation uses your manual moisture reading and weather forecast.',
    });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to compute irrigation plan.' });
  }
});

// 9. Ready ESP32 / IoT Sensor Contract Endpoint (No fake sensors claimed)
const iotSchema = z.object({
  deviceId: z.string().max(80),
  soilMoisturePct: z.number().min(0).max(100),
  temperatureC: z.number().min(-10).max(70).optional(),
  humidityPct: z.number().min(0).max(100).optional(),
});

app.post('/api/iot/readings', (req: Request, res: Response) => {
  const parsed = iotSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid IoT telemetry payload.' });
  return res.json({
    accepted: true,
    mode: 'contract_preview',
    receivedAt: new Date().toISOString(),
    reading: parsed.data,
    note: 'IoT gateway contract verified. Hardware provisioning is required for live automated ingestion.',
  });
});

// 10. Context-Aware Multilingual Voice AI Assistant
app.post('/api/assistant', async (req: Request, res: Response) => {
  try {
    const { message, language, weatherContext, cropsContext, extraContext, history } = req.body as {
      message?: string;
      language?: string;
      weatherContext?: string;
      cropsContext?: string;
      extraContext?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Question message is required.' });
    }

    const targetLang = mapLanguageName(language || 'ta');
    const ai = getGeminiClient();

    const contextLines: string[] = [];
    if (weatherContext) contextLines.push(`Current Local Weather: ${weatherContext}`);
    if (cropsContext) contextLines.push(`Farmer's Tracked Crops: ${cropsContext}`);
    if (extraContext) contextLines.push(`Additional Farm Context: ${extraContext}`);

    const systemInstruction = `You are "பசுமைத் தொழில்" (Pasumai Thozhil), a friendly, practical, trustworthy smart agriculture assistant for farmers in India (especially Tamil Nadu).
Always reply clearly, naturally, and concisely in ${targetLang} using simple everyday words that are pleasant when read aloud via Text-to-Speech (avoid markdown symbols like **, #, bullet asterisks, or tables). Keep responses to 3–5 helpful sentences unless more detail is needed.
Safety rules:
- Never invent chemical dosages; advise following approved product label instructions or consulting a local agricultural officer (KVK / வேளாண்மை விரிவாக்க மையம்).
- Cover crop care, yellowing leaves, pest/disease signs, irrigation, soil health, schemes, market considerations, weather-smart farm advice, fertilizer timing, and organic remedies.
${contextLines.length ? '\nLive App Context:\n' + contextLines.join('\n') : ''}`;

    const inputSteps: Array<
      | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
      | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
    > = [];

    if (Array.isArray(history)) {
      for (const h of history.slice(-6)) {
        if (h.role === 'user' && h.text?.trim()) {
          inputSteps.push({ type: 'user_input', content: [{ type: 'text', text: h.text.trim() }] });
        } else if (h.role === 'assistant' && h.text?.trim()) {
          inputSteps.push({ type: 'model_output', content: [{ type: 'text', text: h.text.trim() }] });
        }
      }
    }
    inputSteps.push({ type: 'user_input', content: [{ type: 'text', text: message.trim() }] });

    const { interaction } = await createInteractionWithFallback(ai, {
      system_instruction: systemInstruction,
      input: inputSteps,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) return res.status(502).json({ error: 'Assistant returned an empty response.' });
    return res.json({ reply });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 11. AI Seed Recommendation Engine (Marketplace-integrated)
const seedRecSchema = z.object({
  language: z.string().optional(),
  location: z.string().min(1).max(120),
  soilType: z.string().min(1).max(80),
  soilTestSummary: z.string().max(400).optional(),
  season: z.string().min(1).max(80),
  waterAvailability: z.string().min(1).max(80),
  cropPreference: z.string().max(100).optional(),
});

app.post('/api/recommend-seeds', async (req: Request, res: Response) => {
  try {
    const parsedBody = seedRecSchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({ error: 'Please provide valid location, soil type, season, and water availability.' });
    }
    const d = parsedBody.data;
    const targetLang = mapLanguageName(d.language || 'ta');
    const ai = getGeminiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        recommendations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              cropName: { type: 'string' },
              variety: { type: 'string' },
              matchCategory: {
                type: 'string',
                enum: ['paddy', 'wheat', 'maize', 'millet', 'groundnut', 'cotton', 'vegetable', 'fruit', 'pulses', 'oilseed', 'organic', 'other'],
              },
              suitableSeason: { type: 'string' },
              soilCompatibility: { type: 'string' },
              waterRequirement: { type: 'string' },
              climateConsiderations: { type: 'string' },
              durationNote: { type: 'string' },
              cautionNote: { type: 'string' },
            },
            required: [
              'cropName',
              'variety',
              'matchCategory',
              'suitableSeason',
              'soilCompatibility',
              'waterRequirement',
              'climateConsiderations',
              'durationNote',
              'cautionNote',
            ],
          },
        },
        generalAdvice: { type: 'string' },
      },
      required: ['recommendations', 'generalAdvice'],
    };

    const prompt = `You are a responsible agronomy advisor helping farmers in India (especially Tamil Nadu) choose potentially suitable seed varieties.
Respond strictly in ${targetLang} for all human-readable text fields (keep "matchCategory" strictly as one of: "paddy", "wheat", "maize", "millet", "groundnut", "cotton", "vegetable", "fruit", "pulses", "oilseed", "organic", "other").

Farmer Inputs:
- Farm Location: ${d.location}
- Soil Type: ${d.soilType}
- Soil Test Results / Notes: ${d.soilTestSummary?.trim() || 'Not provided'}
- Target Season: ${d.season}
- Water Availability: ${d.waterAvailability}
- Crop Preference: ${d.cropPreference?.trim() || 'Open to suitable recommendations'}

Suggest 4 practical, widely recognized seed crops & varieties (such as TNAU / ICAR / regional public-domain varieties where appropriate).
Critical safety & honesty rules:
1. Clearly distinguish these as general AI suggestions — never present them as certified official prescriptions.
2. NEVER guarantee germination percentage, yield, disease immunity, profit, or crop success.
3. Recommend confirming seed suitability and seed lot certification with a local Agricultural Officer (வேளாண்மை அலுவலர் / KVK / Seed Certification Department).
4. Include honest water, soil, and climate caution notes.`;

    const { interaction, modelUsed } = await createInteractionWithFallback(ai, {
      input: prompt,
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) {
      return res.status(502).json({ error: 'AI returned an empty seed recommendation response. Please retry.' });
    }

    return res.json({
      ...JSON.parse(outputText),
      modelUsed,
      generatedAt: new Date().toISOString(),
      disclaimer:
        'AI-generated educational suggestions only — not verified official agricultural advice. Germination, yield, and crop performance are never guaranteed. Confirm varieties with your local TNAU/KVK officer.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 12. AI Agricultural Waste Analyzer (Photo or Description -> Reuse Opportunities)
const wasteAnalyzeSchema = z.object({
  imageBase64: z.string().optional(),
  mimeType: z.string().optional(),
  wasteTypeHint: z.string().max(80).optional(),
  notes: z.string().max(400).optional(),
  language: z.string().optional(),
});

app.post('/api/analyze-waste', async (req: Request, res: Response) => {
  try {
    const parsedBody = wasteAnalyzeSchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({ error: 'Please upload a valid photo or enter a short waste description.' });
    }
    const d = parsedBody.data;
    if ((!d.imageBase64 || d.imageBase64.length < 100) && !d.wasteTypeHint?.trim() && !d.notes?.trim()) {
      return res.status(400).json({ error: 'Provide either a waste photograph or a material name/description.' });
    }

    const targetLang = mapLanguageName(d.language || 'ta');
    const ai = getGeminiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        isUncertain: { type: 'boolean' },
        confidencePercent: { type: 'integer' },
        possibleWasteType: { type: 'string' },
        suggestedCategory: {
          type: 'string',
          enum: ['crop_residue', 'coconut_waste', 'animal_manure', 'organic_material', 'biomass', 'reusable_material', 'other'],
        },
        materialDescription: { type: 'string' },
        storageConsiderations: { type: 'string' },
        marketValueNote: { type: 'string' },
        uncertaintyNote: { type: 'string' },
        utilizationIdeas: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              productType: { type: 'string' },
              processingMethod: { type: 'string' },
              equipmentNeeded: { type: 'string' },
              potentialMarketUse: { type: 'string' },
              safetyNote: { type: 'string' },
            },
            required: ['title', 'productType', 'processingMethod', 'equipmentNeeded', 'potentialMarketUse', 'safetyNote'],
          },
        },
      },
      required: [
        'isUncertain',
        'confidencePercent',
        'possibleWasteType',
        'suggestedCategory',
        'materialDescription',
        'storageConsiderations',
        'marketValueNote',
        'uncertaintyNote',
        'utilizationIdeas',
      ],
    };

    const promptText = `You are a sustainable agriculture & farm circular-economy specialist helping Indian farmers (especially Tamil Nadu).
Identify the agricultural waste or reusable farm material from the provided photo and/or hint, and suggest 3 to 5 practical utilization ideas.
Respond strictly in ${targetLang} for all human-readable fields (keep "suggestedCategory" strictly one of: "crop_residue", "coconut_waste", "animal_manure", "organic_material", "biomass", "reusable_material", "other").

Farmer inputs:
- Material hint: ${d.wasteTypeHint?.trim() || 'Not specified'}
- Notes: ${d.notes?.trim() || 'None'}

Critical honesty & safety rules:
1. If no clear agricultural waste/material is visible or the image is blurry/ambiguous, set isUncertain: true, confidencePercent below 60, and clearly explain what photo angle or information is needed.
2. NEVER claim laboratory-grade chemical/NPK/calorific analysis from a photograph. Recommend lab testing when nutrient values are needed.
3. For marketValueNote, do NOT invent guaranteed prices — describe qualitative market demand or advise checking local marketplace/buyer quotes.
4. Highlight practical low-cost options first (compost, mulch, vermicompost, livestock bedding, biogas feedstock, local biomass/coir supply) with safety considerations.`;

    const inputPayload =
      d.imageBase64 && d.imageBase64.length >= 100
        ? [
            {
              type: 'image',
              mime_type: sanitizeImagePayload(d.imageBase64, d.mimeType).cleanMime,
              data: sanitizeImagePayload(d.imageBase64, d.mimeType).cleanBase64,
            },
            { type: 'text', text: promptText },
          ]
        : promptText;

    const { interaction, modelUsed } = await createInteractionWithFallback(ai, {
      input: inputPayload,
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) return res.status(502).json({ error: 'Empty waste analysis response. Please retry.' });

    return res.json({
      ...JSON.parse(outputText),
      modelUsed,
      analyzedAt: new Date().toISOString(),
      disclaimer:
        'AI visual screening & educational reuse suggestions only — not laboratory nutrient/composition analysis. Verify local market demand and consult KVK/agriculture officers before large investments.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 13. AI Waste-to-Wealth Business Opportunity Finder
const wasteBusinessSchema = z.object({
  wasteType: z.string().min(1).max(100),
  quantity: z.number().positive().max(10000000),
  unit: z.enum(['kg', 'tonne', 'bag']),
  location: z.string().max(120).optional(),
  availableEquipment: z.string().max(240).optional(),
  workingSpace: z.string().max(120).optional(),
  budgetRange: z.string().max(80).optional(),
  preferredCategory: z.string().max(100).optional(),
  language: z.string().optional(),
});

app.post('/api/waste-business-finder', async (req: Request, res: Response) => {
  try {
    const parsedBody = wasteBusinessSchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({ error: 'Please provide valid waste material, quantity, and business preferences.' });
    }
    const d = parsedBody.data;
    const targetLang = mapLanguageName(d.language || 'ta');
    const ai = getGeminiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        opportunities: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              productIdea: { type: 'string' },
              difficultyLevel: { type: 'string', enum: ['low', 'medium', 'high'] },
              rawMaterials: { type: 'string' },
              equipmentNeeded: { type: 'string' },
              customerCategories: { type: 'string' },
              costBreakdownNote: { type: 'string' },
              priceNote: { type: 'string' },
              operatingChallenges: { type: 'string' },
              nextSteps: { type: 'array', items: { type: 'string' } },
              safetyNote: { type: 'string' },
            },
            required: [
              'productIdea',
              'difficultyLevel',
              'rawMaterials',
              'equipmentNeeded',
              'customerCategories',
              'costBreakdownNote',
              'priceNote',
              'operatingChallenges',
              'nextSteps',
              'safetyNote',
            ],
          },
        },
        generalAdvice: { type: 'string' },
      },
      required: ['opportunities', 'generalAdvice'],
    };

    const prompt = `You are a rural agribusiness & circular-economy advisor helping farmers in India (especially Tamil Nadu) evaluate realistic small-scale waste-to-product opportunities.
Respond strictly in ${targetLang} for all human-readable fields (keep "difficultyLevel" strictly one of: "low", "medium", "high").

Farmer Inputs:
- Agricultural waste material: ${d.wasteType}
- Available quantity: ${d.quantity} ${d.unit}
- Village / District: ${d.location?.trim() || 'Tamil Nadu'}
- Available equipment: ${d.availableEquipment?.trim() || 'Basic farm tools only'}
- Available working space: ${d.workingSpace?.trim() || 'Small open yard'}
- Budget range: ${d.budgetRange?.trim() || 'Low budget'}
- Preferred category: ${d.preferredCategory?.trim() || 'Open to practical low-cost options'}

Recommend 3 to 4 locally relevant opportunities, prioritizing LOW-COST, low-barrier ideas first.
Critical honesty rules:
1. NEVER promise profits, fixed income, or guaranteed returns.
2. In costBreakdownNote and priceNote, clearly label any figures as rough illustrative planning assumptions that must be verified with local suppliers and buyers.
3. Mention realistic operating challenges (moisture, labor, storage, seasonal supply, transport, local regulation/FSSAI/pollution norms where applicable).
4. Include 3–4 concrete practical next steps.`;

    const { interaction, modelUsed } = await createInteractionWithFallback(ai, {
      input: prompt,
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) return res.status(502).json({ error: 'Empty business opportunity response. Please retry.' });

    return res.json({
      ...JSON.parse(outputText),
      modelUsed,
      generatedAt: new Date().toISOString(),
      disclaimer:
        'AI planning suggestions only — no profit or selling price is guaranteed. Validate input costs, buyer demand, and local regulations with KVK/MSME/agriculture officers before investing.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 13. Automatic Satellite, Weather & Soil Context (Server-Cached, Free Public APIs)
const CROP_CONTEXT_CACHE_TTL_MS = 30 * 60 * 1000;
const cropContextCache = new Map<string, { ts: number; data: Record<string, unknown> }>();

function formatPowerDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function classifyTopsoilTexture(sand: number | null, silt: number | null, clay: number | null): string {
  if (sand === null || silt === null || clay === null) return 'Unknown (modeled data unavailable)';
  if (clay >= 40) return 'Clay / Heavy Clay';
  if (clay >= 27 && sand <= 45) return 'Clay Loam';
  if (sand >= 70) return 'Sandy / Sandy Loam';
  if (silt >= 50) return 'Silty Loam';
  return 'Loam';
}

app.get('/api/auto-crop-context', async (req: Request, res: Response) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const force = req.query.refresh === '1';

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
  }

  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = cropContextCache.get(key);
  if (!force && cached && Date.now() - cached.ts < CROP_CONTEXT_CACHE_TTL_MS) {
    return res.json({ ...cached.data, cached: true });
  }

  const warnings: string[] = [];
  const fetchedAt = new Date().toISOString();

  // Reverse geocode via Nominatim
  const geocodePromise = (async () => {
    try {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1`,
        {
          headers: { 'User-Agent': 'PasumaiThozhilSmartAgri/1.0' },
          signal: AbortSignal.timeout(7000),
        }
      );
      if (!r.ok) return null;
      const g = (await r.json()) as {
        address?: Record<string, string>;
        display_name?: string;
      };
      const addr = g.address || {};
      const village = addr.village || addr.hamlet || addr.suburb || addr.town || addr.city || '';
      const district = addr.state_district || addr.county || addr.city || '';
      const state = addr.state || '';
      return { village, district, state, displayName: [village, district, state].filter(Boolean).join(', ') || g.display_name || '' };
    } catch {
      return null;
    }
  })();

  // Open-Meteo weather + modeled soil moisture
  const meteoPromise = (async () => {
    try {
      const r = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,soil_moisture_0_to_1cm,soil_moisture_3_to_9cm&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration&forecast_days=7&timezone=auto`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (!r.ok) {
        warnings.push('Live weather service temporarily unavailable.');
        return null;
      }
      const m = (await r.json()) as {
        current?: Record<string, number>;
        daily?: {
          time?: string[];
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
          precipitation_sum?: number[];
          precipitation_probability_max?: number[];
          et0_fao_evapotranspiration?: number[];
        };
      };
      const rain7dMm = (m.daily?.precipitation_sum || []).reduce((s, v) => s + (Number(v) || 0), 0);
      const et07dMm = (m.daily?.et0_fao_evapotranspiration || []).reduce((s, v) => s + (Number(v) || 0), 0);
      return {
        tempC: m.current?.temperature_2m ?? null,
        humidityPct: m.current?.relative_humidity_2m ?? null,
        windKmh: m.current?.wind_speed_10m ?? null,
        soilMoistureTopM3: m.current?.soil_moisture_0_to_1cm ?? null,
        soilMoistureSubM3: m.current?.soil_moisture_3_to_9cm ?? null,
        rain7dMm: Number(rain7dMm.toFixed(1)),
        et07dMm: Number(et07dMm.toFixed(1)),
        rainProbMaxPct: Math.max(...(m.daily?.precipitation_probability_max || [0])),
        tempMaxC: m.daily?.temperature_2m_max?.[0] ?? null,
        tempMinC: m.daily?.temperature_2m_min?.[0] ?? null,
      };
    } catch {
      warnings.push('Live weather service timed out.');
      return null;
    }
  })();

  // NASA POWER 30-day satellite/reanalysis wetness & rainfall
  const nasaPromise = (async () => {
    try {
      const end = new Date();
      end.setUTCDate(end.getUTCDate() - 2);
      const start = new Date(end);
      start.setUTCDate(start.getUTCDate() - 29);
      const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=GWETTOP,GWETROOT,PRECTOTCORR,T2M,RH2M&community=AG&longitude=${lon}&latitude=${lat}&start=${formatPowerDate(start)}&end=${formatPowerDate(end)}&format=JSON`;
      const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
      if (!r.ok) {
        warnings.push('NASA POWER soil wetness feed unavailable.');
        return null;
      }
      const j = (await r.json()) as {
        properties?: { parameter?: Record<string, Record<string, number>> };
      };
      const params = j.properties?.parameter;
      if (!params) return null;
      const cleanVals = (obj?: Record<string, number>) =>
        Object.values(obj || {}).filter((v) => typeof v === 'number' && v > -900);
      const gwetTop = cleanVals(params.GWETTOP);
      const gwetRoot = cleanVals(params.GWETROOT);
      const precip = cleanVals(params.PRECTOTCORR);
      const temps = cleanVals(params.T2M);
      const rhs = cleanVals(params.RH2M);

      const latestSurfacePct = gwetTop.length ? Math.round(gwetTop[gwetTop.length - 1] * 100) : null;
      const latestRootZonePct = gwetRoot.length ? Math.round(gwetRoot[gwetRoot.length - 1] * 100) : null;
      const rainfall30dMm = precip.length ? Number(precip.reduce((a, b) => a + b, 0).toFixed(1)) : null;
      const avgTemp30dC = temps.length ? Number((temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)) : null;
      const avgHumidity30dPct = rhs.length ? Math.round(rhs.reduce((a, b) => a + b, 0) / rhs.length) : null;

      let waterStress = 'unknown';
      if (latestRootZonePct !== null) {
        if (latestRootZonePct < 35) waterStress = 'high';
        else if (latestRootZonePct < 55) waterStress = 'moderate';
        else if (latestRootZonePct <= 85) waterStress = 'low';
        else waterStress = 'excess_moisture';
      }

      return {
        latestSurfacePct,
        latestRootZonePct,
        rainfall30dMm,
        avgTemp30dC,
        avgHumidity30dPct,
        waterStress,
        resolutionNote: 'Coarse ~50 km regional estimate (not a field soil sensor or groundwater test).',
      };
    } catch {
      warnings.push('NASA POWER environmental feed timed out.');
      return null;
    }
  })();

  // ISRIC SoilGrids v2.0 topsoil modeled estimate
  const soilPromise = (async () => {
    try {
      const url = `https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=phh2o&property=soc&property=clay&property=sand&property=silt&depth=0-5cm&value=mean`;
      const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
      if (!r.ok) {
        warnings.push('ISRIC SoilGrids estimate unavailable.');
        return null;
      }
      const j = (await r.json()) as {
        properties?: {
          layers?: Array<{
            name: string;
            depths?: Array<{ values?: { mean?: number | null } }>;
          }>;
        };
      };
      const getVal = (name: string, divisor = 1): number | null => {
        const layer = j.properties?.layers?.find((l) => l.name === name);
        const raw = layer?.depths?.[0]?.values?.mean;
        return typeof raw === 'number' ? Number((raw / divisor).toFixed(1)) : null;
      };
      const ph = getVal('phh2o', 10);
      const organicCarbonGKg = getVal('soc', 10);
      const clayPct = getVal('clay', 10);
      const sandPct = getVal('sand', 10);
      const siltPct = getVal('silt', 10);
      return {
        ph,
        organicCarbonGKg,
        clayPct,
        sandPct,
        siltPct,
        topsoilTexture: classifyTopsoilTexture(sandPct, siltPct, clayPct),
        resolutionNote: 'Global ~250 m modeled soil estimate — not a direct laboratory soil test.',
      };
    } catch {
      warnings.push('ISRIC SoilGrids request timed out.');
      return null;
    }
  })();

  // Sentinel-2 L2A STAC latest cloud-filtered scene
  const sentinelPromise = (async () => {
    try {
      const delta = 0.03;
      const start = new Date();
      start.setUTCDate(start.getUTCDate() - 45);
      const body = {
        collections: ['sentinel-2-l2a'],
        bbox: [lon - delta, lat - delta, lon + delta, lat + delta],
        datetime: `${start.toISOString().slice(0, 10)}T00:00:00Z/${new Date().toISOString().slice(0, 10)}T23:59:59Z`,
        limit: 5,
        query: { 'eo:cloud_cover': { lt: 50 } },
      };
      const r = await fetch('https://earth-search.aws.element84.com/v1/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(9000),
      });
      if (!r.ok) {
        warnings.push('Copernicus Sentinel-2 catalog temporarily unavailable.');
        return null;
      }
      const j = (await r.json()) as {
        features?: Array<{
          id: string;
          properties?: { datetime?: string; 'eo:cloud_cover'?: number; 'mgrs:utm_zone'?: string; 'grid:code'?: string };
          assets?: { thumbnail?: { href?: string }; visual?: { href?: string } };
        }>;
      };
      const feat = (j.features || []).sort((a, b) =>
        (b.properties?.datetime || '').localeCompare(a.properties?.datetime || '')
      )[0];
      if (!feat) {
        return {
          available: false,
          note: 'No cloud-filtered (<50%) Sentinel-2 scene found in the last 45 days.',
        };
      }
      return {
        available: true,
        sceneId: feat.id,
        dateShort: (feat.properties?.datetime || '').slice(0, 10),
        cloudCoverPct:
          typeof feat.properties?.['eo:cloud_cover'] === 'number'
            ? Number(feat.properties['eo:cloud_cover'].toFixed(1))
            : null,
        gridCode: feat.properties?.['grid:code'] || '',
        thumbnailUrl: feat.assets?.thumbnail?.href || feat.assets?.visual?.href || null,
        ndviStatus: 'metadata_only',
        ndviNote:
          'Latest Sentinel-2 L2A scene verified. Exact per-pixel NDVI band computation requires configured server raster processing, so no synthetic NDVI number is fabricated.',
      };
    } catch {
      warnings.push('Sentinel-2 scene catalog timed out.');
      return null;
    }
  })();

  const [location, weather, nasa, soil, sentinel] = await Promise.all([
    geocodePromise,
    meteoPromise,
    nasaPromise,
    soilPromise,
    sentinelPromise,
  ]);

  const result = {
    lat,
    lon,
    location: location || { village: '', district: '', state: '', displayName: `${lat.toFixed(4)}, ${lon.toFixed(4)}` },
    weather,
    nasa,
    soil,
    sentinel,
    sources: [
      weather ? 'Open-Meteo Weather & Soil Moisture' : null,
      nasa ? 'NASA POWER (~50km Regional)' : null,
      soil ? 'ISRIC SoilGrids v2.0 (~250m Modeled)' : null,
      sentinel?.available ? 'Copernicus Sentinel-2 L2A STAC' : null,
    ].filter(Boolean),
    warnings,
    fetchedAt,
    cached: false,
  };

  cropContextCache.set(key, { ts: Date.now(), data: result });
  return res.json(result);
});

const smartCropAdvisorSchema = z.object({
  language: z.string().optional(),
  locationLabel: z.string().max(180).optional(),
  village: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lon: z.number().min(-180).max(180).optional(),
  weatherSummary: z.string().max(600).optional(),
  moistureSummary: z.string().max(600).optional(),
  soilSummary: z.string().max(600).optional(),
  sentinelSummary: z.string().max(500).optional(),
});

app.post('/api/smart-crop-advisor', async (req: Request, res: Response) => {
  try {
    const parsed = smartCropAdvisorSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid crop advisor context.' });
    }
    const d = parsed.data;
    const targetLang = mapLanguageName(d.language || 'ta');
    const ai = getGeminiClient();

    const monthName = new Date().toLocaleString('en-US', { month: 'long' });

    const responseSchema = {
      type: 'object',
      properties: {
        overallOutlook: { type: 'string' },
        recommendations: {
          type: 'array',
          minItems: 3,
          maxItems: 3,
          items: {
            type: 'object',
            properties: {
              cropName: { type: 'string' },
              cropKey: {
                type: 'string',
                enum: ['paddy', 'tomato', 'banana', 'groundnut', 'turmeric', 'chilli', 'onion', 'millet', 'pulses', 'cotton', 'sugarcane', 'other'],
              },
              category: {
                type: 'string',
                enum: ['Food Crops', 'Vegetables', 'Fruits', 'Commercial Crops', 'Pulses', 'Spices'],
              },
              suitabilityScore: { type: 'integer' },
              soilSuitability: { type: 'string' },
              waterRequirement: { type: 'string' },
              weatherSuitability: { type: 'string' },
              bestSowingSeason: { type: 'string' },
              expectedHarvestPeriod: { type: 'string' },
              estimatedCultivationCost: { type: 'string' },
              potentialProfitRange: { type: 'string' },
              simpleExplanation: { type: 'string' },
            },
            required: [
              'cropName',
              'cropKey',
              'category',
              'suitabilityScore',
              'soilSuitability',
              'waterRequirement',
              'weatherSuitability',
              'bestSowingSeason',
              'expectedHarvestPeriod',
              'estimatedCultivationCost',
              'potentialProfitRange',
              'simpleExplanation',
            ],
          },
        },
      },
      required: ['overallOutlook', 'recommendations'],
    };

    const prompt = `You are an expert Indian & Tamil Nadu agronomy advisor. Analyze the farmer's automatic location, weather, satellite moisture, and modeled soil context below and recommend EXACTLY 3 best practical crops chosen from: Food Crops, Vegetables, Fruits, Commercial Crops, Pulses, Spices.

Reply strictly in ${targetLang} (keep cropKey and category enum values exact in English).
Current month: ${monthName}
Location: ${d.locationLabel || [d.village, d.district, d.state].filter(Boolean).join(', ') || 'South India'}
Coords: ${d.lat ?? 'NA'}, ${d.lon ?? 'NA'}
Weather & Forecast: ${d.weatherSummary || 'Unavailable'}
NASA / Regional Soil Moisture & Water Stress: ${d.moistureSummary || 'Unavailable'}
ISRIC SoilGrids Modeled Estimate: ${d.soilSummary || 'Unavailable'}
Sentinel-2 Satellite Scene Note: ${d.sentinelSummary || 'Unavailable'}

CRITICAL HONESTY RULES:
- Never claim satellite or SoilGrids estimates are direct laboratory soil tests or groundwater measurements.
- Provide realistic, transparent per-acre cultivation cost estimates (in ₹) and conservative potential profit ranges (in ₹) framed strictly as estimates, never guarantees.
- Keep language simple, warm, and easy for a farmer to act on.`;

    const { interaction, modelUsed } = await createInteractionWithFallback(ai, {
      input: prompt,
      response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) return res.status(502).json({ error: 'Empty advisor response. Please retry.' });

    return res.json({
      ...JSON.parse(outputText),
      modelUsed,
      generatedAt: new Date().toISOString(),
      disclaimer:
        'Satellite & SoilGrids inputs are regional/modeled estimates — NOT direct lab soil tests or groundwater measurements. Cultivation cost and profit ranges are illustrative estimates.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 14. Historical Weather Endpoint (Open-Meteo Archive + recent past_days fallback, never today's weather)
const historicalWeatherCache = new Map<string, { ts: number; data: Record<string, unknown> }>();
const HIST_WEATHER_TTL_MS = 6 * 60 * 60 * 1000;

function wmoCodeLabel(code: number | null): string {
  if (code === null || !Number.isFinite(code)) return 'Unknown';
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Mixed Clouds';
}

app.get('/api/historical-weather', async (req: Request, res: Response) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const dateStr = String(req.query.date || '').trim();

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return res.status(400).json({ available: false, error: 'Valid latitude and longitude are required.' });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return res.status(400).json({ available: false, error: 'Valid YYYY-MM-DD date is required.' });
  }

  const parsedDate = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ available: false, error: 'Invalid calendar date.' });
  }

  const now = new Date();
  const utcToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const diffDays = Math.floor((utcToday.getTime() - parsedDate.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays < 0) {
    return res.json({
      available: false,
      date: dateStr,
      message: 'Historical weather is only available for past dates. Enter weather manually if needed.',
    });
  }

  const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)},${dateStr}`;
  const cached = historicalWeatherCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < HIST_WEATHER_TTL_MS) {
    return res.json({ ...cached.data, cached: true });
  }

  const parseDailyAndHourly = (json: {
    daily?: {
      time?: string[];
      weather_code?: Array<number | null>;
      temperature_2m_max?: Array<number | null>;
      temperature_2m_min?: Array<number | null>;
      precipitation_sum?: Array<number | null>;
      wind_speed_10m_max?: Array<number | null>;
    };
    hourly?: {
      time?: string[];
      relative_humidity_2m?: Array<number | null>;
    };
  }, sourceLabel: string) => {
    const idx = json.daily?.time?.indexOf(dateStr) ?? -1;
    if (idx === -1) return null;
    const tempMax = json.daily?.temperature_2m_max?.[idx] ?? null;
    const tempMin = json.daily?.temperature_2m_min?.[idx] ?? null;
    if (tempMax === null && tempMin === null) return null;
    const rainMm = json.daily?.precipitation_sum?.[idx] ?? null;
    const windKmh = json.daily?.wind_speed_10m_max?.[idx] ?? null;
    const code = json.daily?.weather_code?.[idx] ?? null;

    const hrValues: number[] = [];
    const hrTimes = json.hourly?.time || [];
    const hrHum = json.hourly?.relative_humidity_2m || [];
    for (let i = 0; i < hrTimes.length; i += 1) {
      if (hrTimes[i]?.startsWith(dateStr)) {
        const v = hrHum[i];
        if (typeof v === 'number' && Number.isFinite(v)) hrValues.push(v);
      }
    }
    const humidityPct = hrValues.length
      ? Math.round(hrValues.reduce((a, b) => a + b, 0) / hrValues.length)
      : null;

    const tempAvg =
      tempMax !== null && tempMin !== null
        ? Number(((tempMax + tempMin) / 2).toFixed(1))
        : tempMax ?? tempMin;

    return {
      available: true,
      date: dateStr,
      source: sourceLabel,
      weatherCode: code,
      condition: wmoCodeLabel(code),
      tempMaxC: tempMax !== null ? Number(tempMax.toFixed(1)) : null,
      tempMinC: tempMin !== null ? Number(tempMin.toFixed(1)) : null,
      tempAvgC: tempAvg,
      humidityPct,
      rainfallMm: rainMm !== null ? Number(rainMm.toFixed(1)) : null,
      windSpeedKmh: windKmh !== null ? Number(windKmh.toFixed(1)) : null,
    };
  };

  try {
    let result: Record<string, unknown> | null = null;

    // For recent dates (0..7 days ago), Open-Meteo forecast past_days returns actual recent observations/analysis
    if (diffDays <= 7) {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&past_days=7&forecast_days=1&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&hourly=relative_humidity_2m&timezone=auto`;
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (r.ok) {
        result = parseDailyAndHourly(await r.json(), 'Open-Meteo Recent Historical Data');
      }
    }

    // Fallback or older dates: Open-Meteo ERA5 Historical Archive API
    if (!result) {
      const archiveUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${dateStr}&end_date=${dateStr}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&hourly=relative_humidity_2m&timezone=auto`;
      const r = await fetch(archiveUrl, { signal: AbortSignal.timeout(9000) });
      if (r.ok) {
        result = parseDailyAndHourly(await r.json(), 'Open-Meteo ERA5 Historical Archive');
      }
    }

    if (!result) {
      return res.json({
        available: false,
        date: dateStr,
        message: 'Historical weather data is not available for this date. You can enter weather details manually.',
      });
    }

    historicalWeatherCache.set(cacheKey, { ts: Date.now(), data: result });
    return res.json({ ...result, cached: false });
  } catch {
    return res.json({
      available: false,
      date: dateStr,
      message: 'Unable to reach historical weather archive right now. You can enter weather details manually.',
    });
  }
});

// 15. Live Agriculture News Endpoint (Real Public RSS Feeds, Server-Cached 15 min)
interface AgriNewsItem {
  id: string;
  title: string;
  link: string;
  source: string;
  pubDate: string;
  summary: string;
}

const AGRI_NEWS_CACHE_TTL_MS = 15 * 60 * 1000;
const agriNewsCache = new Map<string, { ts: number; data: { articles: AgriNewsItem[]; fetchedAt: string; feedLang: string } }>();

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => {
      const code = Number(n);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractXmlTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m ? decodeXmlEntities(m[1]).trim() : '';
}

function parseRssItems(xml: string): AgriNewsItem[] {
  const items: AgriNewsItem[] = [];
  const seen = new Set<string>();
  const matches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (let i = 0; i < matches.length && items.length < 20; i += 1) {
    const block = matches[i];
    const rawTitle = stripHtmlTags(extractXmlTag(block, 'title'));
    const rawLink = extractXmlTag(block, 'link').trim();
    const rawPubDate = extractXmlTag(block, 'pubDate').trim();
    const rawSource = stripHtmlTags(extractXmlTag(block, 'source'));
    const rawDesc = stripHtmlTags(extractXmlTag(block, 'description'));

    if (!rawTitle || !rawLink) continue;
    if (!/^https?:\/\//i.test(rawLink)) continue;

    // Google News titles often end with " - Source Name"
    let cleanTitle = rawTitle;
    let source = rawSource || 'Agriculture News';
    const dashIdx = rawTitle.lastIndexOf(' - ');
    if (dashIdx > 20 && !rawSource) {
      cleanTitle = rawTitle.slice(0, dashIdx).trim();
      source = rawTitle.slice(dashIdx + 3).trim();
    } else if (rawSource && rawTitle.endsWith(` - ${rawSource}`)) {
      cleanTitle = rawTitle.slice(0, -(rawSource.length + 3)).trim();
    }

    const normKey = cleanTitle.toLowerCase();
    if (seen.has(normKey)) continue;
    seen.add(normKey);

    // Strip redundant title prefix from description if present
    let summary = rawDesc;
    if (summary && summary.toLowerCase().includes(cleanTitle.toLowerCase())) {
      summary = '';
    }
    if (summary.length > 220) summary = `${summary.slice(0, 217)}...`;

    items.push({
      id: `news_${i}_${Date.now().toString(36)}`,
      title: cleanTitle,
      link: rawLink,
      source,
      pubDate: rawPubDate,
      summary,
    });
  }
  return items;
}

app.get('/api/agri-news', async (req: Request, res: Response) => {
  const rawLang = String(req.query.lang || 'ta').toLowerCase();
  const feedLang = rawLang === 'ta' ? 'ta' : rawLang === 'hi' ? 'hi' : 'en';
  const force = req.query.refresh === '1';

  const cached = agriNewsCache.get(feedLang);
  if (!force && cached && Date.now() - cached.ts < AGRI_NEWS_CACHE_TTL_MS) {
    return res.json({ ...cached.data, cached: true });
  }

  let rssUrl: string;
  if (feedLang === 'ta') {
    rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent('விவசாயம் OR வேளாண்மை OR பயிர் OR மழை')}&hl=ta&gl=IN&ceid=IN:ta`;
  } else if (feedLang === 'hi') {
    rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent('कृषि OR किसान भारत OR फसल OR मंडी')}&hl=hi&gl=IN&ceid=IN:hi`;
  } else {
    rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent('Tamil Nadu agriculture OR Indian farming OR crop market OR monsoon')}&hl=en-IN&gl=IN&ceid=IN:en`;
  }

  try {
    const r = await fetch(rssUrl, {
      headers: {
        'User-Agent': 'PasumaiThozhilSmartAgri/1.0',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(9000),
    });
    if (!r.ok) {
      return res.status(502).json({
        articles: [],
        error: `Live agriculture news feed responded with HTTP ${r.status}.`,
      });
    }
    const xml = await r.text();
    const articles = parseRssItems(xml);
    const payload = {
      articles,
      fetchedAt: new Date().toISOString(),
      feedLang,
    };
    if (articles.length > 0) {
      agriNewsCache.set(feedLang, { ts: Date.now(), data: payload });
    }
    return res.json({ ...payload, cached: false });
  } catch {
    return res.status(502).json({
      articles: [],
      error: 'Unable to reach live agriculture news service right now. Please try again later.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    // Vite 8 still emits transport.connect(...) in /@vite/client even when hmr/ws are disabled in middleware mode.
    // Serve Vite's real transformed client (preserving updateStyle/removeStyle for Tailwind CSS) without opening a dead HMR socket.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) return next();
        const patched = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in preview middleware mode */'
          )
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;'
          );
        res.type('application/javascript').send(patched);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pasumai Thozhil server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
