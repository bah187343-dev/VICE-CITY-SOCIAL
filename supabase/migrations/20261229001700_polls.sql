-- =========================================================
-- VICE CITY SOCIAL
-- Migration 017 : Advanced polls
-- =========================================================

CREATE TABLE IF NOT EXISTS public.polls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    creator_id UUID NOT NULL REFERENCES public.profiles(id),

    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,

    question TEXT NOT NULL
        CHECK (char_length(trim(question)) BETWEEN 1 AND 500),

    description TEXT,

    poll_type TEXT NOT NULL DEFAULT 'single_choice'
        CHECK (poll_type IN (
            'single_choice',
            'multiple_choice',
            'yes_no',
            'rating'
        )),

    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,

    results_visibility TEXT NOT NULL DEFAULT 'after_vote'
        CHECK (results_visibility IN (
            'after_vote',
            'after_close',
            'creator_only'
        )),

    max_choices INTEGER NOT NULL DEFAULT 1
        CHECK (max_choices BETWEEN 1 AND 50),

    allow_vote_change BOOLEAN NOT NULL DEFAULT FALSE,

    starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ends_at TIMESTAMPTZ,

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN (
            'draft',
            'active',
            'closed',
            'cancelled'
        )),

    total_votes BIGINT NOT NULL DEFAULT 0
        CHECK (total_votes >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (ends_at IS NULL OR ends_at > starts_at),

    CHECK (
        (poll_type = 'single_choice' AND max_choices = 1)
        OR poll_type <> 'single_choice'
    ),

    CHECK (
        (poll_type = 'yes_no' AND max_choices = 1)
        OR poll_type <> 'yes_no'
    ),

    CHECK (
        post_id IS NOT NULL
        OR community_id IS NOT NULL
        OR event_id IS NOT NULL
    )
);

CREATE INDEX IF NOT EXISTS polls_creator_idx
ON public.polls(creator_id, created_at DESC);

CREATE INDEX IF NOT EXISTS polls_post_idx
ON public.polls(post_id);

CREATE INDEX IF NOT EXISTS polls_community_idx
ON public.polls(community_id);

CREATE INDEX IF NOT EXISTS polls_event_idx
ON public.polls(event_id);

CREATE TABLE IF NOT EXISTS public.poll_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    poll_id UUID NOT NULL
        REFERENCES public.polls(id) ON DELETE CASCADE,

    option_text TEXT NOT NULL
        CHECK (char_length(trim(option_text)) BETWEEN 1 AND 300),

    image_url TEXT,

    sort_order INTEGER NOT NULL DEFAULT 0,

    vote_count BIGINT NOT NULL DEFAULT 0
        CHECK (vote_count >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS poll_options_poll_idx
ON public.poll_options(poll_id, sort_order);

CREATE TABLE IF NOT EXISTS public.poll_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    poll_id UUID NOT NULL
        REFERENCES public.polls(id) ON DELETE CASCADE,

    option_id UUID NOT NULL
        REFERENCES public.poll_options(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (poll_id, option_id, user_id)
);

CREATE INDEX IF NOT EXISTS poll_votes_poll_idx
ON public.poll_votes(poll_id);

CREATE INDEX IF NOT EXISTS poll_votes_user_idx
ON public.poll_votes(user_id, poll_id);

CREATE TABLE IF NOT EXISTS public.poll_user_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    poll_id UUID NOT NULL
        REFERENCES public.polls(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (poll_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.poll_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    poll_id UUID NOT NULL
        REFERENCES public.polls(id) ON DELETE CASCADE,

    reporter_id UUID NOT NULL
        REFERENCES public.profiles(id),

    reason TEXT NOT NULL,
    details TEXT,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'reviewed',
            'dismissed',
            'action_taken'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (poll_id, reporter_id)
);

-- =========================================================
-- RLS
-- =========================================================

ALTER TABLE public.polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_user_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "polls_read_accessible"
ON public.polls
FOR SELECT TO authenticated
USING (
    creator_id = (SELECT auth.uid())
    OR (
        status IN ('active', 'closed')
        AND (
            post_id IS NOT NULL
            OR community_id IS NULL
            OR public.is_community_member(
                community_id,
                (SELECT auth.uid())
            )
        )
    )
);

CREATE POLICY "poll_options_read_accessible"
ON public.poll_options
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.polls p
        WHERE p.id = poll_id
          AND (
              p.creator_id = (SELECT auth.uid())
              OR p.status IN ('active', 'closed')
          )
    )
);

CREATE POLICY "poll_votes_read_own_or_creator"
ON public.poll_votes
FOR SELECT TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (
        SELECT 1
        FROM public.polls p
        WHERE p.id = poll_id
          AND p.creator_id = (SELECT auth.uid())
          AND p.is_anonymous = FALSE
    )
);

CREATE POLICY "poll_submissions_read_own"
ON public.poll_user_submissions
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "poll_reports_submit_own"
ON public.poll_reports
FOR INSERT TO authenticated
WITH CHECK (reporter_id = (SELECT auth.uid()));

CREATE POLICY "poll_reports_read_own"
ON public.poll_reports
FOR SELECT TO authenticated
USING (reporter_id = (SELECT auth.uid()));

-- Poll creation and voting mutations will be handled through
-- trusted backend functions to enforce choice limits, timing,
-- membership rules and vote-change permissions.

CREATE TRIGGER polls_updated_at
BEFORE UPDATE ON public.polls
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.polls IS
'Advanced VICE CITY polls attached to posts, communities or events.';

COMMENT ON TABLE public.poll_votes IS
'Individual poll selections. Voting must use validated server operations.';

COMMENT ON TABLE public.poll_user_submissions IS
'Tracks whether a user has submitted a response to a poll.';
