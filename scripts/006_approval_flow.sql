-- ============================================================
-- 006_approval_flow.sql
-- Adds pending/approved/rejected membership flow,
-- location_private on activities, and creator RLS policies.
-- ============================================================

-- 1. Add new enum values to membership_status
ALTER TYPE membership_status ADD VALUE IF NOT EXISTS 'pending';
ALTER TYPE membership_status ADD VALUE IF NOT EXISTS 'approved';
ALTER TYPE membership_status ADD VALUE IF NOT EXISTS 'rejected';

-- 2. Add host_code to checkin_method (used by verifiedCheckIn)
ALTER TYPE checkin_method ADD VALUE IF NOT EXISTS 'host_code';

-- 3. Migrate existing 'joined' rows to 'approved'
UPDATE public.activity_memberships SET status = 'approved' WHERE status = 'joined';

-- 4. Add location_private to activities
ALTER TABLE public.activities ADD COLUMN IF NOT EXISTS location_private text;

-- 5. Allow activity creators to SELECT memberships for their activities
DO $$ BEGIN
  CREATE POLICY "memberships_select_creator" ON public.activity_memberships
    FOR SELECT TO authenticated
    USING (
      EXISTS (
        SELECT 1 FROM public.activities
        WHERE activities.id = activity_memberships.activity_id
        AND activities.created_by = auth.uid()
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 6. Allow activity creators to UPDATE memberships for their activities
DO $$ BEGIN
  CREATE POLICY "memberships_update_creator" ON public.activity_memberships
    FOR UPDATE TO authenticated
    USING (
      EXISTS (
        SELECT 1 FROM public.activities
        WHERE activities.id = activity_memberships.activity_id
        AND activities.created_by = auth.uid()
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
