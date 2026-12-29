-- =========================================================
-- VICE CITY SOCIAL
-- Migration 021 : Administration and analytics
-- =========================================================

-- =========================================================
-- 1. Administrative roles
-- =========================================================

CREATE TABLE IF NOT EXISTS public.admin_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES public.profiles(id),

    role TEXT NOT NULL CHECK (role IN (
        'admin',
        'moderator',
        'support',
        'finance',
        'analyst'
    )),

    granted_by UUID REFERENCES public.profiles(id),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS admin_roles_user_idx
ON public.admin_roles(user_id, is_active);

-- =========================================================
-- 2. Administrative audit logs
-- =========================================================

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    actor_id UUID REFERENCES public.profiles(id),

    action TEXT NOT NULL,

    entity_type TEXT NOT NULL,
    entity_id UUID,

    details JSONB NOT NULL DEFAULT '{}'::JSONB,

    ip_address INET,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (jsonb_typeof(details) = 'object')
);

CREATE INDEX IF NOT EXISTS admin_audit_actor_idx
ON public.admin_audit_logs(actor_id, created_at DESC);

CREATE INDEX IF NOT EXISTS admin_audit_entity_idx
ON public.admin_audit_logs(entity_type, entity_id);

-- =========================================================
-- 3. Global platform settings
-- =========================================================

CREATE TABLE IF NOT EXISTS public.platform_settings (
    setting_key TEXT PRIMARY KEY,

    setting_value JSONB NOT NULL,

    description TEXT,

    is_public BOOLEAN NOT NULL DEFAULT FALSE,

    updated_by UUID REFERENCES public.profiles(id),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (jsonb_typeof(setting_value) IS NOT NULL)
);

INSERT INTO public.platform_settings (
    setting_key,
    setting_value,
    description,
    is_public
)
VALUES
(
    'maintenance_mode',
    'false'::JSONB,
    'Enable or disable platform maintenance mode.',
    TRUE
),
(
    'registration_enabled',
    'true'::JSONB,
    'Allow new user registrations.',
    TRUE
),
(
    'minimum_age',
    '16'::JSONB,
    'Minimum age required to use VICE CITY.',
    TRUE
),
(
    'platform_currency',
    '"V-Coins"'::JSONB,
    'Name of the internal platform currency.',
    TRUE
),
(
    'withdrawals_enabled',
    'false'::JSONB,
    'Creator withdrawals are disabled at launch.',
    FALSE
)
ON CONFLICT (setting_key) DO NOTHING;

-- =========================================================
-- 4. Daily analytics snapshots
-- =========================================================

CREATE TABLE IF NOT EXISTS public.platform_daily_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    metric_date DATE NOT NULL UNIQUE,

    total_users BIGINT NOT NULL DEFAULT 0,
    new_users BIGINT NOT NULL DEFAULT 0,
    active_users BIGINT NOT NULL DEFAULT 0,

    total_posts BIGINT NOT NULL DEFAULT 0,
    new_posts BIGINT NOT NULL DEFAULT 0,

    total_comments BIGINT NOT NULL DEFAULT 0,
    total_likes BIGINT NOT NULL DEFAULT 0,

    total_messages BIGINT NOT NULL DEFAULT 0,

    total_events BIGINT NOT NULL DEFAULT 0,
    total_communities BIGINT NOT NULL DEFAULT 0,

    total_marketplace_listings BIGINT NOT NULL DEFAULT 0,
    total_marketplace_orders BIGINT NOT NULL DEFAULT 0,

    total_vcoins_purchased BIGINT NOT NULL DEFAULT 0,
    total_vcoins_earned BIGINT NOT NULL DEFAULT 0,

    total_revenue_minor BIGINT NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (total_users >= 0),
    CHECK (new_users >= 0),
    CHECK (active_users >= 0),
    CHECK (total_revenue_minor >= 0)
);

CREATE INDEX IF NOT EXISTS platform_analytics_date_idx
ON public.platform_daily_analytics(metric_date DESC);

-- =========================================================
-- 5. Financial analytics
-- =========================================================

