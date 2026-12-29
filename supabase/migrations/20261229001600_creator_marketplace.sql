-- =========================================================
-- VICE CITY SOCIAL
-- Migration 016 : Creator accounts and emoji marketplace
-- =========================================================

-- Platform marketplace configuration
CREATE TABLE IF NOT EXISTS public.marketplace_settings (
    id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id = TRUE),

    minimum_pack_price BIGINT NOT NULL DEFAULT 10
        CHECK (minimum_pack_price > 0),

    maximum_pack_price BIGINT NOT NULL DEFAULT 100000
        CHECK (maximum_pack_price >= minimum_pack_price),

    withdrawals_enabled BOOLEAN NOT NULL DEFAULT FALSE,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.marketplace_settings (id)
VALUES (TRUE)
ON CONFLICT (id) DO NOTHING;

-- =========================================================
-- Creator applications
-- =========================================================

CREATE TABLE IF NOT EXISTS public.creator_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES public.profiles(id),

    creator_name TEXT NOT NULL,
    biography TEXT,
    portfolio_url TEXT,
    social_links JSONB NOT NULL DEFAULT '[]'::JSONB,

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

    CHECK (jsonb_typeof(social_links) = 'array')
);

CREATE INDEX IF NOT EXISTS creator_applications_user_idx
ON public.creator_applications(user_id, submitted_at DESC);

CREATE INDEX IF NOT EXISTS creator_applications_status_idx
ON public.creator_applications(status, submitted_at);

-- =========================================================
-- Approved creator profiles
-- =========================================================

CREATE TABLE IF NOT EXISTS public.creator_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id),

    creator_name TEXT NOT NULL,
    biography TEXT,

    avatar_url TEXT,
    banner_url TEXT,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'suspended')),

    creator_level TEXT NOT NULL DEFAULT 'standard'
        CHECK (creator_level IN (
            'standard',
            'featured',
            'partner'
        )),

    total_sales BIGINT NOT NULL DEFAULT 0
        CHECK (total_sales >= 0),

    total_items BIGINT NOT NULL DEFAULT 0
        CHECK (total_items >= 0),

    approved_by UUID REFERENCES public.profiles(id),
    approved_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS creator_profiles_status_idx
ON public.creator_profiles(status, creator_level);

-- =========================================================
-- Commission rules
-- =========================================================

CREATE TABLE IF NOT EXISTS public.creator_commission_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    creator_level TEXT NOT NULL UNIQUE
        CHECK (creator_level IN (
            'standard',
            'featured',
            'partner'
        )),

    platform_commission_basis_points INTEGER NOT NULL
        CHECK (
            platform_commission_basis_points >= 0
            AND platform_commission_basis_points <= 10000
        ),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Commission percentages are deliberately configurable.
-- No assumed commercial rate is inserted here.

-- =========================================================
-- Emoji packs
-- =========================================================

CREATE TABLE IF NOT EXISTS public.emoji_packs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    creator_id UUID NOT NULL
        REFERENCES public.creator_profiles(id),

    title TEXT NOT NULL,
    description TEXT,

    cover_url TEXT,

    price_vcoins BIGINT NOT NULL
        CHECK (price_vcoins > 0),

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'pending_review',
            'published',
            'rejected',
            'archived'
        )),

    is_featured BOOLEAN NOT NULL DEFAULT FALSE,

    published_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES public.profiles(id),
    review_notes TEXT,

    total_purchases BIGINT NOT NULL DEFAULT 0
        CHECK (total_purchases >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS emoji_packs_creator_idx
ON public.emoji_packs(creator_id, created_at DESC);

CREATE INDEX IF NOT EXISTS emoji_packs_discovery_idx
ON public.emoji_packs(status, is_featured, published_at DESC);

-- =========================================================
-- Individual emojis
-- =========================================================

CREATE TABLE IF NOT EXISTS public.emojis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    pack_id UUID NOT NULL
        REFERENCES public.emoji_packs(id) ON DELETE CASCADE,

    name TEXT NOT NULL,

    media_type TEXT NOT NULL
        CHECK (media_type IN ('static', 'animated')),

    asset_url TEXT NOT NULL,
    preview_url TEXT,

    mime_type TEXT,
    file_size_bytes BIGINT
        CHECK (file_size_bytes IS NULL OR file_size_bytes > 0),

    width INTEGER CHECK (width IS NULL OR width > 0),
    height INTEGER CHECK (height IS NULL OR height > 0),

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS emojis_pack_idx
ON public.emojis(pack_id, sort_order);

-- =========================================================
-- Purchases
-- =========================================================

CREATE TABLE IF NOT EXISTS public.emoji_pack_purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    buyer_id UUID NOT NULL REFERENCES public.profiles(id),
    pack_id UUID NOT NULL REFERENCES public.emoji_packs(id),

    price_vcoins BIGINT NOT NULL CHECK (price_vcoins > 0),

    creator_gross BIGINT NOT NULL CHECK (creator_gross >= 0),
    platform_commission BIGINT NOT NULL
        CHECK (platform_commission >= 0),

    creator_net BIGINT NOT NULL CHECK (creator_net >= 0),

    commission_basis_points INTEGER NOT NULL
        CHECK (
            commission_basis_points >= 0
            AND commission_basis_points <= 10000
        ),

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'completed',
            'refunded',
            'failed'
        )),

    idempotency_key TEXT NOT NULL UNIQUE,

    purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (creator_gross = price_vcoins),
    CHECK (creator_net + platform_commission = creator_gross)
);

