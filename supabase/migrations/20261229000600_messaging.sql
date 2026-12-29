-- =========================================================
-- VICE CITY SOCIAL
-- Migration 006 : Messaging
-- =========================================================

CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    conversation_type TEXT NOT NULL DEFAULT 'direct'
        CHECK (conversation_type IN ('direct', 'group')),

    title TEXT,
    avatar_url TEXT,

    created_by UUID NOT NULL REFERENCES public.profiles(id),

    last_message_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT group_title_required CHECK (
        conversation_type <> 'group'
        OR title IS NOT NULL
    )
);

CREATE TABLE IF NOT EXISTS public.conversation_members (
    conversation_id UUID NOT NULL
        REFERENCES public.conversations(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    member_role TEXT NOT NULL DEFAULT 'member'
        CHECK (member_role IN ('owner', 'admin', 'member')),

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_read_at TIMESTAMPTZ,

    PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX IF NOT EXISTS conversation_members_user_idx
ON public.conversation_members(user_id);

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    conversation_id UUID NOT NULL
        REFERENCES public.conversations(id) ON DELETE CASCADE,

    sender_id UUID NOT NULL
        REFERENCES public.profiles(id),

    message_type TEXT NOT NULL DEFAULT 'text'
        CHECK (message_type IN (
            'text',
            'image',
            'video',
            'file',
            'voice',
            'system'
        )),

    content TEXT,
    reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,

    edited_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT messages_content_length
        CHECK (content IS NULL OR char_length(content) <= 10000)
);

CREATE INDEX IF NOT EXISTS messages_conversation_idx
ON public.messages(conversation_id, created_at DESC);

CREATE INDEX IF NOT EXISTS messages_sender_idx
ON public.messages(sender_id);

CREATE TABLE IF NOT EXISTS public.message_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    message_id UUID NOT NULL
        REFERENCES public.messages(id) ON DELETE CASCADE,

    file_url TEXT NOT NULL,

    file_name TEXT,
    mime_type TEXT,
    file_size_bytes BIGINT,

    duration_seconds NUMERIC(10,2),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT attachment_size_positive
        CHECK (file_size_bytes IS NULL OR file_size_bytes > 0),

    CONSTRAINT attachment_duration_positive
        CHECK (duration_seconds IS NULL OR duration_seconds > 0)
);

CREATE TABLE IF NOT EXISTS public.message_reactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    message_id UUID NOT NULL
        REFERENCES public.messages(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    emoji TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT message_reaction_unique
        UNIQUE (message_id, user_id, emoji)
);

CREATE TABLE IF NOT EXISTS public.message_reads (
    message_id UUID NOT NULL
        REFERENCES public.messages(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (message_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.conversation_user_settings (
    conversation_id UUID NOT NULL
        REFERENCES public.conversations(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    is_muted BOOLEAN NOT NULL DEFAULT FALSE,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (conversation_id, user_id)
);

-- =========================================================
-- Helper: verify conversation membership.
-- =========================================================

CREATE OR REPLACE FUNCTION public.is_conversation_member(
    target_conversation UUID,
    target_user UUID DEFAULT auth.uid()
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.conversation_members cm
        WHERE cm.conversation_id = target_conversation
          AND cm.user_id = target_user
    );
$$;

REVOKE ALL ON FUNCTION public.is_conversation_member(UUID, UUID)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_conversation_member(UUID, UUID)
TO authenticated;

-- =========================================================
-- RLS
-- =========================================================

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_user_settings ENABLE ROW LEVEL SECURITY;

-- Conversations.
CREATE POLICY "conversation_read_members"
ON public.conversations
FOR SELECT TO authenticated
USING (
    public.is_conversation_member(id)
);

CREATE POLICY "conversation_create_authenticated"
ON public.conversations
FOR INSERT TO authenticated
WITH CHECK (created_by = (SELECT auth.uid()));

CREATE POLICY "conversation_update_admin"
ON public.conversations
FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.conversation_members cm
        WHERE cm.conversation_id = id
          AND cm.user_id = (SELECT auth.uid())
          AND cm.member_role IN ('owner', 'admin')
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.conversation_members cm
        WHERE cm.conversation_id = id
          AND cm.user_id = (SELECT auth.uid())
          AND cm.member_role IN ('owner', 'admin')
    )
);

-- Members.
CREATE POLICY "conversation_members_read"
ON public.conversation_members
FOR SELECT TO authenticated
USING (
    public.is_conversation_member(conversation_id)
);

CREATE POLICY "conversation_members_join_self"
ON public.conversation_members
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
        member_role = 'member'
        OR (
            member_role = 'owner'
            AND EXISTS (
                SELECT 1 FROM public.conversations c
                WHERE c.id = conversation_id
                  AND c.created_by = (SELECT auth.uid())
            )
        )
    )
);