CREATE TABLE IF NOT EXISTS public.platform_financial_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    snapshot_date DATE NOT NULL UNIQUE,

    vcoins_purchased BIGINT NOT NULL DEFAULT 0,
    vcoins_spent BIGINT NOT NULL DEFAULT 0,

    premium_revenue_minor BIGINT NOT NULL DEFAULT 0,
    marketplace_revenue_minor BIGINT NOT NULL DEFAULT 0,
    event_revenue_minor BIGINT NOT NULL DEFAULT 0,

    total_revenue_minor BIGINT NOT NULL DEFAULT 0,

    currency TEXT NOT NULL DEFAULT 'EUR',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (vcoins_purchased >= 0),
    CHECK (vcoins_spent >= 0),
    CHECK (total_revenue_minor >= 0)
);

CREATE INDEX IF NOT EXISTS financial_snapshots_date_idx
ON public.platform_financial_snapshots(snapshot_date DESC);

-- =========================================================
-- 6. Moderation analytics
-- =========================================================

CREATE TABLE IF NOT EXISTS public.moderation_daily_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    metric_date DATE NOT NULL UNIQUE,

    reports_received BIGINT NOT NULL DEFAULT 0,
    reports_resolved BIGINT NOT NULL DEFAULT 0,

    accounts_suspended BIGINT NOT NULL DEFAULT 0,
    accounts_banned BIGINT NOT NULL DEFAULT 0,

    content_removed BIGINT NOT NULL DEFAULT 0,
    appeals_received BIGINT NOT NULL DEFAULT 0,
    appeals_accepted BIGINT NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (reports_received >= 0),
    CHECK (reports_resolved >= 0)
);

-- =========================================================
-- 7. Feature flags
-- =========================================================

CREATE TABLE IF NOT EXISTS public.platform_feature_flags (
    feature_key TEXT PRIMARY KEY,

    enabled BOOLEAN NOT NULL DEFAULT FALSE,

    description TEXT,

    updated_by UUID REFERENCES public.profiles(id),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.platform_feature_flags (
    feature_key,
    enabled,
    description
)
VALUES
('stories', TRUE, '24-hour stories.'),
('messaging', TRUE, 'Private and group messaging.'),
('communities', TRUE, 'Community spaces.'),
('events', TRUE, 'Social events and registrations.'),
('marketplace', FALSE, 'General marketplace.'),
('emoji_marketplace', FALSE, 'Creator emoji marketplace.'),
('creator_withdrawals', FALSE, 'Creator withdrawals, disabled at launch.'),
('live_streaming', FALSE, 'Live video streaming.')
ON CONFLICT (feature_key) DO NOTHING;

-- =========================================================
-- 8. Security
-- =========================================================

ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_daily_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_financial_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_daily_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_feature_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "platform_settings_read_public"
ON public.platform_settings
FOR SELECT TO authenticated
USING (is_public = TRUE);

CREATE POLICY "feature_flags_read"
ON public.platform_feature_flags
FOR SELECT TO authenticated
USING (TRUE);

-- Administrative tables have no client-side write policies.
-- Access and mutation must be mediated by trusted server
-- functions that verify the actor's current administrative role.

-- =========================================================
-- 9. Updated-at triggers
-- =========================================================

CREATE TRIGGER platform_settings_updated_at
BEFORE UPDATE ON public.platform_settings
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER platform_feature_flags_updated_at
BEFORE UPDATE ON public.platform_feature_flags
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- =========================================================
-- 10. Documentation
-- =========================================================

COMMENT ON TABLE public.admin_roles IS
'Administrative permissions assigned to authorized VICE CITY staff.';

COMMENT ON TABLE public.admin_audit_logs IS
'Audit trail for administrative actions.';

COMMENT ON TABLE public.platform_settings IS
'Global configurable platform settings.';

COMMENT ON TABLE public.platform_daily_analytics IS
'Daily aggregate statistics for the platform dashboard.';

COMMENT ON TABLE public.platform_financial_snapshots IS
'Daily financial reporting snapshots.';

COMMENT ON TABLE public.moderation_daily_analytics IS
'Daily moderation and safety statistics.';

COMMENT ON TABLE public.platform_feature_flags IS
'Feature rollout controls for progressive platform launches.';
