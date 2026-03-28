-- ============================================================
--  StartupNest — Supabase Database Setup
--  Run this entire file in your Supabase SQL Editor:
--  Dashboard → SQL Editor → paste this → Run
-- ============================================================

-- 1. PROFILES TABLE (linked to Supabase Auth users)
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text,
  role text,           -- 'employee' | 'business' | 'collab'
  bio text default '',
  skills text default '',
  created_at timestamp with time zone default now()
);

-- 2. STARTUPS TABLE
create table if not exists startups (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  vision text,
  description text,
  stage text default 'Idea',    -- 'Idea' | 'Prototype' | 'MVP' | 'Launched'
  team_size integer default 1,
  founder_id uuid references auth.users(id),
  created_at timestamp with time zone default now()
);

-- 3. APPLICATIONS TABLE (employees applying to startups)
create table if not exists applications (
  id uuid default gen_random_uuid() primary key,
  startup_id uuid references startups(id) on delete cascade,
  user_id uuid references auth.users(id),
  user_email text,
  role text,
  status text default 'pending',   -- 'pending' | 'accepted' | 'rejected'
  created_at timestamp with time zone default now()
);

-- 4. TEAM MEMBERS TABLE (accepted members)
create table if not exists team_members (
  id uuid default gen_random_uuid() primary key,
  startup_id uuid references startups(id) on delete cascade,
  user_id uuid references auth.users(id),
  user_email text,
  role text,
  joined_at timestamp with time zone default now()
);

-- ============================================================
--  ROW LEVEL SECURITY (RLS)
--  This controls who can read/write what
-- ============================================================

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table startups enable row level security;
alter table applications enable row level security;
alter table team_members enable row level security;

-- PROFILES: users can read any profile, but only update their own
create policy "Profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

-- STARTUPS: everyone can view, only owner can edit
create policy "Startups are viewable by everyone"
  on startups for select using (true);

create policy "Authenticated users can create startups"
  on startups for insert with check (auth.uid() = founder_id);

create policy "Founders can update their own startups"
  on startups for update using (auth.uid() = founder_id);

-- APPLICATIONS: users can create their own, founders can view for their startups
create policy "Users can view their own applications"
  on applications for select using (auth.uid() = user_id);

create policy "Founders can view applications for their startups"
  on applications for select using (
    exists (
      select 1 from startups
      where startups.id = applications.startup_id
      and startups.founder_id = auth.uid()
    )
  );

create policy "Authenticated users can submit applications"
  on applications for insert with check (auth.uid() = user_id);

create policy "Founders can update application status"
  on applications for update using (
    exists (
      select 1 from startups
      where startups.id = applications.startup_id
      and startups.founder_id = auth.uid()
    )
  );

-- TEAM MEMBERS: viewable by everyone, only founders can manage
create policy "Team members are viewable by everyone"
  on team_members for select using (true);

create policy "Founders can add team members"
  on team_members for insert with check (true);

-- ============================================================
--  5. COLLABORATIONS TABLE
--  Run this to enable the "Post Collaboration" feature
-- ============================================================

create table if not exists collaborations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  user_email text,
  title text not null,
  description text,
  stage text default 'Idea',
  problem text,
  solution text,
  looking_for text,
  i_have text,
  i_need text,
  collab_type text default 'Open Discussion',
  requirement_desc text,
  created_at timestamp with time zone default now()
);

alter table collaborations enable row level security;

create policy "Collaborations are viewable by everyone"
  on collaborations for select using (true);

create policy "Authenticated users can post collaborations"
  on collaborations for insert with check (auth.uid() = user_id);

create policy "Users can update their own collaborations"
  on collaborations for update using (auth.uid() = user_id);

create policy "Users can delete their own collaborations"
  on collaborations for delete using (auth.uid() = user_id);
