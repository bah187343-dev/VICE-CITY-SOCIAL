-- =========================================================
-- VICE CITY SOCIAL
-- Migration 004 : Posts and Interactions
-- =========================================================

CREATE TABLE IF NOT EXISTS public.posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL DEFAULT '',
    visibility TEXT NOT NULL DEFAULT 'public'
        CHECK (visibility IN ('public', 'followers', 'private')),
    comments_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    likes_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT posts_content_length
        CHECK (char_length(content) <= 5000)
);

CREATE INDEX IF NOT EXISTS posts_author_created_idx
ON public.posts (author_id, created_at DESC)
WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS posts_feed_idx
ON public.posts (created_at DESC)
WHERE visibility = 'public' AND deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS public.post_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    media_url TEXT NOT NULL,
    media_type TEXT NOT NULL
        CHECK (media_type IN ('image', 'video')),
    position INTEGER NOT NULL DEFAULT 0,
    width INTEGER,
    height INTEGER,
    duration_seconds NUMERIC(8,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT post_media_position_nonnegative CHECK (position >= 0),
    CONSTRAINT post_media_dimensions_positive CHECK (
        (width IS NULL OR width > 0)
        AND (height IS NULL OR height > 0)
    )
);

CREATE INDEX IF NOT EXISTS post_media_post_idx
ON public.post_media (post_id, position);

CREATE TABLE IF NOT EXISTS public.post_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT post_likes_unique UNIQUE (post_id, user_id)
);

CREATE INDEX IF NOT EXISTS post_likes_user_idx
ON public.post_likes (user_id);

CREATE TABLE IF NOT EXISTS public.comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT comments_content_length
        CHECK (char_length(content) BETWEEN 1 AND 2000)
);

CREATE INDEX IF NOT EXISTS comments_post_created_idx
ON public.comments (post_id, created_at)
WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS comments_parent_idx
ON public.comments (parent_comment_id);

-- Updated timestamps.
CREATE TRIGGER posts_updated_at
BEFORE UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER comments_updated_at
BEFORE UPDATE ON public.comments
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable RLS.
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Posts visibility.
CREATE POLICY "posts_select_visible"
ON public.posts FOR SELECT TO authenticated
USING (
    deleted_at IS NULL
    AND (
        author_id = (SELECT auth.uid())
        OR (
            visibility = 'public'
            AND NOT EXISTS (
                SELECT 1 FROM public.user_blocks b
                WHERE
                    (b.blocker_id = author_id AND b.blocked_id = (SELECT auth.uid()))
                    OR
                    (b.blocker_id = (SELECT auth.uid()) AND b.blocked_id = author_id)
            )
        )
        OR (
            visibility = 'followers'
            AND EXISTS (
                SELECT 1 FROM public.follows f
                WHERE f.follower_id = (SELECT auth.uid())
                AND f.following_id = author_id
            )
            AND NOT EXISTS (
                SELECT 1 FROM public.user_blocks b
                WHERE
                    (b.blocker_id = author_id AND b.blocked_id = (SELECT auth.uid()))
                    OR
                    (b.blocker_id = (SELECT auth.uid()) AND b.blocked_id = author_id)
            )
        )
    )
);

CREATE POLICY "posts_insert_own"
ON public.posts FOR INSERT TO authenticated
WITH CHECK (author_id = (SELECT auth.uid()));

CREATE POLICY "posts_update_own"
ON public.posts FOR UPDATE TO authenticated
USING (author_id = (SELECT auth.uid()))
WITH CHECK (author_id = (SELECT auth.uid()));

CREATE POLICY "posts_delete_own"
ON public.posts FOR DELETE TO authenticated
USING (author_id = (SELECT auth.uid()));

-- Media: access follows post visibility.
CREATE POLICY "post_media_select_visible"
ON public.post_media FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.posts p
        WHERE p.id = post_id
        AND p.deleted_at IS NULL
        AND (
            p.author_id = (SELECT auth.uid())
            OR p.visibility = 'public'
            OR (
                p.visibility = 'followers'
                AND EXISTS (
                    SELECT 1 FROM public.follows f
                    WHERE f.follower_id = (SELECT auth.uid())
                    AND f.following_id = p.author_id
                )
            )
        )
    )
);

CREATE POLICY "post_media_insert_own"
ON public.post_media FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.posts p
        WHERE p.id = post_id
        AND p.author_id = (SELECT auth.uid())
    )
);

CREATE POLICY "post_media_delete_own"
ON public.post_media FOR DELETE TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.posts p
        WHERE p.id = post_id
        AND p.author_id = (SELECT auth.uid())
    )
);

-- Likes.
CREATE POLICY "post_likes_select"
ON public.post_likes FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.posts p
        WHERE p.id = post_id
        AND p.deleted_at IS NULL
        AND p.likes_enabled = TRUE
    )
);

CREATE POLICY "post_likes_insert_own"
ON public.post_likes FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1 FROM public.posts p
        WHERE p.id = post_id
        AND p.deleted_at IS NULL
        AND p.likes_enabled = TRUE
        AND p.author_id <> (SELECT auth.uid())
    )
);

CREATE POLICY "post_likes_delete_own"
ON public.post_likes FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Comments.
CREATE POLICY "comments_select_visible"
ON public.comments FOR SELECT TO authenticated
USING (
    deleted_at IS NULL
    AND EXISTS (
        SELECT 1 FROM public.posts p
        WHERE p.id = post_id
        AND p.deleted_at IS NULL
        AND p.comments_enabled = TRUE
        AND (
            p.author_id = (SELECT auth.uid())
            OR p.visibility = 'public'
            OR (
                p.visibility = 'followers'
                AND EXISTS (
                    SELECT 1 FROM public.follows f
                    WHERE f.follower_id = (SELECT auth.uid())
                    AND f.following_id = p.author_id
                )
            )
        )
    )
);

CREATE POLICY "comments_insert_own"
ON public.comments FOR INSERT TO authenticated
WITH CHECK (
    author_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1 FROM public.posts p
        WHERE p.id = post_id
        AND p.deleted_at IS NULL
        AND p.comments_enabled = TRUE
    )
);

CREATE POLICY "comments_update_own"
ON public.comments FOR UPDATE TO authenticated
USING (author_id = (SELECT auth.uid()))
WITH CHECK (author_id = (SELECT auth.uid()));

CREATE POLICY "comments_delete_own"
ON public.comments FOR DELETE TO authenticated
USING (author_id = (SELECT auth.uid()));

COMMENT ON TABLE public.posts IS
'User-created text, photo and video publications.';

COMMENT ON TABLE public.post_media IS
'Media attachments belonging to social posts.';

COMMENT ON TABLE public.post_likes IS
'Unique user likes on publications.';

COMMENT ON TABLE public.comments IS
'Comments and nested replies on publications.';
