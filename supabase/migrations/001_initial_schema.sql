-- ============================================
-- AAS Command Center — Supabase Database Schema
-- Version 3.0 | Migration: 001_initial_schema
-- ============================================

-- ============================================
-- 1. MASTER_KARYAWAN → employees
-- ============================================
CREATE TABLE employees (
  id TEXT PRIMARY KEY,                 -- ID Karyawan (misal: "12345")
  nama TEXT NOT NULL,
  station TEXT NOT NULL DEFAULT 'CGK',
  role TEXT NOT NULL DEFAULT 'STAFF'
    CHECK (role IN ('STAFF','LEADER','KOORDINATOR','DEPUTY','ADMIN')),
  area TEXT NOT NULL DEFAULT 'ALL',
  pin TEXT NOT NULL DEFAULT '1234',    -- PIN untuk login (4-6 digit)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- Allow read for all authenticated (via service role for API routes)
CREATE POLICY "employees_select" ON employees FOR SELECT USING (true);
CREATE POLICY "employees_insert" ON employees FOR INSERT WITH CHECK (true);
CREATE POLICY "employees_update" ON employees FOR UPDATE USING (true);
CREATE POLICY "employees_delete" ON employees FOR DELETE USING (true);

-- ============================================
-- 2. duty_records (unified: DB_DEPUTY + DB_LEADER + DB_KOORDINATOR + DB_DEPUTY_POST)
-- ============================================
CREATE TABLE duty_records (
  id SERIAL PRIMARY KEY,
  id_ref TEXT NOT NULL,                -- "ID-{timestamp}"
  tanggal DATE NOT NULL,
  shift TEXT NOT NULL,
  station TEXT NOT NULL,
  divisi TEXT NOT NULL,
  control_point TEXT NOT NULL,
  target NUMERIC DEFAULT 0,
  satuan TEXT DEFAULT 'Poin',
  real_value NUMERIC DEFAULT 0,
  rca TEXT DEFAULT '',
  cap TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'PRE'
    CHECK (status IN ('PRE','PROSES','POST')),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  user_id TEXT REFERENCES employees(id),
  evidence_url TEXT DEFAULT '',
  jam_target TEXT DEFAULT '',          -- "JAM_HH:mm" or ""
  source_role TEXT NOT NULL            -- Which role created this record
    CHECK (source_role IN ('DEPUTY','LEADER','KOORDINATOR')),
  is_deputy_post BOOLEAN DEFAULT FALSE, -- true = dari Post-Duty gabungan Deputy
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE duty_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "duty_select" ON duty_records FOR SELECT USING (true);
CREATE POLICY "duty_insert" ON duty_records FOR INSERT WITH CHECK (true);
CREATE POLICY "duty_update" ON duty_records FOR UPDATE USING (true);

CREATE INDEX idx_duty_station_date ON duty_records(station, tanggal);
CREATE INDEX idx_duty_id_ref ON duty_records(id_ref);
CREATE INDEX idx_duty_status ON duty_records(status);
CREATE INDEX idx_duty_source_role ON duty_records(source_role);
CREATE INDEX idx_duty_jam_target ON duty_records(jam_target);
CREATE INDEX idx_duty_user_id ON duty_records(user_id);
CREATE INDEX idx_duty_composite ON duty_records(station, tanggal, source_role, status);

-- ============================================
-- 3. Checklist_Staff → staff_checklist
-- ============================================
CREATE TABLE staff_checklist (
  id SERIAL PRIMARY KEY,
  flight_id TEXT NOT NULL,             -- "{date}_{airline}{flightNo}_{station}"
  staff_id TEXT REFERENCES employees(id),
  staff_name TEXT NOT NULL,
  date DATE NOT NULL,
  airline TEXT NOT NULL,               -- JT/ID/IW/IU
  flight_no TEXT NOT NULL,
  station TEXT NOT NULL,
  registrasi TEXT DEFAULT '',
  status_flight TEXT DEFAULT '',
  -- Time fields
  eta TEXT DEFAULT '',
  etd TEXT DEFAULT '',
  sta TEXT DEFAULT '',
  ata TEXT DEFAULT '',
  std TEXT DEFAULT '',
  atd TEXT DEFAULT '',
  -- Load info
  pax_down INT DEFAULT 0,
  pax_up INT DEFAULT 0,
  bag_down INT DEFAULT 0,
  bag_up INT DEFAULT 0,
  cargo_down INT DEFAULT 0,
  cargo_up INT DEFAULT 0,
  offload TEXT DEFAULT 'Nihil',
  -- Equipment Request & Actual stored as JSONB for flexibility
  equipment_request JSONB DEFAULT '{
    "gerobak": 0, "cbl": 0, "accar": 0, "gtc": 0,
    "gpu": 0, "fullgse": 0, "neoplane": 0, "chock": 0
  }',
  equipment_actual JSONB DEFAULT '{
    "gerobak": 0, "cbl": 0, "accar": 0, "gtc": 0,
    "gpu": 0, "fullgse": 0, "neoplane": 0, "chock": 0
  }',
  -- Komponen SDM Request stored as JSONB
  komponen_request JSONB DEFAULT '{
    "lm": 0, "avsec": 0, "aiec": 0, "porter": 0,
    "tehnik": 0, "gse": 0, "catering": 0
  }',
  -- Briefing
  pre_briefing TEXT DEFAULT '',
  post_briefing TEXT DEFAULT '',
  -- KPI stored as JSONB
  kpi JSONB DEFAULT '{
    "target_tat": "", "irreg": "", "delay_aas": "",
    "closing": "", "btu": 0, "limrel": 0, "boarding": "",
    "damage": "", "reconsil": "", "stample": ""
  }',
  area_tugas TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'PRE'
    CHECK (status IN ('PRE','POST')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE staff_checklist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "checklist_select" ON staff_checklist FOR SELECT USING (true);
CREATE POLICY "checklist_insert" ON staff_checklist FOR INSERT WITH CHECK (true);
CREATE POLICY "checklist_update" ON staff_checklist FOR UPDATE USING (true);

CREATE INDEX idx_checklist_flight ON staff_checklist(flight_id);
CREATE INDEX idx_checklist_staff ON staff_checklist(staff_id);
CREATE INDEX idx_checklist_status ON staff_checklist(status);
CREATE INDEX idx_checklist_date ON staff_checklist(date);

-- ============================================
-- 4. staff_pc → staff_passasi
-- ============================================
CREATE TABLE staff_passasi (
  id SERIAL PRIMARY KEY,
  staff_id TEXT REFERENCES employees(id),
  staff_name TEXT NOT NULL,
  station TEXT NOT NULL,
  date DATE NOT NULL,
  flight_id TEXT NOT NULL UNIQUE,      -- Enforced uniqueness (duplikasi ditolak)
  airline TEXT NOT NULL,
  flight_no TEXT NOT NULL,
  closing_baggage INT DEFAULT 0,
  wheelchair INT DEFAULT 0,
  sepeda INT DEFAULT 0,
  surfboard INT DEFAULT 0,
  prebook_meal INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE staff_passasi ENABLE ROW LEVEL SECURITY;
CREATE POLICY "passasi_select" ON staff_passasi FOR SELECT USING (true);
CREATE POLICY "passasi_insert" ON staff_passasi FOR INSERT WITH CHECK (true);

CREATE INDEX idx_passasi_staff ON staff_passasi(staff_id);
CREATE INDEX idx_passasi_date ON staff_passasi(date);

-- ============================================
-- 5. staff_bge_dep → staff_baggage
-- ============================================
CREATE TABLE staff_baggage (
  id SERIAL PRIMARY KEY,
  staff_id TEXT REFERENCES employees(id),
  staff_name TEXT NOT NULL,
  station TEXT NOT NULL,
  date DATE NOT NULL,
  flight_id TEXT NOT NULL UNIQUE,      -- Enforced uniqueness
  airline TEXT NOT NULL,
  flight_no TEXT NOT NULL,
  inbound INT DEFAULT 0,
  transit INT DEFAULT 0,
  closing_summary TEXT DEFAULT '',
  findings_summary TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE staff_baggage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "baggage_select" ON staff_baggage FOR SELECT USING (true);
CREATE POLICY "baggage_insert" ON staff_baggage FOR INSERT WITH CHECK (true);

CREATE INDEX idx_baggage_staff ON staff_baggage(staff_id);
CREATE INDEX idx_baggage_date ON staff_baggage(date);

-- ============================================
-- 6. sessions (untuk tracking login sessions)
-- ============================================
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT REFERENCES employees(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sessions_all" ON sessions USING (true) WITH CHECK (true);

CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_employee ON sessions(employee_id);
CREATE INDEX idx_sessions_expires ON sessions(expires_at);

-- ============================================
-- Helper function: auto-update updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_checklist_updated_at
  BEFORE UPDATE ON staff_checklist
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
