-- 007_security_hotfix.sql
-- Security hotfix: secrets table, RLS hardening, checkin_attempts rate-limit table, profiles.display_name

-- ============================================================
-- 1. CREATE activity_secrets TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_secrets (
  activity_id uuid PRIMARY KEY REFERENCES activities(id) ON DELETE CASCADE,
  checkin_code text NOT NULL,
  location_private text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activity_secrets ENABLE ROW LEVEL SECURITY;

-- Backfill from activities
INSERT INTO activity_secrets (activity_id, checkin_code, location_private)
SELECT id, COALESCE(checkin_code, lpad(floor(random() * 1000000)::text, 6, '0')), location_private
FROM activities
ON CONFLICT (activity_id) DO NOTHING;

-- RLS: SELECT secrets only for creator or approved members
DROP POLICY IF EXISTS secrets_select_authorized ON activity_secrets;
CREATE POLICY secrets_select_authorized ON activity_secrets
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM activities a WHERE a.id = activity_id AND a.created_by = auth.uid())
    OR EXISTS (
      SELECT 1 FROM activity_memberships am
      WHERE am.activity_id = activity_secrets.activity_id
        AND am.user_id = auth.uid()
        AND am.status = 'approved'
    )
  );

-- RLS: UPDATE secrets only for creator
DROP POLICY IF EXISTS secrets_update_creator ON activity_secrets;
CREATE POLICY secrets_update_creator ON activity_secrets
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM activities a WHERE a.id = activity_id AND a.created_by = auth.uid())
  );

-- RLS: INSERT secrets only for creator
DROP POLICY IF EXISTS secrets_insert_creator ON activity_secrets;
CREATE POLICY secrets_insert_creator ON activity_secrets
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM activities a WHERE a.id = activity_id AND a.created_by = auth.uid())
  );

-- ============================================================
-- 2. FIX activities SELECT policy: exclude secrets
-- ============================================================
-- Drop existing public select and recreate without secret columns.
-- Since Postgres RLS works at row level (not column), we use a VIEW approach:
-- We keep the RLS as-is but STRIP secret columns from all app queries (done in app code).
-- Additionally, we'll remove the columns from activities after confirming backfill.

-- NOTE: We DON'T drop columns yet to avoid breaking running deployments.
-- The app code will stop selecting them. Columns will be dropped in a future migration.

-- ============================================================
-- 3. FIX memberships: REMOVE self-approval policy
-- ============================================================
DROP POLICY IF EXISTS memberships_update_own ON activity_memberships;

-- The memberships_update_creator policy already exists and is correct:
-- Only the activity creator can UPDATE memberships (approve/reject).
-- Verify it exists, recreate if not:
DROP POLICY IF EXISTS memberships_update_creator ON activity_memberships;
CREATE POLICY memberships_update_creator ON activity_memberships
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM activities a
      WHERE a.id = activity_memberships.activity_id
        AND a.created_by = auth.uid()
    )
  );

-- ============================================================
-- 4. FIX checkins: require approved membership or creator
-- ============================================================
DROP POLICY IF EXISTS checkins_insert_own ON checkins;
CREATE POLICY checkins_insert_approved ON checkins
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    AND (
      -- User is activity creator
      EXISTS (
        SELECT 1 FROM activities a
        WHERE a.id = checkins.activity_id AND a.created_by = auth.uid()
      )
      OR
      -- User has approved membership
      EXISTS (
        SELECT 1 FROM activity_memberships am
        WHERE am.activity_id = checkins.activity_id
          AND am.user_id = auth.uid()
          AND am.status = 'approved'
      )
    )
  );

-- Also restrict SELECT: users can only see their own checkins
-- (policy checkins_select_own already does this, but let's ensure)
DROP POLICY IF EXISTS checkins_select_own ON checkins;
CREATE POLICY checkins_select_own ON checkins
  FOR SELECT USING (user_id = auth.uid());

-- ============================================================
-- 5. CREATE checkin_attempts TABLE (rate limiting)
-- ============================================================
CREATE TABLE IF NOT EXISTS checkin_attempts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  activity_id uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE checkin_attempts ENABLE ROW LEVEL SECURITY;

-- Users can insert their own attempts
DROP POLICY IF EXISTS attempts_insert_own ON checkin_attempts;
CREATE POLICY attempts_insert_own ON checkin_attempts
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can read their own attempts (for counting)
DROP POLICY IF EXISTS attempts_select_own ON checkin_attempts;
CREATE POLICY attempts_select_own ON checkin_attempts
  FOR SELECT USING (user_id = auth.uid());

-- ============================================================
-- 6. ADD display_name to profiles
-- ============================================================
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS display_name text;

-- Backfill display_name from email (take part before @)
UPDATE profiles SET display_name = split_part(email, '@', 1) WHERE display_name IS NULL AND email IS NOT NULL;
