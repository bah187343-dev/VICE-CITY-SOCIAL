-- =========================================================
-- VICE CITY SOCIAL
-- Migration 014 : Premium subscriptions
-- =========================================================

CREATE TABLE IF NOT EXISTS public.subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    plan_code TEXT NOT NULL UNIQUE
        CHECK (plan_code IN ('premium', 'premium_plus')),

    name TEXT NOT NULL,
    description TEXT,

    monthly_price_minor BIGINT NOT NULL CHECK (monthly_price_minor >= 0),
    yearly_price_minor BIGINT NOT NULL CHECK (yearly_price_minor >= 0),

    currency TEXT NOT NULL DEFAULT 'EUR',

    monthly_coin_bonus BIGINT NOT NULL DEFAULT 0
        CHECK (monthly_coin_bonus >= 0),

    yearly_coin_bonus BIGINT NOT NULL DEFAULT 0
        CHECK (yearly_coin_bonus >= 0),

    benefits JSONB NOT NULL DEFAULT '{}'::JSONB,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (jsonb_typeof(benefits) = 'object')
);

CREATE TABLE IF NOT EXISTS public.user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES public.profiles(id),
    plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),

    billing_period TEXT NOT NULL
        CHECK (billing_period IN ('monthly', 'yearly')),

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'active',
            'past_due',
            'cancelled',
            'expired',
            'refunded'
        )),

    price_minor BIGINT NOT NULL CHECK (price_minor >= 0),
    currency TEXT NOT NULL DEFAULT 'EUR',

    payment_provider TEXT,
    provider_subscription_id TEXT,
    provider_customer_id TEXT,

    started_at TIMESTAMPTZ,
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,

    cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
    cancelled_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS user_subscriptions_user_idx
ON public.user_subscriptions(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS user_subscriptions_status_idx
ON public.user_subscriptions(status, current_period_end);

CREATE UNIQUE INDEX IF NOT EXISTS user_subscriptions_provider_unique
ON public.user_subscriptions(payment_provider, provider_subscription_id)
WHERE provider_subscription_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.subscription_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    subscription_id UUID NOT NULL
        REFERENCES public.user_subscriptions(id),

    user_id UUID NOT NULL REFERENCES public.profiles(id),

    event_type TEXT NOT NULL
        CHECK (event_type IN (
            'created',
            'activated',
            'renewed',
            'upgraded',
            'downgraded',
            'cancellation_requested',
            'cancelled',
            'expired',
            'payment_failed',
            'refunded'
        )),

    description TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS subscription_history_user_idx
ON public.subscription_history(user_id, created_at DESC);

-- =========================================================
-- Subscription status helper
-- =========================================================

CREATE OR REPLACE FUNCTION public.get_user_subscription_tier(
    target_user UUID
)
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT COALESCE(
        (
            SELECT p.plan_code
            FROM public.user_subscriptions s
            JOIN public.subscription_plans p ON p.id = s.plan_id
            WHERE s.user_id = target_user
              AND s.status = 'active'
              AND s.current_period_start <= NOW()
              AND s.current_period_end > NOW()
            ORDER BY
                CASE p.plan_code
                    WHEN 'premium_plus' THEN 2
                    ELSE 1
                END DESC
            LIMIT 1
        ),
        'none'
    );
$$;

-- =========================================================
-- RLS
-- =========================================================

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "subscription_plans_read_active"
ON public.subscription_plans
FOR SELECT TO authenticated
USING (is_active = TRUE);

CREATE POLICY "subscriptions_read_own"
ON public.user_subscriptions
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "subscription_history_read_own"
ON public.subscription_history
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- All subscription mutations must go through trusted
-- payment backend functions and verified provider webhooks.

REVOKE ALL ON FUNCTION public.get_user_subscription_tier(UUID)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.get_user_subscription_tier(UUID)
TO authenticated, service_role;

CREATE TRIGGER subscription_plans_updated_at
BEFORE UPDATE ON public.subscription_plans
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER user_subscriptions_updated_at
BEFORE UPDATE ON public.user_subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.subscription_plans IS
'Configurable VICE CITY Premium and Premium Plus plans.';

COMMENT ON TABLE public.user_subscriptions IS
'Subscription contracts and billing periods.';

COMMENT ON TABLE public.subscription_history IS
'Immutable-style audit history of subscription lifecycle events.';
