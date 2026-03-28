-- ============================================================
-- StartupNest — Workspace Tables Setup
-- Run this in: Supabase Dashboard → SQL Editor → Run
-- This creates the workspace tables and enables Realtime.
-- ============================================================

-- 1. Create workspace_messages table
CREATE TABLE IF NOT EXISTS workspace_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE,
  user_email TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create workspace_tasks table
CREATE TABLE IF NOT EXISTS workspace_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Enable row-level security (optional but recommended, here we allow all for MVP)
ALTER TABLE workspace_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable all for authenticated users" ON workspace_messages FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON workspace_tasks FOR ALL TO authenticated USING (true);


-- 4. Enable Realtime for both tables
-- This adds the tables to the supabase_realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE workspace_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE workspace_tasks;