CREATE UNIQUE INDEX IF NOT EXISTS emoji_pack_one_purchase_per_user
ON public.emoji_pack_purchases(buyer_id, pack_id)
WHERE status = 'completed';

CREATE INDEX IF NOT EXISTS emoji_purchases_creator_idx
ON public.emoji_pack_purchases(pack_id, purchased_at DESC);

CREATE INDEX IF NOT EXISTS emoji_purchases_buyer_idx
ON public.emoji_pack_purchases(buyer_id, purchased_at DESC);

-- =========================================================
-- Creator sales ledger
-- =========================================================

CREATE TABLE IF NOT EXISTS public.creator_sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    creator_id UUID NOT NULL
        REFERENCES public.creator_profiles(id),

    purchase_id UUID NOT NULL UNIQUE
        REFERENCES public.emoji_pack_purchases(id),

    gross_vcoins BIGINT NOT NULL CHECK (gross_vcoins >= 0),
    commission_vcoins BIGINT NOT NULL
        CHECK (commission_vcoins >= 0),

    net_vcoins BIGINT NOT NULL CHECK (net_vcoins >= 0),

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'available',
            'reversed'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (net_vcoins + commission_vcoins = gross_vcoins)
);

CREATE INDEX IF NOT EXISTS creator_sales_creator_idx
ON public.creator_sales(creator_id, created_at DESC);

-- =========================================================
-- Withdrawal preparation
-- Withdrawals remain disabled at launch.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.creator_withdrawal_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    creator_id UUID NOT NULL
        REFERENCES public.creator_profiles(id),

    amount_vcoins BIGINT NOT NULL CHECK (amount_vcoins > 0),

    status TEXT NOT NULL DEFAULT 'blocked'
        CHECK (status IN (
            'blocked',
            'pending',
            'under_review',
            'approved',
            'rejected',
            'paid',
            'cancelled'
        )),

    payment_reference TEXT,
    reviewer_id UUID REFERENCES public.profiles(id),
    reviewer_notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ
);

-- =========================================================
-- Row Level Security
-- =========================================================

ALTER TABLE public.marketplace_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_commission_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emoji_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emojis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emoji_pack_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_withdrawal_requests ENABLE ROW LEVEL SECURITY;

-- Public marketplace configuration is readable by authenticated users.
CREATE POLICY "marketplace_settings_read"
ON public.marketplace_settings
FOR SELECT TO authenticated
USING (TRUE);

CREATE POLICY "creator_applications_read_own"
ON public.creator_applications
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "creator_applications_submit_own"
ON public.creator_applications
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND status = 'pending'
    AND reviewer_id IS NULL
    AND reviewed_at IS NULL
);

CREATE POLICY "creator_profiles_read_approved"
ON public.creator_profiles
FOR SELECT TO authenticated
USING (
    status = 'approved'
    OR user_id = (SELECT auth.uid())
);

CREATE POLICY "commission_rules_read_active"
ON public.creator_commission_rules
FOR SELECT TO authenticated
USING (is_active = TRUE);

CREATE POLICY "emoji_packs_read_published"
ON public.emoji_packs
FOR SELECT TO authenticated
USING (
    status = 'published'
    OR EXISTS (
        SELECT 1
        FROM public.creator_profiles cp
        WHERE cp.id = creator_id
          AND cp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "emojis_read_published_or_creator"
ON public.emojis
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.emoji_packs ep
        JOIN public.creator_profiles cp
          ON cp.id = ep.creator_id
        WHERE ep.id = pack_id
          AND (
              ep.status = 'published'
              OR cp.user_id = (SELECT auth.uid())
          )
    )
);

CREATE POLICY "emoji_purchases_read_participants"
ON public.emoji_pack_purchases
FOR SELECT TO authenticated
USING (
    buyer_id = (SELECT auth.uid())
    OR EXISTS (
        SELECT 1
        FROM public.emoji_packs ep
        JOIN public.creator_profiles cp
          ON cp.id = ep.creator_id
        WHERE ep.id = pack_id
          AND cp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "creator_sales_read_own"
ON public.creator_sales
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.creator_profiles cp
        WHERE cp.id = creator_id
          AND cp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "withdrawal_requests_read_own"
ON public.creator_withdrawal_requests
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.creator_profiles cp
        WHERE cp.id = creator_id
          AND cp.user_id = (SELECT auth.uid())
    )
);

-- No direct client updates or deletes for financial records.
-- Purchase, commission, and withdrawal operations must use
-- trusted backend functions and verified payment workflows.

CREATE TRIGGER creator_applications_updated_at
BEFORE UPDATE ON public.creator_applications
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER creator_profiles_updated_at
BEFORE UPDATE ON public.creator_profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER creator_commission_rules_updated_at
BEFORE UPDATE ON public.creator_commission_rules
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER emoji_packs_updated_at
BEFORE UPDATE ON public.emoji_packs
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.creator_profiles IS
'Approved VICE CITY marketplace creator accounts.';

COMMENT ON TABLE public.emoji_packs IS
'Creator-owned static and animated emoji packs sold for V-Coins.';

COMMENT ON TABLE public.emoji_pack_purchases IS
'Purchase records with a commission snapshot for each transaction.';

COMMENT ON TABLE public.creator_sales IS
'Creator earnings ledger. Withdrawals are not enabled at launch.';

COMMENT ON TABLE public.creator_withdrawal_requests IS
'Future withdrawal workflow; disabled by default.';
