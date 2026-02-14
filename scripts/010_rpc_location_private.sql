-- 010: Kill member-read policy on activity_secrets, create SECURITY DEFINER RPC
-- activity_secrets must be creator-only SELECT/INSERT/UPDATE.
-- Approved members get location_private via RPC only.

-- 1) Drop the dangerous policy that gave approved members full row access
DROP POLICY IF EXISTS "activity_secrets_select_approved" ON activity_secrets;

-- 2) Verify creator-only policies remain (idempotent)
DROP POLICY IF EXISTS "secrets_select_creator" ON activity_secrets;
CREATE POLICY "secrets_select_creator"
  ON activity_secrets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM activities
      WHERE activities.id = activity_secrets.activity_id
        AND activities.created_by = auth.uid()
    )
  );

-- 3) RPC: get_activity_location_private
--    Returns location_private for a given activity_id.
--    Caller must be creator OR approved member. Returns NULL otherwise.
--    SECURITY DEFINER bypasses RLS so the function can read activity_secrets
--    even though the caller has no direct SELECT permission.
CREATE OR REPLACE FUNCTION get_activity_location_private(p_activity_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid;
  v_is_creator boolean;
  v_is_approved boolean;
  v_location text;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN NULL;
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

  IF NOT v_is_creator AND NOT v_is_approved THEN
    RETURN NULL;
  END IF;

  SELECT location_private INTO v_location
  FROM activity_secrets
  WHERE activity_id = p_activity_id;

  RETURN v_location;
END;
$$;

-- 4) Grant execute only to authenticated, never anon
REVOKE ALL ON FUNCTION get_activity_location_private(uuid) FROM anon;
REVOKE ALL ON FUNCTION get_activity_location_private(uuid) FROM public;
GRANT EXECUTE ON FUNCTION get_activity_location_private(uuid) TO authenticated;
