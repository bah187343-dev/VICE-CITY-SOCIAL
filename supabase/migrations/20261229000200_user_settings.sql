-- =========================================================
-- VICE CITY SOCIAL
-- Migration 002 : User Settings and Privacy
-- =========================================================

CREATE TABLE IF NOT EXISTS public.user_settings (
    user_id UUID PRIMARY KEY
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    language TEXT NOT NULL DEFAULT 'fr'
        CHECK (language IN ('fr', 'en', 'ru')),

    timezone TEXT NOT NULL DEFAULT 'Europe/Paris',

    theme TEXT NOT NULL DEFAULT 'system'
        CHECK (theme IN ('light', 'dark', 'system')),

    push_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    message_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    social_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    event_notifications BOOLEAN NOT NULL DEFAULT TRUE,

    show_online_status BOOLEAN NOT NULL DEFAULT TRUE,
    allow_messages_from TEXT NOT NULL DEFAULT 'everyone'
        CHECK (allow_messages_from IN (
            'everyone',
            'followers',
            'nobody'
        )),

    allow_tagging BOOLEAN NOT NULL DEFAULT TRUE,
    allow_mentions BOOLEAN NOT NULL DEFAULT TRUE,

    personalized_recommendations BOOLEAN NOT NULL DEFAULT TRUE,
    show_activity_status BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "settings_select_own"
ON public.user_settings;

CREATE POLICY "settings_select_own"
ON public.user_settings
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "settings_insert_own"
ON public.user_settings;

CREATE POLICY "settings_insert_own"
ON public.user_settings
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "settings_update_own"
ON public.user_settings;

CREATE POLICY "settings_update_own"
ON public.user_settings
FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "settings_delete_own"
ON public.user_settings;

CREATE POLICY "settings_delete_own"
ON public.user_settings
FOR DELETE
TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP TRIGGER IF EXISTS user_settings_set_updated_at
ON public.user_settings;

CREATE TRIGGER user_settings_set_updated_at
BEFORE UPDATE ON public.user_settings
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Create default settings whenever a profile is created.
CREATE OR REPLACE FUNCTION public.create_default_user_settings()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.user_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_created_settings
ON public.profiles;

CREATE TRIGGER on_profile_created_settings
AFTER INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.create_default_user_settings();

COMMENT ON TABLE public.user_settings IS
'Personal preferences, notifications and privacy settings.';
