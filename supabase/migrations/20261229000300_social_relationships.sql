-- =========================================================
-- VICE CITY SOCIAL
-- Migration 003 : Social Relationships
-- =========================================================

CREATE TABLE IF NOT EXISTS public.follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT follows_no_self_follow
        CHECK (follower_id <> following_id),

    CONSTRAINT follows_unique
        UNIQUE (follower_id, following_id)
);

CREATE INDEX IF NOT EXISTS follows_follower_idx
ON public.follows (follower_id);

CREATE INDEX IF NOT EXISTS follows_following_idx
ON public.follows (following_id);

CREATE TABLE IF NOT EXISTS public.follow_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT follow_requests_no_self
        CHECK (requester_id <> target_id),

    CONSTRAINT follow_requests_unique
        UNIQUE (requester_id, target_id)
);

CREATE TABLE IF NOT EXISTS public.user_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT user_blocks_no_self
        CHECK (blocker_id <> blocked_id),

    CONSTRAINT user_blocks_unique
        UNIQUE (blocker_id, blocked_id)
);

CREATE INDEX IF NOT EXISTS follow_requests_target_idx
ON public.follow_requests (target_id, status);

CREATE INDEX IF NOT EXISTS user_blocks_blocked_idx
ON public.user_blocks (blocked_id);

-- Enable RLS.
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;

-- Follows can be read by authenticated users.
CREATE POLICY "follows_read_authenticated"
ON public.follows FOR SELECT TO authenticated
USING (true);

CREATE POLICY "follows_insert_self"
ON public.follows FOR INSERT TO authenticated
WITH CHECK (follower_id = (SELECT auth.uid()));

CREATE POLICY "follows_delete_self"
ON public.follows FOR DELETE TO authenticated
USING (follower_id = (SELECT auth.uid()));

-- Follow requests: requester and target can read.
CREATE POLICY "follow_requests_read_participants"
ON public.follow_requests FOR SELECT TO authenticated
USING (
    requester_id = (SELECT auth.uid())
    OR target_id = (SELECT auth.uid())
);

CREATE POLICY "follow_requests_create_self"
ON public.follow_requests FOR INSERT TO authenticated
WITH CHECK (
    requester_id = (SELECT auth.uid())
    AND status = 'pending'
);

CREATE POLICY "follow_requests_update_participants"
ON public.follow_requests FOR UPDATE TO authenticated
USING (
    requester_id = (SELECT auth.uid())
    OR target_id = (SELECT auth.uid())
)
WITH CHECK (
    requester_id = (SELECT auth.uid())
    OR target_id = (SELECT auth.uid())
);

-- Blocks are private to the blocker.
CREATE POLICY "blocks_read_own"
ON public.user_blocks FOR SELECT TO authenticated
USING (blocker_id = (SELECT auth.uid()));

CREATE POLICY "blocks_create_own"
ON public.user_blocks FOR INSERT TO authenticated
WITH CHECK (blocker_id = (SELECT auth.uid()));

CREATE POLICY "blocks_delete_own"
ON public.user_blocks FOR DELETE TO authenticated
USING (blocker_id = (SELECT auth.uid()));

-- Updated timestamp for follow requests.
CREATE TRIGGER follow_requests_updated_at
BEFORE UPDATE ON public.follow_requests
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.follows IS
'User following relationships.';

COMMENT ON TABLE public.follow_requests IS
'Requests to follow private profiles.';

COMMENT ON TABLE public.user_blocks IS
'Private user blocking relationships.';
