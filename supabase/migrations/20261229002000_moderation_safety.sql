-- =========================================================
-- VICE CITY SOCIAL
-- Migration 020 : Moderation and user safety
-- =========================================================

-- =========================================================
-- 1. User reports
-- =========================================================

CREATE TABLE IF NOT EXISTS public.user_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    reporter_id UUID NOT NULL
        REFERENCES public.profiles(id),

    target_type TEXT NOT NULL
        CHECK (target_type IN (
            'user',
            'post',
            'comment',
            'story',
            'message',
            'community',
            'event',
            'listing',
            'emoji_pack'
        )),

    target_id UUID NOT NULL,

    reason TEXT NOT NULL
        CHECK (reason IN (
            'harassment',
            'hate_speech',
            'violence',
            'sexual_content',
            'spam',
            'scam',
            'impersonation',
            'minor_safety',
            'privacy_violation',
            'illegal_content',
            'copyright',
            'self_harm',
            'other'
        )),

    description TEXT,

    evidence_urls JSONB NOT NULL DEFAULT '[]'::JSONB,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'under_review',
            'resolved',
            'dismissed'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (jsonb_typeof(evidence_urls) = 'array')
);

CREATE INDEX IF NOT EXISTS user_reports_status_idx
ON public.user_reports(status, created_at DESC);

CREATE INDEX IF NOT EXISTS user_reports_target_idx
ON public.user_reports(target_type, target_id);

CREATE INDEX IF NOT EXISTS user_reports_reporter_idx
ON public.user_reports(reporter_id, created_at DESC);

-- =========================================================
-- 2. Moderation cases
-- =========================================================

CREATE TABLE IF NOT EXISTS public.moderation_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    report_id UUID REFERENCES public.user_reports(id),

    target_type TEXT NOT NULL,
    target_id UUID NOT NULL,

    assigned_moderator UUID REFERENCES public.profiles(id),

    priority TEXT NOT NULL DEFAULT 'normal'
        CHECK (priority IN (
            'low',
            'normal',
            'high',
            'urgent'
        )),

    status TEXT NOT NULL DEFAULT 'open'
        CHECK (status IN (
            'open',
            'assigned',
            'investigating',
            'resolved',
            'dismissed'
        )),

    internal_notes TEXT,

    opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS moderation_cases_status_idx
ON public.moderation_cases(status, priority, created_at);

CREATE INDEX IF NOT EXISTS moderation_cases_assigned_idx
ON public.moderation_cases(assigned_moderator, status);

-- =========================================================
-- 3. Moderation actions
-- =========================================================

CREATE TABLE IF NOT EXISTS public.moderation_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    case_id UUID REFERENCES public.moderation_cases(id),

    moderator_id UUID NOT NULL
        REFERENCES public.profiles(id),

    target_user_id UUID NOT NULL
        REFERENCES public.profiles(id),

    action_type TEXT NOT NULL
        CHECK (action_type IN (
            'content_removed',
            'content_restricted',
            'warning',
            'temporary_suspension',
            'permanent_ban',
            'account_restored',
            'restriction_removed',
            'no_action'
        )),

    reason TEXT NOT NULL,

    duration_hours INTEGER,

    starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,

    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        expires_at IS NULL
        OR expires_at > starts_at
    ),

    CHECK (
        duration_hours IS NULL
        OR duration_hours > 0
    ),

    CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS moderation_actions_target_idx
ON public.moderation_actions(target_user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS moderation_actions_moderator_idx
ON public.moderation_actions(moderator_id, created_at DESC);

-- =========================================================
-- 4. User restrictions
-- =========================================================

CREATE TABLE IF NOT EXISTS public.user_restrictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    restriction_type TEXT NOT NULL
        CHECK (restriction_type IN (
            'posting',
            'commenting',
            'messaging',
            'live_streaming',
            'event_creation',
            'marketplace_selling',
            'community_creation',
            'full_account_suspension'
        )),

    reason TEXT NOT NULL,

    imposed_by UUID REFERENCES public.profiles(id),

    starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,

    lifted_at TIMESTAMPTZ,
    lifted_by UUID REFERENCES public.profiles(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        expires_at IS NULL
        OR expires_at > starts_at
    )
);

CREATE INDEX IF NOT EXISTS user_restrictions_user_idx
ON public.user_restrictions(user_id, starts_at DESC);

-- =========================================================
-- 5. Appeals
-- =========================================================

CREATE TABLE IF NOT EXISTS public.moderation_appeals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    action_id UUID NOT NULL
        REFERENCES public.moderation_actions(id),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id),

    explanation TEXT NOT NULL
        CHECK (char_length(trim(explanation)) BETWEEN 10 AND 5000),

    evidence_urls JSONB NOT NULL DEFAULT '[]'::JSONB,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'under_review',
            'accepted',
            'rejected'
        )),

    reviewer_id UUID REFERENCES public.profiles(id),
    reviewer_notes TEXT,

    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,

    CHECK (jsonb_typeof(evidence_urls) = 'array')
);

