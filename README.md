# பசுமைத் தொழில் (Pasumai Thozhil) — AI Smart Agriculture Ecosystem

A multilingual (Tamil / English / Hindi) Progressive Web App (PWA) for smart agriculture built with **React 19, TypeScript, Vite, Tailwind CSS v4, Express, Gemini AI (`@google/genai`), Open-Meteo, Recharts, and Firebase Firestore / Google Auth**.

---

## 1. Architecture & Database Note

- **Frontend**: React 19 SPA with state-based navigation, responsive mobile bottom nav (`Home`, `Doctor`, `Farms`, `Market`, `Assistant`, `More`), Tamil Unicode-safe print/PDF reports, and PWA offline caching.
- **Backend**: Express (`server.ts`) hosting `/api/*` proxy routes with `express-rate-limit` and `zod` input validation, keeping all API keys server-side.
- **Persistence**:
  - **Live App**: Uses **Firebase Firestore + Google Sign-In** (hardened rules in `firestore.rules`, schema blueprint in `firebase-blueprint.json`).
  - **Guest / Offline Mode**: Preserves Crops and AI Assistant chat history locally in `localStorage`. When signed in and email-verified, crops, farms, field plots, activities, diagnoses, soil reports, finance entries, diary notes, notifications, community posts, and consultations sync securely to Firestore.
  - **PostgreSQL / Supabase Migration**: A complete normalized **26-table SQL schema** with constraints, indexes, and RLS policies is provided in [`docs/supabase_schema.sql`](docs/supabase_schema.sql) (live database uses Firebase Firestore due to host Cloud SQL Developer Edition quota limits).

---

## 2. Key Modules

| Module | Live / Demo Status | Notes |
| --- | --- | --- |
| Live Weather & Risk Alerts | **Live** (Open-Meteo + BigDataCloud) | GPS detection, current metrics, 12h hourly, 7-day forecast |
| AI Plant Doctor & Pest ID | **Live** (Gemini AI) | Disease scan (camera/upload), Pest ID (camera/upload + IPM), Diagnosis history & 2-item comparison |
| Crops, Farms & Field Plots | **Live** (Firestore + `localStorage`) | Add/edit/delete crops, harvest status/yield kg, multi-farm CRUD, field plots CRUD, daily activities, acreage analytics |
| Soil Health & Crop Advisor | **Live** (Gemini AI) | Manual lab NPK/pH/EC/OC or lab report document scan; refuses bare-soil photo NPK guesses |
| Satellite Soil & Crop Monitor | **Live open APIs** (`Leaflet`, STAC, NASA POWER, SoilGrids) | Sentinel-2 scene search & previews, boundary drawing, NDVI calculator, NASA ~50 km soil wetness, SoilGrids ~250 m estimates (see [`docs/SATELLITE_MONITOR.md`](docs/SATELLITE_MONITOR.md)) |
| Equipment Rental Marketplace | **Live** (Firestore + Auth) | Two-sided farmer-to-farmer rentals across 12 categories, compressed photos, overlap checks, owner dashboard, private chat, and verified post-rental reviews (see [`docs/EQUIPMENT_MARKETPLACE.md`](docs/EQUIPMENT_MARKETPLACE.md)) |
| Smart Seed Marketplace | **Live** (Firestore + Gemini AI) | Buy/sell seeds across 12 categories, Tamil voice search, atomic stock transactions, 9-step order tracking, price intelligence, AI seed recommendations, and admin certification verification (see [`docs/SEED_MARKETPLACE.md`](docs/SEED_MARKETPLACE.md)) |
| Smart Irrigation & IoT | **Live logic / IoT contract ready** | Rainfall-adjusted watering advice, save to Activities & Notifications; ESP32 hardware disconnected by default |
| Market Prices & Forecast | **Live optional / Demo snapshot** | Live Agmarknet when `DATA_GOV_IN_API_KEY` is configured; clearly labelled demo snapshot otherwise + illustrative 4-week AI forecast |
| Expense & Profit Tracker | **Live** (Firestore) | 9 categories, edit/delete, income, net profit/loss, cost/acre, category & monthly charts |
| Government Schemes | **Verified static catalog** | Official TN & Central links with last-verified dates |
| Knowledge Centre | **Curated multilingual guides** | Searchable organic, IPM, and soil guides |
| Community & Consultations | **Live** (Firestore + RBAC) | Posts, likes, comments, reports, author delete, admin hide/restore, consultation desk |
| Digital Farm Diary | **Live** (Firestore) | Add/edit/delete, search, CSV export |
| Printable PDF Reports | **Live** (`window.print()`) | Tamil Unicode-safe PDF report covering crops, farms, plots, finance, diagnoses, soil, activities, and diary |
| Voice AI Assistant | **Live** (Web Speech API + Gemini) | Tamil/English/Hindi voice + text + optional leaf photo analysis + local history |
| Admin Dashboard | **Live** (RBAC) | Counts, farmer list, `/api/health` availability flags, moderation shortcuts |

