CREATE TABLE IF NOT EXISTS shelters (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL CHECK(category IN ('govt_hospital','shelter','food')),
  free_treatment BOOLEAN NOT NULL DEFAULT FALSE, city TEXT NOT NULL, district TEXT NOT NULL, lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL, languages TEXT[] NOT NULL DEFAULT '{}', phone TEXT, open_beds INTEGER, meal_capacity INTEGER,
  verified BOOLEAN NOT NULL DEFAULT FALSE, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), reporter_name TEXT, need_type TEXT NOT NULL CHECK(need_type IN ('hospital_emergency','food','shelter')),
  condition_description TEXT, original_text TEXT NOT NULL, source_language TEXT NOT NULL DEFAULT 'en-IN', translated_text TEXT,
  urgency TEXT NOT NULL CHECK(urgency IN ('low','medium','high','critical')), landmark TEXT NOT NULL DEFAULT '', lat DOUBLE PRECISION,
  lng DOUBLE PRECISION, matched_shelter_id TEXT REFERENCES shelters(id) ON DELETE SET NULL, distance_km DOUBLE PRECISION,
  ambulance_requested BOOLEAN NOT NULL DEFAULT FALSE, status TEXT NOT NULL DEFAULT 'Open' CHECK(status IN ('Open','Dispatched','En Route','Fulfilled')),
  model_trace JSONB NOT NULL DEFAULT '{}'::jsonb, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS person_photo_data TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS consent_confirmed BOOLEAN DEFAULT FALSE;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS doc_type TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS doc_last4 TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS doc_eligibility_hint TEXT;
CREATE TABLE IF NOT EXISTS dispatch_events (
  id BIGSERIAL PRIMARY KEY, report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK(status IN ('Open','Dispatched','En Route','Fulfilled')), note TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS reports_status_created_idx ON reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS dispatch_events_report_idx ON dispatch_events(report_id, created_at);