CREATE INDEX IF NOT EXISTS moderation_appeals_status_idx
ON public.moderation_appeals(status, submitted_at DESC);

CREATE INDEX IF NOT EXISTS moderation_appeals_user_idx
ON public.moderation_appeals(user_id, submitted_at DESC);

-- =========================================================
-- 6. Automated moderation flags
-- =========================================================

CREATE TABLE IF NOT EXISTS public.automated_moderation_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    target_type TEXT NOT NULL,
    target_id UUID NOT NULL,

    target_user_id UUID REFERENCES public.profiles(id),

    detection_source TEXT NOT NULL
        CHECK (detection_source IN (
            'text_analysis',
            'image_analysis',
            'video_analysis',
            'spam_detection',
            'user_behavior',
            'external_provider'
        )),

    category TEXT NOT NULL,

    confidence NUMERIC(5,4)
        CHECK (
            confidence IS NULL
            OR confidence BETWEEN 0 AND 1
        ),

    severity TEXT NOT NULL DEFAULT 'medium'
        CHECK (severity IN (
            'low',
            'medium',
            'high',
            'critical'
        )),

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'reviewed',
            'confirmed',
            'false_positive'
        )),

    detection_metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    reviewed_by UUID REFERENCES public.profiles(id),
    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (jsonb_typeof(detection_metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS automated_flags_status_idx
ON public.automated_moderation_flags(status, severity, created_at DESC);

CREATE INDEX IF NOT EXISTS automated_flags_target_idx
ON public.automated_moderation_flags(target_type, target_id);

-- =========================================================
-- 7. Moderation audit log
-- =========================================================

CREATE TABLE IF NOT EXISTS public.moderation_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    actor_id UUID REFERENCES public.profiles(id),

    action TEXT NOT NULL,

    entity_type TEXT NOT NULL,
    entity_id UUID,

    previous_values JSONB,
    new_values JSONB,

    ip_address INET,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS moderation_audit_actor_idx
ON public.moderation_audit_logs(actor_id, created_at DESC);

CREATE INDEX IF NOT EXISTS moderation_audit_entity_idx
ON public.moderation_audit_logs(entity_type, entity_id);

-- =========================================================
-- 8. Row Level Security
-- =========================================================

ALTER TABLE public.user_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_restrictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_appeals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automated_moderation_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_audit_logs ENABLE ROW LEVEL SECURITY;

-- Users can submit reports about content or accounts.
CREATE POLICY "reports_insert_own"
ON public.user_reports
FOR INSERT TO authenticated
WITH CHECK (
    reporter_id = (SELECT auth.uid())
    AND status = 'pending'
);

CREATE POLICY "reports_read_own"
ON public.user_reports
FOR SELECT TO authenticated
USING (reporter_id = (SELECT auth.uid()));

-- Users can see their own moderation actions.
CREATE POLICY "moderation_actions_read_target"
ON public.moderation_actions
FOR SELECT TO authenticated
USING (target_user_id = (SELECT auth.uid()));

-- Users can see restrictions imposed on their accounts.
CREATE POLICY "user_restrictions_read_own"
ON public.user_restrictions
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Users can submit and view their own appeals.
CREATE POLICY "moderation_appeals_insert_own"
ON public.moderation_appeals
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND status = 'pending'
    AND reviewer_id IS NULL
);

CREATE POLICY "moderation_appeals_read_own"
ON public.moderation_appeals
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Moderation cases, internal flags and audit logs are not
-- directly exposed to regular clients.
-- Trusted moderation backend operations will manage them.

-- =========================================================
-- 9. Updated-at triggers
-- =========================================================

CREATE TRIGGER user_reports_updated_at
BEFORE UPDATE ON public.user_reports
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER moderation_cases_updated_at
BEFORE UPDATE ON public.moderation_cases
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- =========================================================
-- 10. Documentation
-- =========================================================

COMMENT ON TABLE public.user_reports IS
'User-submitted reports about potentially harmful content or accounts.';

COMMENT ON TABLE public.moderation_cases IS
'Internal moderation investigation queue.';

COMMENT ON TABLE public.moderation_actions IS
'Record of moderation decisions and sanctions.';

COMMENT ON TABLE public.user_restrictions IS
'Restrictions applied to user accounts and platform features.';

COMMENT ON TABLE public.moderation_appeals IS
'User appeals against moderation decisions.';

COMMENT ON TABLE public.automated_moderation_flags IS
'Automated content safety detection results awaiting review.';

COMMENT ON TABLE public.moderation_audit_logs IS
'Internal audit trail for moderation operations.';
