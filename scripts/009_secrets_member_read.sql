-- 009: Allow approved members to SELECT from activity_secrets (for location_private)
-- App code MUST only select location_private for members, never checkin_code.

DROP POLICY IF EXISTS "activity_secrets_select_approved" ON activity_secrets;

CREATE POLICY "activity_secrets_select_approved"
  ON activity_secrets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM activity_memberships
      WHERE activity_memberships.activity_id = activity_secrets.activity_id
        AND activity_memberships.user_id = auth.uid()
        AND activity_memberships.status = 'approved'
    )
  );
