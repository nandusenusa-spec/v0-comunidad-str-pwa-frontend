-- 006a: Add enum values, column, and RLS policies (no data changes)

ALTER TYPE membership_status ADD VALUE IF NOT EXISTS 'pending';
ALTER TYPE membership_status ADD VALUE IF NOT EXISTS 'approved';
ALTER TYPE membership_status ADD VALUE IF NOT EXISTS 'rejected';

ALTER TYPE checkin_method ADD VALUE IF NOT EXISTS 'host_code';

ALTER TABLE public.activities ADD COLUMN IF NOT EXISTS location_private text;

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
