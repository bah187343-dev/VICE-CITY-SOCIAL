-- =========================================================
-- VICE CITY SOCIAL
-- Migration 001 : Identity and Profiles
-- =========================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

    username TEXT NOT NULL,
    display_name TEXT NOT NULL,
    biography TEXT,
    avatar_url TEXT,
    cover_url TEXT,

    role TEXT NOT NULL DEFAULT 'user'
        CHECK (role IN (
            'user',
            'creator',
            'moderator',
            'admin',
            'super_admin'
        )),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN (
            'active',
            'pending',
            'suspended',
            'banned'
        )),

    visibility TEXT NOT NULL DEFAULT 'public'
        CHECK (visibility IN ('public', 'private')),

    is_verified BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT username_length CHECK (
        char_length(username) BETWEEN 3 AND 30
    ),

    CONSTRAINT display_name_length CHECK (
        char_length(display_name) BETWEEN 1 AND 80
    ),

    CONSTRAINT biography_length CHECK (
        biography IS NULL OR char_length(biography) <= 500
    )
);

-- Usernames are unique regardless of capitalization.
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_unique
ON public.profiles (LOWER(username));

CREATE INDEX IF NOT EXISTS profiles_status_idx
ON public.profiles (status);

CREATE INDEX IF NOT EXISTS profiles_created_at_idx
ON public.profiles (created_at DESC);

-- Automatically maintain updated_at.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_updated_at
ON public.profiles;

CREATE TRIGGER profiles_set_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Prevent ordinary users from changing protected account fields.
CREATE OR REPLACE FUNCTION public.protect_profile_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF auth.uid() IS NOT NULL AND auth.uid() = OLD.id THEN
        NEW.role := OLD.role;
        NEW.status := OLD.status;
        NEW.is_verified := OLD.is_verified;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_protect_fields
ON public.profiles;

CREATE TRIGGER profiles_protect_fields
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profile_fields();

-- Automatically create a profile after Supabase registration.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    generated_username TEXT;
    generated_display_name TEXT;
BEGIN
    generated_username := LOWER(
        REGEXP_REPLACE(
            COALESCE(NEW.raw_user_meta_data ->> 'username', ''),
            '[^a-zA-Z0-9_.]',
            '',
            'g'
        )
    );

    generated_username := LEFT(generated_username, 30);

    IF char_length(generated_username) < 3 THEN
        generated_username :=
            'user_' || LEFT(REPLACE(NEW.id::TEXT, '-', ''), 12);
    END IF;

    generated_display_name := COALESCE(
        NULLIF(
            TRIM(NEW.raw_user_meta_data ->> 'display_name'),
            ''
        ),
        generated_username
    );

    INSERT INTO public.profiles (
        id,
        username,
        display_name
    )
    VALUES (
        NEW.id,
        generated_username,
        LEFT(generated_display_name, 80)
    );

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created
ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- Enable Row Level Security.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can read public profiles.
-- Private profiles are visible only to their owners for now.
DROP POLICY IF EXISTS "profiles_select_policy"
ON public.profiles;

CREATE POLICY "profiles_select_policy"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    visibility = 'public'
    OR id = (SELECT auth.uid())
);

-- Users can update their own editable profile fields.
DROP POLICY IF EXISTS "profiles_update_policy"
ON public.profiles;

CREATE POLICY "profiles_update_policy"
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

-- No direct client INSERT or DELETE policy is provided.
-- Profile creation is handled by the auth trigger.

COMMENT ON TABLE public.profiles IS
'VICE CITY SOCIAL user profiles and account identity.';

COMMENT ON COLUMN public.profiles.is_verified IS
'Identity verification controlled by authorized server operations.';

COMMENT ON COLUMN public.profiles.role IS
'Platform role. Must never be assigned by an ordinary client.';

COMMENT ON COLUMN public.profiles.status IS
'Account status controlled by authorized moderation operations.';

