# Smart Land Search & Satellite Soil & Crop Monitor

Documentation for the **Smart Land Search + Satellite Soil & Crop Monitoring** module in **பசுமைத் தொழில் (Pasumai Thozhil)**.

## 1. Key Capabilities

- **Smart Land Search Bar (`src/components/eco/LandSearchBar.tsx`)**:
  - **Method A — Location Search**: Village, town, city, district, state, full address, Indian 6-digit postal PIN code (with explicit non-boundary warning), or GPS coordinates (`lat, lng`).
  - **Method B — Map-Based Selection**: Interactive **Leaflet** satellite/street map with fullscreen mode, click-to-draw polygon, draggable corner markers for editing, undo/clear, real-time acreage/hectare calculation, and optional user-computed NDVI polygon tint.
  - **Method C — Survey-Number Reference**: Structured form for State, District, Taluk, Village, Survey Number, and Subdivision. Clearly discloses that public unauthenticated cadastral GIS parcel APIs are unavailable, links to Tamil Nadu's official land-record portal (`https://eservices.tn.gov.in/`), never fabricates parcel boundaries, and jumps straight to the village on the satellite map for manual boundary drawing.
- **Geocoding (`src/lib/geocodingService.ts`)**:
  - **OpenStreetMap Nominatim** with **1 req/sec client throttling**, **7-day `localStorage` caching** (up to 50 entries), reverse geocoding for GPS inputs, recent search history (max 10 items), and `© OpenStreetMap contributors (ODbL)` attribution.
- **Automatic Satellite Retrieval (`src/lib/satelliteService.ts`)**:
  - **Copernicus Sentinel-2 L2A** (Element 84 Earth Search STAC): live scene metadata, cloud-cover filtering, real preview thumbnails, footprint overlay, historical cloud-cover chart, and direct `B04`/`B08`/`TCI` band links.
  - **NASA POWER Daily Point**: live 30-day regional soil wetness (`GWETTOP`/`GWETROOT`), 7-day trend delta, drought indicator, and coarse ~50 km grid overlay.
  - **ISRIC SoilGrids v2.0**: depth-stratified pH, organic carbon, sand, silt, clay (`0–5 cm`, `5–15 cm`, `15–30 cm`) and USDA texture class, with honest timeout/retry handling (never fabricates missing values).
- **Automatic 10-Section AI Agricultural Report**:
  - Connected to existing `POST /api/assistant` using actual retrieved observations; marks unavailable fields explicitly as `"Data unavailable"`.
- **Private Farmer Data & Monitoring History (Firebase Firestore)**:
  - Strictly owner-isolated collections in `firestore.rules`:
    - `satelliteParcels/{parcelId}` — private saved farm name, location metadata, survey reference, center coordinates, area, and polygon JSON (`ownerId == request.auth.uid || isAdmin()`).
    - `satelliteSnapshots/{snapshotId}` — private historical observation snapshots for side-by-side comparison.
  - Guest / offline fallback stored locally in `localStorage`.

---

## 2. Data Sources, Spatial Resolution & Attribution

| Dataset | Resolution | License / Attribution |
| --- | --- | --- |
| **OpenStreetMap Nominatim** | Place / postal area | © OpenStreetMap contributors (ODbL 1.0) |
| **Copernicus Sentinel-2 L2A** | 10 m (`B04`, `B08`, `TCI`), 20 m (`SCL`) | Copernicus Open Access (via Element 84 Earth Search STAC) |
| **NASA POWER Daily Point** | Coarse ~0.5° (~50 km regional grid) | NASA Open Data |
| **ISRIC SoilGrids v2.0** | Approximate ~250 m global model | CC BY 4.0 — ISRIC World Soil Information |
| **Esri World Imagery** | Sub-meter to 15 m | © Esri, Maxar, Earthstar Geographics |

---

## 3. Server-Side Credentials Required for Advanced Features

1. **Automated Pixel-Level NDVI Raster Tiles**: Requires **Copernicus Data Space Ecosystem (CDSE)** credentials (`CDSE_CLIENT_ID`, `CDSE_CLIENT_SECRET`) or server-side COG range processing (`B04`/`B08`).
2. **Native NASA SMAP L3/L4 Granules (9–36 km)**: Requires a server-side **NASA Earthdata Login** bearer token (`NASA_EARTHDATA_TOKEN`).
3. **Authorized Cadastral Parcel Lookup (Survey/FMB Polygons)**: Requires authorized government GIS / land-record API access (e.g., Tamil Nadu e-Services / TNGIS).

---

## 4. Setup & Verification

```bash
npm install
npm run build
npx tsc --noEmit
```

Dependencies added: `leaflet`, `@types/leaflet`.
