-- ============================================================
-- ComunidadSTR  002_rls_policies.sql
-- Idempotent: safe to run multiple times.
-- Enables RLS, creates policies, creates profile trigger.
-- ============================================================

-- ============================================================
-- 1. Enable RLS on every table
-- ============================================================
ALTER TABLE public.profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins             ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 2. profiles
--    - Users can read, insert, and update ONLY their own row.
-- ============================================================
DO $$ BEGIN
  CREATE POLICY "profiles_select_own" ON public.profiles
    FOR SELECT USING (auth.uid() = id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "profiles_insert_own" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 3. activities
--    - Anyone (anon + authenticated) can SELECT (home page).
--    - Only authenticated users can INSERT their own.
--    - Only the creator can UPDATE or DELETE.
-- ============================================================
DO $$ BEGIN
  DROP POLICY IF EXISTS "activities_select_authenticated" ON public.activities;
EXCEPTION WHEN undefined_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "activities_select_public" ON public.activities
    FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "activities_insert_authenticated" ON public.activities
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = created_by);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "activities_update_own" ON public.activities
    FOR UPDATE TO authenticated
    USING (auth.uid() = created_by);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "activities_delete_own" ON public.activities
    FOR DELETE TO authenticated
    USING (auth.uid() = created_by);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 4. activity_memberships
--    - Users can read, insert, update, delete ONLY their own rows.
-- ============================================================
DO $$ BEGIN
  CREATE POLICY "memberships_select_own" ON public.activity_memberships
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "memberships_insert_own" ON public.activity_memberships
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "memberships_update_own" ON public.activity_memberships
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "memberships_delete_own" ON public.activity_memberships
    FOR DELETE TO authenticated
    USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 5. checkins
--    - Users can read and insert ONLY their own rows.
-- ============================================================
DO $$ BEGIN
  CREATE POLICY "checkins_select_own" ON public.checkins
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "checkins_insert_own" ON public.checkins
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 6. Auto-create profile on signup (trigger)
--    Runs as SECURITY DEFINER to bypass RLS.
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, created_at)
  VALUES (NEW.id, NEW.email, 'user', now())
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
