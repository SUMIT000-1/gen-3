-- ==========================================
-- STARTUPNEST WORKSPACE TABLES
-- Run this in the Supabase SQL Editor
-- ==========================================

-- 1. Create Workspace Messages Table
CREATE TABLE IF NOT EXISTS workspace_messages (
  id uuid default gen_random_uuid() primary key,
  startup_id uuid references startups(id) on delete cascade not null,
  user_email text not null,
  text text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Workspace Tasks Table
CREATE TABLE IF NOT EXISTS workspace_tasks (
  id uuid default gen_random_uuid() primary key,
  startup_id uuid references startups(id) on delete cascade not null,
  text text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Enable RLS (Optional, but good practice. For MVP, we will just allow public access if RLS is enabled)
ALTER TABLE workspace_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_tasks ENABLE ROW LEVEL SECURITY;

-- 4. Create simple open policies for MVP
CREATE POLICY "Enable read/write access for all messages" ON workspace_messages FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable read/write access for all tasks" ON workspace_tasks FOR ALL USING (true) WITH CHECK (true);

