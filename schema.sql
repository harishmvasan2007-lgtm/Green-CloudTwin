-- GREEN CLOUDTWIN - DATABASE SCHEMA
-- Execute this script in your Supabase SQL Editor.

-- 1. ZONES Table
CREATE TABLE IF NOT EXISTS zones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  floor TEXT NOT NULL,
  metrics JSONB NOT NULL,
  history JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS and create public policies
ALTER TABLE zones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read zones" ON zones FOR SELECT USING (true);
CREATE POLICY "Allow public write zones" ON zones FOR ALL USING (true) WITH CHECK (true);

-- 2. THRESHOLDS Table
CREATE TABLE IF NOT EXISTS thresholds (
  metric TEXT PRIMARY KEY,
  min_value NUMERIC,
  max_value NUMERIC,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE thresholds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read thresholds" ON thresholds FOR SELECT USING (true);
CREATE POLICY "Allow public write thresholds" ON thresholds FOR ALL USING (true) WITH CHECK (true);

-- 3. ALERTS Table
CREATE TABLE IF NOT EXISTS alerts (
  id TEXT PRIMARY KEY,
  zone_id TEXT,
  zone TEXT,
  parameter TEXT,
  message TEXT,
  severity TEXT,
  time TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read alerts" ON alerts FOR SELECT USING (true);
CREATE POLICY "Allow public write alerts" ON alerts FOR ALL USING (true) WITH CHECK (true);

-- 4. MAINTENANCE TICKETS Table
CREATE TABLE IF NOT EXISTS maintenance_tickets (
  id TEXT PRIMARY KEY,
  zone_id TEXT,
  zone TEXT,
  issue TEXT,
  priority TEXT,
  status TEXT,
  created_time TEXT,
  type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE maintenance_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read maintenance_tickets" ON maintenance_tickets FOR SELECT USING (true);
CREATE POLICY "Allow public write maintenance_tickets" ON maintenance_tickets FOR ALL USING (true) WITH CHECK (true);

-- 5. HISTORICAL TRENDS Table
CREATE TABLE IF NOT EXISTS historical_trends (
  id BIGSERIAL PRIMARY KEY,
  time TEXT NOT NULL,
  energy NUMERIC NOT NULL,
  water NUMERIC NOT NULL,
  occupancy INTEGER NOT NULL,
  avg_temp NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE historical_trends ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read historical_trends" ON historical_trends FOR SELECT USING (true);
CREATE POLICY "Allow public write historical_trends" ON historical_trends FOR ALL USING (true) WITH CHECK (true);
