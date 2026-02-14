-- 011: Public-ready check-in hardening
-- 1) Unique constraint on checkins (user_id, activity_id) for duplicate prevention
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'checkins_user_activity_unique'
  ) THEN
    ALTER TABLE checkins ADD CONSTRAINT checkins_user_activity_unique UNIQUE (user_id, activity_id);
  END IF;
END $$;

-- 2) Index for rate limit queries on checkin_attempts
CREATE INDEX IF NOT EXISTS idx_checkin_attempts_rate_limit
  ON checkin_attempts (user_id, activity_id, created_at DESC);

-- 3) RPC: validate_activity_checkin_code
--    SECURITY DEFINER -- bypasses RLS to read activity_secrets.
--    Caller must be creator OR approved member.
--    Compares input code to stored checkin_code.
--    Returns boolean. Never exposes the code itself.
CREATE OR REPLACE FUNCTION validate_activity_checkin_code(
  p_activity_id uuid,
  p_code text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid;
  v_is_creator boolean;
  v_is_approved boolean;
  v_stored_code text;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  -- Check if caller is creator
  SELECT EXISTS(
    SELECT 1 FROM activities
    WHERE id = p_activity_id AND created_by = v_uid
  ) INTO v_is_creator;

  -- Check if caller is approved member
  SELECT EXISTS(
    SELECT 1 FROM activity_memberships
    WHERE activity_id = p_activity_id
      AND user_id = v_uid
      AND status = 'approved'
  ) INTO v_is_approved;

  -- Must be creator or approved member
  IF NOT v_is_creator AND NOT v_is_approved THEN
    RETURN false;
  END IF;

  -- Fetch the stored code
  SELECT checkin_code INTO v_stored_code
  FROM activity_secrets
  WHERE activity_id = p_activity_id;

  IF v_stored_code IS NULL THEN
    RETURN false;
  END IF;

  -- Compare trimmed input to stored code
  RETURN v_stored_code = trim(p_code);
END;
$$;

-- Permissions: authenticated only
REVOKE ALL ON FUNCTION validate_activity_checkin_code(uuid, text) FROM anon;
REVOKE ALL ON FUNCTION validate_activity_checkin_code(uuid, text) FROM public;
GRANT EXECUTE ON FUNCTION validate_activity_checkin_code(uuid, text) TO authenticated;