CREATE POLICY "conversation_members_leave_self"
ON public.conversation_members
FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Messages.
CREATE POLICY "messages_read_members"
ON public.messages
FOR SELECT TO authenticated
USING (
    public.is_conversation_member(conversation_id)
);

CREATE POLICY "messages_send_members"
ON public.messages
FOR INSERT TO authenticated
WITH CHECK (
    sender_id = (SELECT auth.uid())
    AND public.is_conversation_member(conversation_id)
);

CREATE POLICY "messages_update_own"
ON public.messages
FOR UPDATE TO authenticated
USING (sender_id = (SELECT auth.uid()))
WITH CHECK (sender_id = (SELECT auth.uid()));

CREATE POLICY "messages_delete_own"
ON public.messages
FOR DELETE TO authenticated
USING (sender_id = (SELECT auth.uid()));

-- Attachments.
CREATE POLICY "attachments_read_members"
ON public.message_attachments
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.messages m
        WHERE m.id = message_id
          AND public.is_conversation_member(m.conversation_id)
    )
);

CREATE POLICY "attachments_insert_own"
ON public.message_attachments
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.messages m
        WHERE m.id = message_id
          AND m.sender_id = (SELECT auth.uid())
    )
);

-- Reactions.
CREATE POLICY "message_reactions_read_members"
ON public.message_reactions
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.messages m
        WHERE m.id = message_id
          AND public.is_conversation_member(m.conversation_id)
    )
);

CREATE POLICY "message_reactions_insert_own"
ON public.message_reactions
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1 FROM public.messages m
        WHERE m.id = message_id
          AND public.is_conversation_member(m.conversation_id)
    )
);

CREATE POLICY "message_reactions_delete_own"
ON public.message_reactions
FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Read receipts.
CREATE POLICY "message_reads_read_members"
ON public.message_reads
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.messages m
        WHERE m.id = message_id
          AND public.is_conversation_member(m.conversation_id)
    )
);

CREATE POLICY "message_reads_insert_own"
ON public.message_reads
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1 FROM public.messages m
        WHERE m.id = message_id
          AND public.is_conversation_member(m.conversation_id)
          AND m.sender_id <> (SELECT auth.uid())
    )
);

-- Per-user conversation settings.
CREATE POLICY "conversation_settings_read_own"
ON public.conversation_user_settings
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "conversation_settings_insert_own"
ON public.conversation_user_settings
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND public.is_conversation_member(conversation_id)
);

CREATE POLICY "conversation_settings_update_own"
ON public.conversation_user_settings
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND public.is_conversation_member(conversation_id)
);

-- Update timestamps.
CREATE TRIGGER conversations_updated_at
BEFORE UPDATE ON public.conversations
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER conversation_settings_updated_at
BEFORE UPDATE ON public.conversation_user_settings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.conversations IS
'Private and group conversations.';

COMMENT ON TABLE public.messages IS
'Messages exchanged inside conversations.';

COMMENT ON TABLE public.message_attachments IS
'Images, videos, documents and voice-note attachments.';

COMMENT ON TABLE public.message_reads IS
'Read receipts for individual messages.';
