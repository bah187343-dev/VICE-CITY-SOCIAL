-- =========================================================
-- VICE CITY SOCIAL
-- Migration 018 : Locations and geolocation
-- =========================================================

CREATE TABLE IF NOT EXISTS public.places (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL,
    description TEXT,

    category TEXT NOT NULL DEFAULT 'other'
        CHECK (category IN (
            'restaurant',
            'cafe',
            'bar',
            'shop',
            'venue',
            'park',
            'university',
            'gym',
            'hotel',
            'other'
        )),

    address TEXT,
    city TEXT,
    region TEXT,
    country TEXT,
    postal_code TEXT,

    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,

    external_place_id TEXT,
    provider TEXT,

    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        latitude IS NULL
        OR latitude BETWEEN -90 AND 90
    ),

    CHECK (
        longitude IS NULL
        OR longitude BETWEEN -180 AND 180
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS places_external_unique
ON public.places(provider, external_place_id)
WHERE external_place_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS places_city_idx
ON public.places(city, country);

CREATE TABLE IF NOT EXISTS public.user_locations (
    user_id UUID PRIMARY KEY
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    city TEXT,
    country TEXT,

    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,

    visibility TEXT NOT NULL DEFAULT 'nobody'
        CHECK (visibility IN (
            'nobody',
            'followers',
            'friends',
            'selected_users'
        )),

    show_city_on_profile BOOLEAN NOT NULL DEFAULT FALSE,
    share_precise_location BOOLEAN NOT NULL DEFAULT FALSE,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        latitude IS NULL
        OR latitude BETWEEN -90 AND 90
    ),

    CHECK (
        longitude IS NULL
        OR longitude BETWEEN -180 AND 180
    ),

    CHECK (
        (latitude IS NULL AND longitude IS NULL)
        OR (latitude IS NOT NULL AND longitude IS NOT NULL)
    )
);

CREATE TABLE IF NOT EXISTS public.location_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    sender_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    recipient_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,

    message TEXT,

    expires_at TIMESTAMPTZ NOT NULL,

    revoked_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (sender_id <> recipient_id),
    CHECK (latitude BETWEEN -90 AND 90),
    CHECK (longitude BETWEEN -180 AND 180),
    CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS location_shares_sender_idx
ON public.location_shares(sender_id, created_at DESC);

CREATE INDEX IF NOT EXISTS location_shares_recipient_idx
ON public.location_shares(recipient_id, expires_at);

CREATE TABLE IF NOT EXISTS public.location_share_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    owner_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    allowed_user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (owner_id, allowed_user_id),

    CHECK (owner_id <> allowed_user_id)
);

CREATE TABLE IF NOT EXISTS public.content_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    place_id UUID REFERENCES public.places(id),

    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,

    custom_name TEXT,
    address TEXT,

    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        post_id IS NOT NULL
        OR event_id IS NOT NULL
    ),

    CHECK (
        latitude IS NULL
        OR latitude BETWEEN -90 AND 90
    ),

    CHECK (
        longitude IS NULL
        OR longitude BETWEEN -180 AND 180
    )
);

CREATE INDEX IF NOT EXISTS content_locations_post_idx
ON public.content_locations(post_id);

CREATE INDEX IF NOT EXISTS content_locations_event_idx
ON public.content_locations(event_id);

-- =========================================================
-- RLS
-- =========================================================

ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.location_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.location_share_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "places_read_active"
ON public.places
FOR SELECT TO authenticated
USING (is_active = TRUE);

CREATE POLICY "user_locations_read_own"
ON public.user_locations
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "user_locations_insert_own"
ON public.user_locations
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "user_locations_update_own"
ON public.user_locations
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "location_shares_read_participants"
ON public.location_shares
FOR SELECT TO authenticated
USING (
    sender_id = (SELECT auth.uid())
    OR recipient_id = (SELECT auth.uid())
);

CREATE POLICY "location_shares_insert_sender"
ON public.location_shares
FOR INSERT TO authenticated
WITH CHECK (
    sender_id = (SELECT auth.uid())
    AND expires_at > NOW()
    AND NOT EXISTS (
        SELECT 1
        FROM public.user_blocks b
        WHERE (
            b.blocker_id = sender_id
            AND b.blocked_id = recipient_id
        )
        OR (
            b.blocker_id = recipient_id
            AND b.blocked_id = sender_id
        )
    )
);

CREATE POLICY "location_permissions_read_own"
ON public.location_share_permissions
FOR SELECT TO authenticated
USING (owner_id = (SELECT auth.uid()));

CREATE POLICY "content_locations_read_authenticated"
ON public.content_locations
FOR SELECT TO authenticated
USING (TRUE);

-- Mutations involving precise location sharing will be performed
-- by trusted backend functions with explicit consent and expiry.

CREATE TRIGGER places_updated_at
BEFORE UPDATE ON public.places
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.user_locations IS
'Optional user location settings. Precise location is private by default.';

COMMENT ON TABLE public.location_shares IS
'Temporary location sharing between explicitly selected users.';

COMMENT ON TABLE public.location_share_permissions IS
'Explicit permissions for selected-user location sharing.';

COMMENT ON TABLE public.content_locations IS
'Places attached to posts and events.';
