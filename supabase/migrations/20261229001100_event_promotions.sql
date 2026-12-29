-- =========================================================
-- VICE CITY SOCIAL
-- Migration 011 : Event promotions
-- =========================================================

CREATE TABLE IF NOT EXISTS public.event_promotions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    event_id UUID NOT NULL
        REFERENCES public.events(id) ON DELETE CASCADE,

    creator_id UUID NOT NULL
        REFERENCES public.profiles(id),

    campaign_name TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'pending_review',
            'active',
            'paused',
            'completed',
            'rejected',
            'cancelled'
        )),

    total_budget BIGINT NOT NULL
        CHECK (total_budget > 0),

    daily_budget BIGINT
        CHECK (daily_budget IS NULL OR daily_budget > 0),

    spent_amount BIGINT NOT NULL DEFAULT 0
        CHECK (spent_amount >= 0),

    currency TEXT NOT NULL DEFAULT 'VCOIN'
        CHECK (currency = 'VCOIN'),

    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,

    target_country TEXT,
    target_city TEXT,

    target_latitude DOUBLE PRECISION,
    target_longitude DOUBLE PRECISION,
    target_radius_km NUMERIC(8,2),

    target_age_min INTEGER,
    target_age_max INTEGER,

    approved_by UUID REFERENCES public.profiles(id),
    approved_at TIMESTAMPTZ,

    rejection_reason TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT promotion_dates_valid
        CHECK (ends_at > starts_at),

    CONSTRAINT promotion_budget_valid
        CHECK (spent_amount <= total_budget),

    CONSTRAINT promotion_radius_valid
        CHECK (
            target_radius_km IS NULL
            OR target_radius_km > 0
        ),

    CONSTRAINT promotion_age_valid
        CHECK (
            (target_age_min IS NULL AND target_age_max IS NULL)
            OR (
                target_age_min >= 16
                AND target_age_max >= target_age_min
                AND target_age_max <= 120
            )
        ),

    CONSTRAINT promotion_coordinates_valid
        CHECK (
            (target_latitude IS NULL AND target_longitude IS NULL)
            OR (
                target_latitude BETWEEN -90 AND 90
                AND target_longitude BETWEEN -180 AND 180
            )
        ),

    CONSTRAINT promotion_name_length
        CHECK (char_length(campaign_name) BETWEEN 3 AND 120)
);

CREATE INDEX IF NOT EXISTS event_promotions_status_idx
ON public.event_promotions(status, starts_at, ends_at);

CREATE INDEX IF NOT EXISTS event_promotions_creator_idx
ON public.event_promotions(creator_id);

CREATE INDEX IF NOT EXISTS event_promotions_event_idx
ON public.event_promotions(event_id);

-- =========================================================
-- Daily campaign accounting
-- =========================================================

CREATE TABLE IF NOT EXISTS public.event_promotion_daily_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    promotion_id UUID NOT NULL
        REFERENCES public.event_promotions(id) ON DELETE CASCADE,

    stat_date DATE NOT NULL DEFAULT CURRENT_DATE,

    impressions BIGINT NOT NULL DEFAULT 0,
    clicks BIGINT NOT NULL DEFAULT 0,
    registrations BIGINT NOT NULL DEFAULT 0,
    spent_amount BIGINT NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (promotion_id, stat_date),

    CHECK (impressions >= 0),
    CHECK (clicks >= 0),
    CHECK (registrations >= 0),
    CHECK (spent_amount >= 0)
);

CREATE INDEX IF NOT EXISTS promotion_daily_date_idx
ON public.event_promotion_daily_stats(stat_date DESC);

-- =========================================================
-- Individual campaign events
-- =========================================================

CREATE TABLE IF NOT EXISTS public.event_promotion_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    promotion_id UUID NOT NULL
        REFERENCES public.event_promotions(id) ON DELETE CASCADE,

    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,

    event_type TEXT NOT NULL
        CHECK (event_type IN (
            'impression',
            'click',
            'registration'
        )),

    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS promotion_events_campaign_idx
