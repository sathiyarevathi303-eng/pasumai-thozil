# Pasumai Thozhil — REST API Reference

Base URL: `http://localhost:3000/api`  
Rate Limit: **45 requests / minute** per IP across `/api/*` (`express-rate-limit`).  
Validation: All JSON request payloads are validated server-side with `zod`.  
AI Model Fallback Chain: `gemini-3.5-flash-lite` → `gemini-4-hydrogen` → `gemini-helium` (server-side only via `GEMINI_API_KEY`).

---

## 1. Health & Diagnostics

### `GET /api/health`
Returns service readiness flags (never exposes secret values).

```json
{
  "status": "ok",
  "timestamp": "2026-12-21T00:00:00.000Z",
  "services": {
    "geminiConfigured": true,
    "openMeteoLive": true,
    "agmarknetConfigured": false,
    "iotHardwareConnected": false
  }
}
```

---

## 2. Live Weather

### `GET /api/weather?lat=10.787&lon=79.138&lang=ta`
- **Source**: Open-Meteo (live 7-day forecast + 12-hour hourly strip) + BigDataCloud reverse geocoding.
- **Returns**: `location`, `current`, `today`, `hourly[]`, `daily[]`, and derived agricultural `alerts[]`.

---

## 3. AI Plant Doctor & Pest Identification

### `POST /api/analyze-plant`
Body: `{ imageBase64: string, mimeType?: string, language: 'ta'|'en'|'hi' }`  
Returns structured `PlantDiagnosis` (`isPlantImage`, `plantName`, `diseaseName`, `isHealthy`, `isUncertain`, `confidencePercent`, `severity`, `description`, `symptoms[]`, `expertAdvice`, `medicines[]`, `alternativeTreatments[]`).

### `POST /api/identify-pest`
Body: `{ imageBase64: string, mimeType?: string, language: 'ta'|'en'|'hi' }`  
Returns structured `PestDiagnosis` (`pestName`, `affectedCrop`, `severity`, `confidencePercent`, `damageSymptoms[]`, `ipmStrategies[]`, `biologicalControls[]`, `preventionTips[]`, `safetyGuidance`).

---

## 4. Soil Health & Crop Recommendation

### `POST /api/analyze-soil`
Accepts manual lab values (`ph`, `nitrogen`, `phosphorus`, `potassium`, `ec`, `organicCarbon`, `soilType`, `language`) OR a lab report document image (`reportImageBase64`). Clearly refuses to guess lab NPK/pH from bare dirt photographs.

### `POST /api/recommend-crops`
Body: `{ soilType, season, location, waterAvailability, language }`  
Returns ranked crop suitability suggestions, rotation notes, and risk reminders.

---

## 5. Market Prices & Price Forecast

### `GET /api/market-prices?q=tomato`
- **Live mode**: If `DATA_GOV_IN_API_KEY` is set on the server, queries `data.gov.in` Agmarknet records.
- **Demo reference mode**: If unconfigured, returns a clearly labelled `sourceMode: "demo_reference"` snapshot.

### `POST /api/price-forecast`
Body: `{ commodity, currentModalPrice, market, language }`  
Returns an **illustrative 4-week AI trend estimate** with an explicit non-guarantee disclaimer.

---

## 6. Smart Irrigation & IoT Contract

### `POST /api/irrigation-plan`
Body: `{ cropName, soilType, moisturePercent, rainNext48Mm, rainProbPct, language }`  
Returns a weather-adjusted watering decision (`action`, `recommendation`, `nextCheckHours`, `iotNote`).

### `POST /api/iot/readings`
Ready webhook endpoint for ESP32 / field sensors (hardware disconnected by default; no simulated telemetry is generated).
Body:
```json
{
  "deviceId": "esp32-north-01",
  "soilMoisturePct": 42.5,
  "temperatureC": 30.2,
  "humidityPct": 68.0
}
```

---

## 7. Multilingual AI Assistant

### `POST /api/assistant`
Body: `{ message, language: 'ta'|'en'|'hi', weatherContext?, cropsContext?, history? }`  
Returns `{ reply: string }`. Context-aware for weather alerts and tracked crops.
