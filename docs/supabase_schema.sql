-- ============================================================================
-- பசுமைத் தொழில் (Pasumai Thozhil) — Complete 26-Table PostgreSQL / Supabase Schema
-- Reference & Migration Schema (Live app currently uses Firebase Firestore
-- because Cloud SQL Developer Edition quota was exhausted on the host project.)
-- Enable pgcrypto extension for gen_random_uuid() before running.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. users (core identity mirror for auth.users or standalone deployments)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'farmer' CHECK (role IN ('farmer', 'expert', 'admin')),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. farmer_profiles
CREATE TABLE IF NOT EXISTS farmer_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  village TEXT,
  district TEXT,
  state TEXT DEFAULT 'Tamil Nadu',
  preferred_language TEXT NOT NULL DEFAULT 'ta' CHECK (preferred_language IN ('ta', 'en', 'hi')),
  land_ownership TEXT CHECK (land_ownership IN ('owned', 'leased', 'shared', 'other')),
  total_area_acres NUMERIC(10, 2) CHECK (total_area_acres >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. farms
CREATE TABLE IF NOT EXISTS farms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  village TEXT,
  district TEXT,
  area_acres NUMERIC(10, 2) NOT NULL CHECK (area_acres > 0),
  soil_type TEXT,
  irrigation_type TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_farms_owner ON farms(owner_id);

-- 4. farm_fields
CREATE TABLE IF NOT EXISTS farm_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  area_acres NUMERIC(10, 2) NOT NULL CHECK (area_acres > 0),
  soil_type TEXT,
  current_crop TEXT,
  location_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_farm_fields_farm ON farm_fields(farm_id);

-- 5. crops
CREATE TABLE IF NOT EXISTS crops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES farms(id) ON DELETE SET NULL,
  field_id UUID REFERENCES farm_fields(id) ON DELETE SET NULL,
  crop_key TEXT NOT NULL,
  name TEXT NOT NULL,
  variety TEXT,
  sowing_date DATE NOT NULL,
  field_location TEXT,
  field_size NUMERIC(10, 2) NOT NULL CHECK (field_size > 0),
  field_unit TEXT NOT NULL CHECK (field_unit IN ('acre', 'cent', 'hectare')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'harvested', 'archived')),
  harvest_yield_kg NUMERIC(12, 2) CHECK (harvest_yield_kg >= 0),
  notes TEXT,
  is_demo_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crops_owner ON crops(owner_id);

-- 6. crop_activities
CREATE TABLE IF NOT EXISTS crop_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES farms(id) ON DELETE SET NULL,
  crop_id UUID REFERENCES crops(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('irrigation', 'fertilizer', 'spray', 'weeding', 'harvest', 'soil', 'observation', 'other')),
  title TEXT NOT NULL,
  amount TEXT,
  unit TEXT,
  activity_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crop_activities_owner_date ON crop_activities(owner_id, activity_date DESC);

-- 7. irrigation_schedules
CREATE TABLE IF NOT EXISTS irrigation_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  crop_id UUID REFERENCES crops(id) ON DELETE SET NULL,
  soil_type TEXT NOT NULL,
  moisture_percent NUMERIC(5, 2) CHECK (moisture_percent BETWEEN 0 AND 100),
  rain_next_48_mm NUMERIC(6, 2) DEFAULT 0,
  recommendation TEXT NOT NULL,
  next_check_hours INT NOT NULL DEFAULT 24,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. fertilizer_records