ON public.event_promotion_events(promotion_id, occurred_at DESC);

CREATE INDEX IF NOT EXISTS promotion_events_type_idx
ON public.event_promotion_events(event_type, occurred_at DESC);

-- =========================================================
-- Promotion accounting ledger
-- The actual wallet debit will be implemented in the
-- wallet transaction migration.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.event_promotion_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    promotion_id UUID NOT NULL
        REFERENCES public.event_promotions(id) ON DELETE CASCADE,

    creator_id UUID NOT NULL REFERENCES public.profiles(id),

    transaction_type TEXT NOT NULL
        CHECK (transaction_type IN (
            'budget_reserved',
            'advertising_spend',
            'refund',
            'budget_release'
        )),

    amount BIGINT NOT NULL CHECK (amount > 0),

    currency TEXT NOT NULL DEFAULT 'VCOIN'
        CHECK (currency = 'VCOIN'),

    description TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS promotion_transactions_campaign_idx
ON public.event_promotion_transactions(promotion_id, created_at DESC);

-- =========================================================
-- Campaign helper
-- =========================================================

CREATE OR REPLACE FUNCTION public.can_manage_promotion(
    target_promotion UUID,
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
        FROM public.event_promotions ep
        WHERE ep.id = target_promotion
          AND (
              ep.creator_id = target_user
              OR public.can_manage_event(ep.event_id, target_user)
          )
    );
$$;

REVOKE ALL ON FUNCTION public.can_manage_promotion(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_manage_promotion(UUID, UUID) TO authenticated;

-- =========================================================
-- Row Level Security
-- =========================================================

ALTER TABLE public.event_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_promotion_daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_promotion_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_promotion_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "promotion_read_creator"
ON public.event_promotions
FOR SELECT TO authenticated
USING (
    creator_id = (SELECT auth.uid())
    OR public.can_manage_event(event_id)
);

CREATE POLICY "promotion_create_own"
ON public.event_promotions
FOR INSERT TO authenticated
WITH CHECK (
    creator_id = (SELECT auth.uid())
    AND public.can_manage_event(event_id)
    AND status = 'draft'
    AND spent_amount = 0
);

CREATE POLICY "promotion_update_own_draft"
ON public.event_promotions
FOR UPDATE TO authenticated
USING (
    creator_id = (SELECT auth.uid())
    AND status IN ('draft', 'paused')
)
WITH CHECK (
    creator_id = (SELECT auth.uid())
    AND status IN ('draft', 'paused')
    AND spent_amount = 0
);

CREATE POLICY "promotion_stats_read_creator"
ON public.event_promotion_daily_stats
FOR SELECT TO authenticated
USING (
    public.can_manage_promotion(promotion_id)
);

CREATE POLICY "promotion_events_read_creator"
ON public.event_promotion_events
FOR SELECT TO authenticated
USING (
    public.can_manage_promotion(promotion_id)
);

CREATE POLICY "promotion_transactions_read_creator"
ON public.event_promotion_transactions
FOR SELECT TO authenticated
USING (
    creator_id = (SELECT auth.uid())
);

-- No direct client insert, update or delete policies for
-- accounting, campaign delivery or advertising statistics.
-- These operations must use trusted server functions.

CREATE TRIGGER event_promotions_updated_at
BEFORE UPDATE ON public.event_promotions
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER promotion_daily_stats_updated_at
BEFORE UPDATE ON public.event_promotion_daily_stats
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.event_promotions IS
'Paid event advertising campaigns funded with V-Coins.';

COMMENT ON TABLE public.event_promotion_daily_stats IS
'Daily impressions, clicks, registrations and advertising spend.';

COMMENT ON TABLE public.event_promotion_events IS
'Individual sponsored-event interactions.';

COMMENT ON TABLE public.event_promotion_transactions IS
'Auditable ledger of event advertising budget movements.';
