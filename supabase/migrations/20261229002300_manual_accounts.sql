-- =========================================================
-- VICE CITY SOCIAL
-- Migration 023 : Manual account creation
-- =========================================================

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS created_manually BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS created_by_admin UUID
REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS manual_creation_method TEXT
CHECK (
    manual_creation_method IS NULL
    OR manual_creation_method IN ('email', 'phone')
);

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS manually_created_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS profiles_created_manually_idx
ON public.profiles(created_manually)
WHERE created_manually = TRUE;

CREATE INDEX IF NOT EXISTS profiles_created_by_admin_idx
ON public.profiles(created_by_admin);

COMMENT ON COLUMN public.profiles.created_manually IS
'Indicates that the account was created by a super administrator.';

COMMENT ON COLUMN public.profiles.must_change_password IS
'Requires the user to replace their temporary password before using the platform.';

COMMENT ON COLUMN public.profiles.created_by_admin IS
'Super administrator who created the account.';

COMMENT ON COLUMN public.profiles.manual_creation_method IS
'Contact method used during manual account creation.';

COMMENT ON COLUMN public.profiles.manually_created_at IS
'Timestamp of manual account creation.';