CREATE TABLE IF NOT EXISTS fertilizer_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  crop_id UUID REFERENCES crops(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  category TEXT CHECK (category IN ('organic', 'bio', 'chemical', 'micronutrient')),
  quantity TEXT,
  unit TEXT,
  applied_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. plant_diagnoses
CREATE TABLE IF NOT EXISTS plant_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  crop_id UUID REFERENCES crops(id) ON DELETE SET NULL,
  plant_name TEXT NOT NULL,
  disease_name TEXT NOT NULL,
  is_healthy BOOLEAN NOT NULL DEFAULT FALSE,
  is_uncertain BOOLEAN NOT NULL DEFAULT FALSE,
  confidence_percent NUMERIC(5, 2) CHECK (confidence_percent BETWEEN 0 AND 100),
  severity TEXT NOT NULL CHECK (severity IN ('none', 'low', 'moderate', 'high', 'unknown')),
  description TEXT NOT NULL,
  symptoms JSONB DEFAULT '[]'::jsonb,
  treatments JSONB DEFAULT '[]'::jsonb,
  expert_advice TEXT,
  model_used TEXT,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_plant_diagnoses_owner ON plant_diagnoses(owner_id, analyzed_at DESC);

-- 10. pest_diagnoses
CREATE TABLE IF NOT EXISTS pest_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  crop_id UUID REFERENCES crops(id) ON DELETE SET NULL,
  pest_name TEXT NOT NULL,
  affected_crop TEXT NOT NULL,
  is_uncertain BOOLEAN NOT NULL DEFAULT FALSE,
  confidence_percent NUMERIC(5, 2) CHECK (confidence_percent BETWEEN 0 AND 100),
  severity TEXT NOT NULL CHECK (severity IN ('none', 'low', 'moderate', 'high', 'unknown')),
  damage_symptoms JSONB DEFAULT '[]'::jsonb,
  ipm_strategies JSONB DEFAULT '[]'::jsonb,
  biological_controls JSONB DEFAULT '[]'::jsonb,
  safety_guidance TEXT,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. soil_reports
CREATE TABLE IF NOT EXISTS soil_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL,
  soil_type TEXT NOT NULL,
  ph NUMERIC(4, 2) CHECK (ph BETWEEN 0 AND 14),
  nitrogen NUMERIC(8, 2) CHECK (nitrogen >= 0),
  phosphorus NUMERIC(8, 2) CHECK (phosphorus >= 0),
  potassium NUMERIC(8, 2) CHECK (potassium >= 0),
  ec NUMERIC(6, 2) CHECK (ec >= 0),
  organic_carbon NUMERIC(5, 2) CHECK (organic_carbon >= 0),
  health_rating TEXT,
  summary TEXT NOT NULL,
  recommendations JSONB DEFAULT '[]'::jsonb,
  source_type TEXT NOT NULL CHECK (source_type IN ('manual_lab', 'uploaded_report')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. market_prices
CREATE TABLE IF NOT EXISTS market_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  commodity TEXT NOT NULL,
  market TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Tamil Nadu',
  min_price NUMERIC(12, 2) NOT NULL,
  max_price NUMERIC(12, 2) NOT NULL,
  modal_price NUMERIC(12, 2) NOT NULL,
  unit TEXT NOT NULL DEFAULT '₹/quintal',
  arrival_date DATE NOT NULL,
  source_mode TEXT NOT NULL DEFAULT 'demo_reference',
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_market_prices_lookup ON market_prices(commodity, market, arrival_date DESC);

-- 13. market_price_history
CREATE TABLE IF NOT EXISTS market_price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  commodity TEXT NOT NULL,
  market TEXT NOT NULL,
  modal_price NUMERIC(12, 2) NOT NULL,
  recorded_date DATE NOT NULL,
  source_mode TEXT NOT NULL DEFAULT 'agmarknet'
);
CREATE INDEX IF NOT EXISTS idx_market_history_lookup ON market_price_history(commodity, market, recorded_date DESC);

-- 14. crop_recommendations
CREATE TABLE IF NOT EXISTS crop_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  location_label TEXT,
  soil_type TEXT,
  season TEXT,
  water_availability TEXT,
  recommendations JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. expenses
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  crop_id UUID REFERENCES crops(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  amount_inr NUMERIC(12, 2) NOT NULL CHECK (amount_inr >= 0),
  crop_name TEXT,
  area_acres NUMERIC(10, 2) CHECK (area_acres >= 0),
  entry_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_expenses_owner_date ON expenses(owner_id, entry_date DESC);

-- 16. crop_revenues
CREATE TABLE IF NOT EXISTS crop_revenues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  crop_id UUID REFERENCES crops(id) ON DELETE SET NULL,
  crop_name TEXT NOT NULL,
  quantity_kg NUMERIC(12, 2) CHECK (quantity_kg >= 0),
  amount_inr NUMERIC(12, 2) NOT NULL CHECK (amount_inr >= 0),
  market_name TEXT,
  sale_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 17. government_schemes
CREATE TABLE IF NOT EXISTS government_schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_ta TEXT,
  title_hi TEXT,
  scope TEXT NOT NULL CHECK (scope IN ('central', 'state')),
  state TEXT,
  summary TEXT NOT NULL,
  eligibility_note TEXT,
  official_url TEXT NOT NULL,
  last_verified DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 18. notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('weather', 'crop', 'disease', 'irrigation', 'market', 'scheme', 'system')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notifications_owner ON notifications(owner_id, is_read, created_at DESC);

-- 19. farm_diary
CREATE TABLE IF NOT EXISTS farm_diary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  weather_note TEXT,
  content TEXT NOT NULL,
  entry_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 20. community_posts
CREATE TABLE IF NOT EXISTS community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  district TEXT,
  crop_tag TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  likes_count INT NOT NULL DEFAULT 0,
  reports_count INT NOT NULL DEFAULT 0,
  hidden_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 21. community_comments
CREATE TABLE IF NOT EXISTS community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 22. experts
CREATE TABLE IF NOT EXISTS experts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  display_name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  district TEXT,
  institution TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 23. consultations
CREATE TABLE IF NOT EXISTS consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expert_id UUID REFERENCES experts(id) ON DELETE SET NULL,
  crop_name TEXT NOT NULL,
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'answered', 'closed')),
  response TEXT,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 24. chat_history
CREATE TABLE IF NOT EXISTS chat_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  language TEXT NOT NULL DEFAULT 'ta' CHECK (language IN ('ta', 'en', 'hi')),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 25. weather_alerts
CREATE TABLE IF NOT EXISTS weather_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  location_label TEXT,
  level TEXT NOT NULL CHECK (level IN ('info', 'moderate', 'high')),
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  advice TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 26. sensor_readings (IoT / ESP32 integration contract)
CREATE TABLE IF NOT EXISTS sensor_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  device_id TEXT NOT NULL,
  soil_moisture_pct NUMERIC(5, 2) CHECK (soil_moisture_pct BETWEEN 0 AND 100),
  temperature_c NUMERIC(5, 2),
  humidity_pct NUMERIC(5, 2) CHECK (humidity_pct BETWEEN 0 AND 100),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_device ON sensor_readings(device_id, recorded_at DESC);

-- ============================================================================
-- Example Row-Level Security (RLS) policies for Supabase deployments
-- ============================================================================
ALTER TABLE farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE farm_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE farm_diary ENABLE ROW LEVEL SECURITY;
ALTER TABLE plant_diagnoses ENABLE ROW LEVEL SECURITY;

CREATE POLICY farms_owner_all ON farms
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY farm_fields_owner_all ON farm_fields
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY crops_owner_all ON crops
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY expenses_owner_all ON expenses
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY diary_owner_all ON farm_diary
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY diagnoses_owner_all ON plant_diagnoses
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
