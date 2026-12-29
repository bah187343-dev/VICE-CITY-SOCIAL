-- =========================================================
-- VICE CITY SOCIAL
-- Migration 015 : Account verification
-- =========================================================

CREATE TABLE IF NOT EXISTS public.verification_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES public.profiles(id),

    requested_badge TEXT NOT NULL
        CHECK (requested_badge IN (
            'identity',
            'creator',
            'public_figure',
            'organization',
            'business'
        )),

    applicant_type TEXT NOT NULL DEFAULT 'individual'
        CHECK (applicant_type IN ('individual', 'organization')),

    full_name TEXT,
    organization_name TEXT,
    public_description TEXT,

    evidence_links JSONB NOT NULL DEFAULT '[]'::JSONB,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'under_review',
            'approved',
            'rejected',
            'withdrawn'
        )),

    reviewer_id UUID REFERENCES public.profiles(id),
    reviewer_notes TEXT,

    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (jsonb_typeof(evidence_links) = 'array')
);

CREATE INDEX IF NOT EXISTS verification_requests_user_idx
ON public.verification_requests(user_id, submitted_at DESC);

CREATE INDEX IF NOT EXISTS verification_requests_status_idx
ON public.verification_requests(status, submitted_at);

CREATE TABLE IF NOT EXISTS public.verification_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES public.profiles(id),

    badge_type TEXT NOT NULL
        CHECK (badge_type IN (
            'identity',
            'creator',
            'public_figure',
            'organization',
            'business'
        )),

    verification_request_id UUID
        REFERENCES public.verification_requests(id),

    granted_by UUID REFERENCES public.profiles(id),

    label TEXT NOT NULL,
    description TEXT,

    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,

    revoked_at TIMESTAMPTZ,
    revoked_by UUID REFERENCES public.profiles(id),
    revocation_reason TEXT,

    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    CHECK (
        expires_at IS NULL
        OR expires_at > granted_at
    ),

    CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE UNIQUE INDEX IF NOT EXISTS verification_badges_active_unique
ON public.verification_badges(user_id, badge_type)
WHERE revoked_at IS NULL;

CREATE INDEX IF NOT EXISTS verification_badges_user_idx
ON public.verification_badges(user_id);

CREATE TABLE IF NOT EXISTS public.verification_review_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    request_id UUID NOT NULL
        REFERENCES public.verification_requests(id),

    reviewer_id UUID REFERENCES public.profiles(id),

    action TEXT NOT NULL
        CHECK (action IN (
            'submitted',
            'assigned',
            'review_started',
            'approved',
            'rejected',
            'withdrawn',
            'badge_revoked'
        )),

    notes TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS verification_history_request_idx
ON public.verification_review_history(request_id, created_at);

-- =========================================================
-- RLS
-- =========================================================

ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_review_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "verification_requests_read_own"
ON public.verification_requests
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "verification_requests_submit_own"
ON public.verification_requests
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND status = 'pending'
    AND reviewer_id IS NULL
    AND reviewed_at IS NULL
);

CREATE POLICY "verification_badges_read"
ON public.verification_badges
FOR SELECT TO authenticated
USING (
    revoked_at IS NULL
    AND (expires_at IS NULL OR expires_at > NOW())
);

CREATE POLICY "verification_history_read_own"
ON public.verification_review_history
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.verification_requests r
        WHERE r.id = request_id
          AND r.user_id = (SELECT auth.uid())
    )
);

-- No direct user UPDATE or DELETE policies.
-- Trusted backend/moderation functions will handle reviews.

CREATE TRIGGER verification_requests_updated_at
BEFORE UPDATE ON public.verification_requests
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.verification_requests IS
'Applications for independent account verification.';

COMMENT ON TABLE public.verification_badges IS
'Official verification badges, independent of paid subscriptions.';

COMMENT ON TABLE public.verification_review_history IS
'Audit trail for verification review decisions.';
