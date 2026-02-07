-- 006b: Migrate existing 'joined' memberships to 'approved'
-- Must run AFTER 006a so the 'approved' enum value exists.

UPDATE public.activity_memberships SET status = 'approved' WHERE status = 'joined';
