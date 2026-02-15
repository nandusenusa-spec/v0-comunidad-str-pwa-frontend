-- 008_drop_secrets_from_activities.sql
-- Final security hardening: drop leaked columns, fix RLS, fix checkin_attempts schema

-- ============================================================
-- 1. DROP SECRET COLUMNS FROM activities (backfill already done in 007)
-- ============================================================
ALTER TABLE activities DROP COLUMN IF EXISTS checkin_code;
ALTER TABLE activities DROP COLUMN IF EXISTS location_private;

-- ============================================================
-- 2. FIX activity_secrets RLS: ONLY creator can SELECT (not approved members)
--    Approved members should NEVER see checkin_code
-- ============================================================
DROP POLICY IF EXISTS secrets_select_authorized ON activity_secrets;
CREATE POLICY secrets_select_creator ON activity_secrets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM activities a
      WHERE a.id = activity_secrets.activity_id
        AND a.created_by = auth.uid()
    )
  );

-- ============================================================
-- 3. ADD success column to checkin_attempts (code references it but it was missing)
-- ============================================================
ALTER TABLE checkin_attempts ADD COLUMN IF NOT EXISTS success boolean NOT NULL DEFAULT false;

-- ============================================================
-- 4. ADD username column to profiles (code references it in getPendingRequests)
-- ============================================================
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS username text;

-- Backfill username from email prefix where null
UPDATE profiles SET username = split_part(email, '@', 1)
WHERE username IS NULL AND email IS NOT NULL;

-- ============================================================
-- 5. Ensure memberships INSERT prevents self-approval by forcing status=pending
--    (app code already handles this, but belt-and-suspenders)
-- ============================================================
DROP POLICY IF EXISTS memberships_insert_own ON activity_memberships;
CREATE POLICY memberships_insert_own ON activity_memberships
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    AND status = 'pending'
  );
