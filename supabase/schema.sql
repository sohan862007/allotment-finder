-- Enable pg_trgm extension for fast fuzzy search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================
-- STUDENTS TABLE (shared, read-only for authenticated users)
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  ht TEXT NOT NULL,
  rank INTEGER NOT NULL,
  name TEXT NOT NULL,
  sex TEXT,
  caste TEXT,
  region TEXT,
  seat_category TEXT,
  college_code TEXT NOT NULL,
  college_name TEXT NOT NULL,
  branch_code TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  allotment_round TEXT DEFAULT '1',
  year INTEGER DEFAULT 2026
);

-- Trigram index for fast name search
CREATE INDEX IF NOT EXISTS idx_students_name_trgm
  ON students USING gin (name gin_trgm_ops);

-- Index on college for filtering
CREATE INDEX IF NOT EXISTS idx_students_college
  ON students (college_name);

-- RLS: authenticated users can read students
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students are readable by authenticated users"
  ON students FOR SELECT
  USING (auth.role() = 'authenticated');

-- ============================================================
-- SEARCH HISTORY (private per user via RLS)
-- ============================================================
CREATE TABLE IF NOT EXISTS search_history (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  result_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_history_user
  ON search_history (user_id, created_at DESC);

ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own history"
  ON search_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own history"
  ON search_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own history"
  ON search_history FOR DELETE
  USING (auth.uid() = user_id);
