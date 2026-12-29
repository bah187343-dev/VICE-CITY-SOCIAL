-- =========================================================
-- VICE CITY SOCIAL
-- Migration 013 : V-Coins Store and Purchases
-- =========================================================

-- =========================================================
-- Available coin packages
-- =========================================================

CREATE TABLE IF NOT EXISTS public.coin_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    package_code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,

    coin_amount BIGINT NOT NULL CHECK (coin_amount > 0),
    bonus_coins BIGINT NOT NULL DEFAULT 0 CHECK (bonus_coins >= 0),

    premium_bonus BIGINT NOT NULL DEFAULT 0 CHECK (premium_bonus >= 0),
    premium_plus_bonus BIGINT NOT NULL DEFAULT 0 CHECK (premium_plus_bonus >= 0),

    price_minor BIGINT NOT NULL CHECK (price_minor > 0),
    currency TEXT NOT NULL DEFAULT 'EUR',

    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (premium_plus_bonus >= premium_bonus),
    CHECK (char_length(package_code) BETWEEN 2 AND 60),
    CHECK (char_length(name) BETWEEN 2 AND 100)
);

CREATE INDEX IF NOT EXISTS coin_packages_active_idx
ON public.coin_packages(is_active, display_order);

-- =========================================================
-- Store configuration
-- =========================================================

CREATE TABLE IF NOT EXISTS public.coin_store_settings (
    id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id = TRUE),

    custom_purchase_enabled BOOLEAN NOT NULL DEFAULT TRUE,

    minimum_custom_coins BIGINT NOT NULL DEFAULT 100,
    maximum_custom_coins BIGINT NOT NULL DEFAULT 100000,

    custom_coins_per_minor_unit NUMERIC(18,6),

    premium_bonus_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
    premium_plus_bonus_percent NUMERIC(5,2) NOT NULL DEFAULT 0,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (minimum_custom_coins > 0),
    CHECK (maximum_custom_coins >= minimum_custom_coins),
    CHECK (premium_bonus_percent >= 0),
    CHECK (premium_plus_bonus_percent >= premium_bonus_percent)
);

INSERT INTO public.coin_store_settings(id)
VALUES (TRUE)
ON CONFLICT (id) DO NOTHING;

-- =========================================================
-- Purchase orders
-- =========================================================

CREATE TABLE IF NOT EXISTS public.coin_purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id),

    package_id UUID
        REFERENCES public.coin_packages(id) ON DELETE SET NULL,

    purchase_type TEXT NOT NULL
        CHECK (purchase_type IN ('package', 'custom')),

    base_coins BIGINT NOT NULL CHECK (base_coins > 0),
    package_bonus BIGINT NOT NULL DEFAULT 0 CHECK (package_bonus >= 0),
    subscription_bonus BIGINT NOT NULL DEFAULT 0 CHECK (subscription_bonus >= 0),

    total_coins BIGINT NOT NULL CHECK (total_coins > 0),

    price_minor BIGINT NOT NULL CHECK (price_minor > 0),
    currency TEXT NOT NULL,

    subscription_tier TEXT NOT NULL DEFAULT 'none'
        CHECK (subscription_tier IN ('none', 'premium', 'premium_plus')),

    payment_provider TEXT,
    provider_order_id TEXT,
    provider_payment_id TEXT,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'processing',
            'paid',
            'failed',
            'cancelled',
            'refunded'
        )),

    failure_reason TEXT,

    paid_at TIMESTAMPTZ,
    refunded_at TIMESTAMPTZ,

    idempotency_key TEXT NOT NULL UNIQUE,

    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT coin_order_total_valid
        CHECK (total_coins = base_coins + package_bonus + subscription_bonus),

    CONSTRAINT coin_order_metadata_valid
        CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS coin_orders_user_idx
