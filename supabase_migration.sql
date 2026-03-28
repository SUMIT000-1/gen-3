-- ============================================================
--  StartupNest — Database Migration
--  Run this in: Supabase Dashboard → SQL Editor → Run
--  This adds all new columns needed for the full MVP.
-- ============================================================

-- ── 1. PROFILES: Add onboarding + extra fields ──────────────

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS is_onboarded BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS experience TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS preferred_role TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS expertise TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS collab_type TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS interests TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS resume_link TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS founder_name TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS industry TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS startup_stage TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS team_size_pref TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS startup_description TEXT DEFAULT '';

-- ── 2. STARTUPS: Add new fields ──────────────────────────────

ALTER TABLE startups
  ADD COLUMN IF NOT EXISTS problem TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS solution TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS industry TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS duration TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS stipend TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS resume_required BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS required_skills TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS open_roles TEXT[] DEFAULT '{}';

-- ── 3. APPLICATIONS: Add resume_url and cover_note ───────────

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS resume_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS cover_note TEXT DEFAULT '';

-- ── 4. STORAGE BUCKET: resumes ───────────────────────────────
-- ⚠ You must manually create the "resumes" bucket in:
--   Supabase Dashboard → Storage → New Bucket
--   Name: resumes | Public: YES
--
-- Then paste this policy in the SQL editor:

-- Allow authenticated users to upload their resumes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' 
    AND policyname = 'Authenticated users can upload resumes'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY "Authenticated users can upload resumes"
        ON storage.objects FOR INSERT
        TO authenticated
        WITH CHECK (bucket_id = 'resumes');
    $policy$;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' 
    AND policyname = 'Resume files are publicly viewable'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY "Resume files are publicly viewable"
        ON storage.objects FOR SELECT
        USING (bucket_id = 'resumes');
    $policy$;
  END IF;
END $$;
