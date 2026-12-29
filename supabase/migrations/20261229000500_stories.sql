-- =========================================================
-- VICE CITY SOCIAL
-- Migration 005 : Stories
-- =========================================================

CREATE TABLE IF NOT EXISTS public.stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,

    media_url TEXT NOT NULL,
    media_type TEXT NOT NULL
        CHECK (media_type IN ('image', 'video')),

    caption TEXT CHECK (caption IS NULL OR char_length(caption) <= 500),

    visibility TEXT NOT NULL DEFAULT 'followers'
        CHECK (visibility IN ('public', 'followers', 'close_friends')),

    allow_replies BOOLEAN NOT NULL DEFAULT TRUE,
    save_to_archive BOOLEAN NOT NULL DEFAULT TRUE,

    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
    deleted_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT stories_expiration_valid
        CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS stories_author_created_idx
ON public.stories (author_id, created_at DESC);

CREATE INDEX IF NOT EXISTS stories_active_idx
ON public.stories (expires_at)
WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS public.story_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    viewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT story_views_unique UNIQUE (story_id, viewer_id)
);

CREATE TABLE IF NOT EXISTS public.story_reactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    emoji TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT story_reactions_unique UNIQUE (story_id, user_id),
    CONSTRAINT story_emoji_length CHECK (char_length(emoji) BETWEEN 1 AND 16)
);

CREATE TABLE IF NOT EXISTS public.story_replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT story_reply_length
        CHECK (char_length(content) BETWEEN 1 AND 2000)
);

CREATE TABLE IF NOT EXISTS public.story_hidden_users (
    story_author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    hidden_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (story_author_id, hidden_user_id),
    CONSTRAINT story_hidden_no_self CHECK (story_author_id <> hidden_user_id)
);

CREATE TABLE IF NOT EXISTS public.close_friends (
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    friend_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id, friend_id),
    CONSTRAINT close_friends_no_self CHECK (user_id <> friend_id)
);

ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_hidden_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.close_friends ENABLE ROW LEVEL SECURITY;

-- Stories visible according to author settings.
CREATE POLICY "stories_select_visible"
ON public.stories FOR SELECT TO authenticated
USING (
    deleted_at IS NULL
    AND expires_at > NOW()
    AND NOT EXISTS (
        SELECT 1 FROM public.story_hidden_users h
        WHERE h.story_author_id = author_id
        AND h.hidden_user_id = (SELECT auth.uid())
    )
    AND NOT EXISTS (
        SELECT 1 FROM public.user_blocks b
        WHERE
            (b.blocker_id = author_id AND b.blocked_id = (SELECT auth.uid()))
            OR
            (b.blocker_id = (SELECT auth.uid()) AND b.blocked_id = author_id)
    )
    AND (
        author_id = (SELECT auth.uid())
        OR (
            visibility = 'public'
            AND EXISTS (
                SELECT 1 FROM public.profiles p
                WHERE p.id = author_id
                AND p.visibility = 'public'
            )
        )
        OR (
            visibility = 'followers'
            AND EXISTS (
                SELECT 1 FROM public.follows f
                WHERE f.follower_id = (SELECT auth.uid())
                AND f.following_id = author_id
            )
        )
        OR (
            visibility = 'close_friends'
            AND EXISTS (
                SELECT 1 FROM public.close_friends cf
                WHERE cf.user_id = author_id
                AND cf.friend_id = (SELECT auth.uid())
            )
        )
    )
);

CREATE POLICY "stories_insert_own"
ON public.stories FOR INSERT TO authenticated
WITH CHECK (author_id = (SELECT auth.uid()));

CREATE POLICY "stories_update_own"
ON public.stories FOR UPDATE TO authenticated
USING (author_id = (SELECT auth.uid()))
WITH CHECK (author_id = (SELECT auth.uid()));

CREATE POLICY "stories_delete_own"
ON public.stories FOR DELETE TO authenticated
USING (author_id = (SELECT auth.uid()));

-- Views: viewers create their own view; authors see viewers.
CREATE POLICY "story_views_select_participants"
ON public.story_views FOR SELECT TO authenticated
USING (
    viewer_id = (SELECT auth.uid())
    OR EXISTS (
        SELECT 1 FROM public.stories s
        WHERE s.id = story_id
        AND s.author_id = (SELECT auth.uid())
    )
);

CREATE POLICY "story_views_insert_own"
ON public.story_views FOR INSERT TO authenticated
WITH CHECK (
    viewer_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1 FROM public.stories s
        WHERE s.id = story_id
        AND s.deleted_at IS NULL
        AND s.expires_at > NOW()
        AND s.author_id <> (SELECT auth.uid())
    )
);

-- Reactions.
CREATE POLICY "story_reactions_select_participants"
ON public.story_reactions FOR SELECT TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (
        SELECT 1 FROM public.stories s
        WHERE s.id = story_id
        AND s.author_id = (SELECT auth.uid())
    )
);

CREATE POLICY "story_reactions_insert_own"
ON public.story_reactions FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1 FROM public.stories s
        WHERE s.id = story_id
        AND s.deleted_at IS NULL
        AND s.expires_at > NOW()
        AND s.author_id <> (SELECT auth.uid())
    )
);

CREATE POLICY "story_reactions_delete_own"
ON public.story_reactions FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Replies.
CREATE POLICY "story_replies_select_participants"
ON public.story_replies FOR SELECT TO authenticated
USING (
    sender_id = (SELECT auth.uid())
    OR EXISTS (
        SELECT 1 FROM public.stories s
        WHERE s.id = story_id
        AND s.author_id = (SELECT auth.uid())
    )
);

CREATE POLICY "story_replies_insert_own"
ON public.story_replies FOR INSERT TO authenticated
WITH CHECK (
    sender_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1 FROM public.stories s
        WHERE s.id = story_id
        AND s.deleted_at IS NULL
        AND s.expires_at > NOW()
        AND s.allow_replies = TRUE
        AND s.author_id <> (SELECT auth.uid())
    )
);

-- Hidden users and close friends are private to list owners.
CREATE POLICY "story_hidden_select_own"
ON public.story_hidden_users FOR SELECT TO authenticated
USING (story_author_id = (SELECT auth.uid()));

CREATE POLICY "story_hidden_insert_own"
ON public.story_hidden_users FOR INSERT TO authenticated
WITH CHECK (story_author_id = (SELECT auth.uid()));

CREATE POLICY "story_hidden_delete_own"
ON public.story_hidden_users FOR DELETE TO authenticated
USING (story_author_id = (SELECT auth.uid()));

CREATE POLICY "close_friends_select_own"
ON public.close_friends FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "close_friends_insert_own"
ON public.close_friends FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "close_friends_delete_own"
ON public.close_friends FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

COMMENT ON TABLE public.stories IS
'Temporary photo and video stories with 24-hour expiration.';

COMMENT ON TABLE public.story_views IS
'Story view history.';

COMMENT ON TABLE public.story_reactions IS
'Emoji reactions to stories.';

COMMENT ON TABLE public.close_friends IS
'Private close-friends lists for story visibility.';
