-- =========================================================
-- VICE CITY SOCIAL
-- Migration 008 : Notifications
-- =========================================================

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    recipient_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    actor_id UUID
        REFERENCES public.profiles(id) ON DELETE SET NULL,

    notification_type TEXT NOT NULL CHECK (
        notification_type IN (
            'like',
            'comment',
            'follow',
            'follow_request',
            'follow_accepted',
            'mention',
            'tag',
            'message',
            'story_reaction',
            'story_reply',
            'event_invitation',
            'event_reminder',
            'event_update',
            'coin_purchase',
            'coin_transaction',
            'premium',
            'verification',
            'moderation',
            'system'
        )
    ),

    title TEXT NOT NULL,
    body TEXT,

    entity_type TEXT,
    entity_id UUID,

    action_url TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT notification_body_length
        CHECK (body IS NULL OR char_length(body) <= 2000),

    CONSTRAINT notification_title_length
        CHECK (char_length(title) <= 200),

    CONSTRAINT notification_metadata_object
        CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS notifications_recipient_date_idx
ON public.notifications(recipient_id, created_at DESC);

CREATE INDEX IF NOT EXISTS notifications_unread_idx
ON public.notifications(recipient_id, created_at DESC)
WHERE is_read = FALSE;

CREATE INDEX IF NOT EXISTS notifications_actor_idx
ON public.notifications(actor_id);

-- =========================================================
-- Notification preferences
-- =========================================================

CREATE TABLE IF NOT EXISTS public.notification_preferences (
    user_id UUID PRIMARY KEY
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    likes BOOLEAN NOT NULL DEFAULT TRUE,
    comments BOOLEAN NOT NULL DEFAULT TRUE,
    follows BOOLEAN NOT NULL DEFAULT TRUE,
    mentions BOOLEAN NOT NULL DEFAULT TRUE,
    messages BOOLEAN NOT NULL DEFAULT TRUE,
    stories BOOLEAN NOT NULL DEFAULT TRUE,
    events BOOLEAN NOT NULL DEFAULT TRUE,
    wallet BOOLEAN NOT NULL DEFAULT TRUE,
    premium BOOLEAN NOT NULL DEFAULT TRUE,
    system BOOLEAN NOT NULL DEFAULT TRUE,

    push_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,

    quiet_hours_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    quiet_hours_start TIME,
    quiet_hours_end TIME,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT quiet_hours_complete CHECK (
        quiet_hours_enabled = FALSE
        OR (
            quiet_hours_start IS NOT NULL
            AND quiet_hours_end IS NOT NULL
        )
    )
);

-- Automatically create notification preferences for new profiles.
CREATE OR REPLACE FUNCTION public.create_notification_preferences()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.notification_preferences(user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$;

CREATE TRIGGER profile_notification_preferences
AFTER INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.create_notification_preferences();

-- Create defaults for existing profiles.
INSERT INTO public.notification_preferences(user_id)
SELECT id FROM public.profiles
ON CONFLICT (user_id) DO NOTHING;

-- =========================================================
-- Secure notification read operation
-- =========================================================

CREATE OR REPLACE FUNCTION public.mark_notification_read(
    target_notification UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    affected INTEGER;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    UPDATE public.notifications
    SET
        is_read = TRUE,
        read_at = COALESCE(read_at, NOW())
    WHERE id = target_notification
      AND recipient_id = auth.uid();

    GET DIAGNOSTICS affected = ROW_COUNT;

    RETURN affected = 1;
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_all_notifications_read()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    affected INTEGER;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    UPDATE public.notifications
    SET
        is_read = TRUE,
        read_at = COALESCE(read_at, NOW())
    WHERE recipient_id = auth.uid()
      AND is_read = FALSE;

    GET DIAGNOSTICS affected = ROW_COUNT;

    RETURN affected;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_notification_read(UUID)
FROM PUBLIC;

REVOKE ALL ON FUNCTION public.mark_all_notifications_read()
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.mark_notification_read(UUID)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.mark_all_notifications_read()
TO authenticated;

-- =========================================================
-- Row Level Security
-- =========================================================

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notifications_read_own"
ON public.notifications
FOR SELECT TO authenticated
USING (recipient_id = (SELECT auth.uid()));

CREATE POLICY "notifications_delete_own"
ON public.notifications
FOR DELETE TO authenticated
USING (recipient_id = (SELECT auth.uid()));

CREATE POLICY "notification_preferences_read_own"
ON public.notification_preferences
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "notification_preferences_insert_own"
ON public.notification_preferences
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "notification_preferences_update_own"
ON public.notification_preferences
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE TRIGGER notification_preferences_updated_at
BEFORE UPDATE ON public.notification_preferences
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- =========================================================
-- Supabase Realtime
-- =========================================================

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_publication
        WHERE pubname = 'supabase_realtime'
    ) AND NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'notifications'
    ) THEN
        ALTER PUBLICATION supabase_realtime
        ADD TABLE public.notifications;
    END IF;
END;
$$;

COMMENT ON TABLE public.notifications IS
'Personal notifications for VICE CITY users.';

COMMENT ON TABLE public.notification_preferences IS
'Individual notification delivery and category preferences.';
