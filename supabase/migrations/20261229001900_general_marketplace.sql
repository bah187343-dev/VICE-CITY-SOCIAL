-- =========================================================
-- VICE CITY SOCIAL
-- Migration 019 : General marketplace
-- =========================================================

CREATE TABLE IF NOT EXISTS public.marketplace_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES public.marketplace_categories(id),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.marketplace_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    seller_id UUID NOT NULL REFERENCES public.profiles(id),
    category_id UUID REFERENCES public.marketplace_categories(id),

    title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 3 AND 150),
    description TEXT NOT NULL CHECK (char_length(trim(description)) BETWEEN 1 AND 10000),

    listing_type TEXT NOT NULL DEFAULT 'physical'
        CHECK (listing_type IN ('physical', 'digital', 'service')),

    condition TEXT
        CHECK (condition IN ('new', 'like_new', 'good', 'used', 'not_applicable')),

    price_type TEXT NOT NULL DEFAULT 'fixed'
        CHECK (price_type IN ('free', 'fixed', 'negotiable')),

    price_minor BIGINT NOT NULL DEFAULT 0 CHECK (price_minor >= 0),
    currency TEXT NOT NULL DEFAULT 'EUR',

    accepts_vcoins BOOLEAN NOT NULL DEFAULT FALSE,
    price_vcoins BIGINT CHECK (price_vcoins IS NULL OR price_vcoins >= 0),

    quantity_available INTEGER NOT NULL DEFAULT 1
        CHECK (quantity_available >= 0),

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'pending_review',
            'published',
            'reserved',
            'sold',
            'rejected',
            'archived',
            'removed'
        )),

    city TEXT,
    country TEXT,

    published_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,

    view_count BIGINT NOT NULL DEFAULT 0 CHECK (view_count >= 0),
    favorite_count BIGINT NOT NULL DEFAULT 0 CHECK (favorite_count >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS marketplace_listings_seller_idx
ON public.marketplace_listings(seller_id, created_at DESC);

CREATE INDEX IF NOT EXISTS marketplace_listings_discovery_idx
ON public.marketplace_listings(status, category_id, published_at DESC);

CREATE INDEX IF NOT EXISTS marketplace_listings_location_idx
ON public.marketplace_listings(country, city);

CREATE TABLE IF NOT EXISTS public.marketplace_listing_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    listing_id UUID NOT NULL
        REFERENCES public.marketplace_listings(id) ON DELETE CASCADE,

    media_type TEXT NOT NULL
        CHECK (media_type IN ('image', 'video')),

    asset_url TEXT NOT NULL,
    thumbnail_url TEXT,

    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.marketplace_favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    listing_id UUID NOT NULL
        REFERENCES public.marketplace_listings(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (listing_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.marketplace_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    listing_id UUID NOT NULL REFERENCES public.marketplace_listings(id),
    buyer_id UUID NOT NULL REFERENCES public.profiles(id),
    seller_id UUID NOT NULL REFERENCES public.profiles(id),

    quantity INTEGER NOT NULL CHECK (quantity > 0),

    payment_method TEXT NOT NULL
        CHECK (payment_method IN ('vcoins', 'external')),

    unit_price_minor BIGINT NOT NULL DEFAULT 0 CHECK (unit_price_minor >= 0),
    total_price_minor BIGINT NOT NULL DEFAULT 0 CHECK (total_price_minor >= 0),
    currency TEXT NOT NULL DEFAULT 'EUR',

    unit_price_vcoins BIGINT NOT NULL DEFAULT 0 CHECK (unit_price_vcoins >= 0),
    total_price_vcoins BIGINT NOT NULL DEFAULT 0 CHECK (total_price_vcoins >= 0),

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'paid',
            'processing',
            'shipped',
            'completed',
            'cancelled',
            'refunded',
            'disputed'
        )),

    payment_provider TEXT,
    provider_payment_id TEXT,

    buyer_note TEXT,
    seller_note TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS marketplace_orders_buyer_idx
ON public.marketplace_orders(buyer_id, created_at DESC);

CREATE INDEX IF NOT EXISTS marketplace_orders_seller_idx
ON public.marketplace_orders(seller_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.marketplace_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    order_id UUID NOT NULL UNIQUE
        REFERENCES public.marketplace_orders(id),

    reviewer_id UUID NOT NULL REFERENCES public.profiles(id),
    seller_id UUID NOT NULL REFERENCES public.profiles(id),

    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.marketplace_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    listing_id UUID NOT NULL
        REFERENCES public.marketplace_listings(id),

    reporter_id UUID NOT NULL REFERENCES public.profiles(id),

    reason TEXT NOT NULL,
    details TEXT,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'reviewed', 'dismissed', 'action_taken')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (listing_id, reporter_id)
);

-- =========================================================
-- RLS
-- =========================================================

ALTER TABLE public.marketplace_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_listing_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "marketplace_categories_read_active"
ON public.marketplace_categories
FOR SELECT TO authenticated
USING (is_active = TRUE);

CREATE POLICY "marketplace_listings_read"
ON public.marketplace_listings
FOR SELECT TO authenticated
USING (
    status = 'published'
    OR seller_id = (SELECT auth.uid())
);

CREATE POLICY "marketplace_media_read"
ON public.marketplace_listing_media
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.marketplace_listings l
        WHERE l.id = listing_id
          AND (
              l.status = 'published'
              OR l.seller_id = (SELECT auth.uid())
          )
    )
);

CREATE POLICY "marketplace_favorites_read_own"
ON public.marketplace_favorites
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "marketplace_orders_read_participants"
ON public.marketplace_orders
FOR SELECT TO authenticated
USING (
    buyer_id = (SELECT auth.uid())
    OR seller_id = (SELECT auth.uid())
);

CREATE POLICY "marketplace_reviews_read"
ON public.marketplace_reviews
FOR SELECT TO authenticated
USING (TRUE);

CREATE POLICY "marketplace_reports_insert_own"
ON public.marketplace_reports
FOR INSERT TO authenticated
WITH CHECK (reporter_id = (SELECT auth.uid()));

CREATE POLICY "marketplace_reports_read_own"
ON public.marketplace_reports
FOR SELECT TO authenticated
USING (reporter_id = (SELECT auth.uid()));

-- Listing creation, editing, favorites, checkout, payments,
-- stock updates, reviews and refunds will use validated backend
-- operations. Financial data is never client-mutable.

CREATE TRIGGER marketplace_listings_updated_at
BEFORE UPDATE ON public.marketplace_listings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER marketplace_orders_updated_at
BEFORE UPDATE ON public.marketplace_orders
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.marketplace_listings IS
'General user marketplace listings for physical goods, digital goods and services.';

COMMENT ON TABLE public.marketplace_orders IS
'Marketplace orders with payment snapshots and lifecycle status.';

COMMENT ON TABLE public.marketplace_reviews IS
'Reviews linked to completed marketplace orders.';