ON public.coin_purchase_orders(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS coin_orders_status_idx
ON public.coin_purchase_orders(status, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS coin_orders_provider_payment_unique
ON public.coin_purchase_orders(payment_provider, provider_payment_id)
WHERE provider_payment_id IS NOT NULL;

-- =========================================================
-- Payment provider events
-- =========================================================

CREATE TABLE IF NOT EXISTS public.coin_payment_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    purchase_order_id UUID NOT NULL
        REFERENCES public.coin_purchase_orders(id),

    provider TEXT NOT NULL,
    provider_event_id TEXT NOT NULL,

    event_type TEXT NOT NULL,

    payload JSONB NOT NULL DEFAULT '{}'::JSONB,

    processed BOOLEAN NOT NULL DEFAULT FALSE,
    processed_at TIMESTAMPTZ,
    processing_error TEXT,

    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (provider, provider_event_id),

    CHECK (jsonb_typeof(payload) = 'object')
);

CREATE INDEX IF NOT EXISTS coin_payment_events_order_idx
ON public.coin_payment_events(purchase_order_id, received_at DESC);

-- =========================================================
-- Purchase fulfillment
-- Called only by trusted payment backend after verifying
-- the provider's payment confirmation.
-- =========================================================

CREATE OR REPLACE FUNCTION public.complete_coin_purchase(
    target_order UUID,
    target_provider TEXT,
    target_provider_payment_id TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    order_row public.coin_purchase_orders%ROWTYPE;
    wallet_transaction_id UUID;
BEGIN
    IF COALESCE(auth.role(), '') <> 'service_role' THEN
        RAISE EXCEPTION 'Trusted payment backend required';
    END IF;

    IF target_provider IS NULL OR target_provider_payment_id IS NULL THEN
        RAISE EXCEPTION 'Payment identifiers required';
    END IF;

    SELECT *
    INTO order_row
    FROM public.coin_purchase_orders
    WHERE id = target_order
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Purchase order not found';
    END IF;

    IF order_row.status = 'paid' THEN
        SELECT id INTO wallet_transaction_id
        FROM public.wallet_transactions
        WHERE idempotency_key = 'coin-purchase-' || order_row.id::TEXT;

        IF wallet_transaction_id IS NULL THEN
            RAISE EXCEPTION 'Paid order is missing its wallet transaction';
        END IF;

        RETURN wallet_transaction_id;
    END IF;

    IF order_row.status NOT IN ('pending', 'processing') THEN
        RAISE EXCEPTION 'Purchase order cannot be completed';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.coin_purchase_orders other_order
        WHERE other_order.payment_provider = target_provider
          AND other_order.provider_payment_id = target_provider_payment_id
          AND other_order.id <> target_order
    ) THEN
        RAISE EXCEPTION 'Payment already associated with another order';
    END IF;

    wallet_transaction_id := public.apply_wallet_transaction(
        order_row.user_id,
        'purchase',
        order_row.total_coins,
        0,
        0,
        0,
        'coin-purchase-' || order_row.id::TEXT,
        'coin_purchase_order',
        order_row.id,
        'V-Coins purchase',
        jsonb_build_object(
            'provider', target_provider,
            'provider_payment_id', target_provider_payment_id,
            'package_id', order_row.package_id
        )
    );

    UPDATE public.coin_purchase_orders
    SET
        status = 'paid',
        payment_provider = target_provider,
        provider_payment_id = target_provider_payment_id,
        paid_at = NOW(),
        updated_at = NOW()
    WHERE id = target_order;

    RETURN wallet_transaction_id;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_coin_purchase(UUID, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.complete_coin_purchase(UUID, TEXT, TEXT)
TO service_role;

-- =========================================================
-- Row Level Security
-- =========================================================

ALTER TABLE public.coin_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_payment_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "coin_packages_read_active"
ON public.coin_packages
FOR SELECT TO authenticated
USING (is_active = TRUE);

CREATE POLICY "coin_store_settings_read"
ON public.coin_store_settings
FOR SELECT TO authenticated
USING (TRUE);

CREATE POLICY "coin_orders_read_own"
ON public.coin_purchase_orders
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- No direct user write access to packages, settings,
-- purchase orders or payment events.
-- Orders are created by trusted server-side code.

CREATE TRIGGER coin_packages_updated_at
BEFORE UPDATE ON public.coin_packages
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER coin_store_settings_updated_at
BEFORE UPDATE ON public.coin_store_settings
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER coin_purchase_orders_updated_at
BEFORE UPDATE ON public.coin_purchase_orders
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.coin_packages IS
'Configurable V-Coins packages with subscription bonuses.';

COMMENT ON TABLE public.coin_purchase_orders IS
'V-Coins purchase orders and payment status.';

COMMENT ON TABLE public.coin_payment_events IS
'Idempotent payment provider webhook event records.';