---

## 3. Folder Structure

```text
├── server.ts                  # Express backend, API routes, Vite middleware patch
├── firestore.rules            # Hardened Firestore security rules
├── firebase-blueprint.json    # Collection schemas
├── docs/
│   ├── API.md                     # REST API reference
│   ├── EQUIPMENT_MARKETPLACE.md   # Equipment rental schema, security rules & scaling notes
│   ├── SEED_MARKETPLACE.md        # Seed marketplace schema, atomic stock rules & AI advisor notes
│   ├── SATELLITE_MONITOR.md       # Satellite datasets, resolution, attributions & server-side requirements
│   └── supabase_schema.sql        # 26-table PostgreSQL/Supabase migration schema
├── public/                    # PWA icons, manifest assets, splash media
└── src/
    ├── App.tsx                # Root shell, GPS/Weather state, cloud-synced crops
    ├── types.ts               # Shared TypeScript interfaces
    ├── contexts/AuthContext.tsx
    ├── lib/                   # firebase.ts, ecoService.ts, i18n.ts, ecoI18n.ts, cropSchedules.ts, referenceData.ts
    └── components/            # Core screens + eco/* modules
```

---

## 4. Environment Variables (`.env`)

Copy `.env.example` to `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
DATA_GOV_IN_API_KEY=            # Optional: live Agmarknet mandi prices
PORT=3000
APP_URL=http://localhost:3000
```

Never commit secrets to source control.

---

## 5. Run Locally

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run build
npx tsc --noEmit
npx eslint firestore.rules
```

---

## 6. Authentication & Admin Setup

- **Google Sign-In** is enabled out-of-the-box via Firebase Auth.
- **Email/Password & Forgot Password**: Require enabling the *Email/Password* sign-in method in Firebase Console.
- **Admin Access**: Bootstrapped via `firestore.rules` (`isAdmin()` checks verified email match or existence of `/admins/{uid}`). Review `firestore.rules` before broad public deployment.

---

## 7. API Docs

See [`docs/API.md`](docs/API.md).

---

## 8. Testing Checklist

- [ ] Splash screen plays opening audio (with Splash-only Mute/Unmute) and waits for manual **Get Started** click.
- [ ] Header has language switcher (`தமிழ் | EN | हि`), Notification bell, Profile icon, desktop Voice icon (no speaker/mute toggle).
- [ ] Live weather loads via GPS or preset city; 7-day forecast & alerts render.
- [ ] `GET /api/health`, `GET /api/weather`, `GET /api/market-prices`, `POST /api/irrigation-plan`, `POST /api/iot/readings` respond with valid JSON.
- [ ] Add, edit, mark harvested (with yield kg), and delete a crop.
- [ ] Signed-in verified user can create/edit Farms, Field Plots, Activities, Finance entries (category/month toggle), and Diary entries.
- [ ] Print/PDF report renders Tamil Unicode cleanly via `window.print()`.
- [ ] Zero TypeScript errors, zero Vite build errors, and zero Firestore rule lint errors.

---

## 9. Deployment

Set environment variables on your Node.js host (`GEMINI_API_KEY`, optional `DATA_GOV_IN_API_KEY`, `PORT=3000`, `APP_URL`), build with `npm run build`, and start with `npm start` (`node server.ts`). Deploy Firestore rules whenever updated via Firebase CLI or the AI Studio deployment tool.
