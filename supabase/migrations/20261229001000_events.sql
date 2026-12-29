-- =========================================================
-- VICE CITY SOCIAL
-- Migration 010 : Events and registrations
-- =========================================================

CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    creator_id UUID NOT NULL REFERENCES public.profiles(id),

    title TEXT NOT NULL,
    description TEXT,

    cover_url TEXT,

    visibility TEXT NOT NULL DEFAULT 'public'
        CHECK (visibility IN ('public', 'private', 'invite_only')),

    event_type TEXT NOT NULL DEFAULT 'in_person'
        CHECK (event_type IN ('in_person', 'online', 'hybrid')),

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'pending_review', 'published', 'cancelled', 'completed')),

    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'UTC',

    location_name TEXT,
    address TEXT,
    city TEXT,
    country TEXT,

    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,

    online_url TEXT,

    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    ticket_price BIGINT NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'VCOIN'
        CHECK (currency = 'VCOIN'),

    capacity INTEGER,
    registration_deadline TIMESTAMPTZ,

    allow_waitlist BOOLEAN NOT NULL DEFAULT FALSE,

    recurrence_rule TEXT,
    recurrence_parent_id UUID REFERENCES public.events(id) ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT event_title_length
        CHECK (char_length(title) BETWEEN 3 AND 150),

    CONSTRAINT event_description_length
        CHECK (description IS NULL OR char_length(description) <= 10000),

    CONSTRAINT event_dates_valid
        CHECK (ends_at > starts_at),

    CONSTRAINT event_price_valid
        CHECK (
            (is_paid = FALSE AND ticket_price = 0)
            OR
            (is_paid = TRUE AND ticket_price > 0)
        ),

    CONSTRAINT event_capacity_valid
        CHECK (capacity IS NULL OR capacity > 0),

    CONSTRAINT event_coordinates_valid
        CHECK (
            (latitude IS NULL AND longitude IS NULL)
            OR (
                latitude BETWEEN -90 AND 90
                AND longitude BETWEEN -180 AND 180
            )
        ),

    CONSTRAINT event_online_location
        CHECK (
            event_type <> 'online'
            OR online_url IS NOT NULL
        )
);

CREATE INDEX IF NOT EXISTS events_creator_idx
ON public.events(creator_id);

CREATE INDEX IF NOT EXISTS events_discovery_idx
ON public.events(status, visibility, starts_at);

CREATE INDEX IF NOT EXISTS events_city_idx
ON public.events(city, starts_at);

CREATE INDEX IF NOT EXISTS events_recurrence_idx
ON public.events(recurrence_parent_id);

-- =========================================================
-- Co-organizers
-- =========================================================

CREATE TABLE IF NOT EXISTS public.event_coorganizers (
    event_id UUID NOT NULL
        REFERENCES public.events(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    role TEXT NOT NULL DEFAULT 'coorganizer'
        CHECK (role IN ('coorganizer', 'moderator')),

    added_by UUID NOT NULL REFERENCES public.profiles(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (event_id, user_id)
);

CREATE INDEX IF NOT EXISTS event_coorganizers_user_idx
ON public.event_coorganizers(user_id);

-- =========================================================
-- Registrations
-- =========================================================

CREATE TABLE IF NOT EXISTS public.event_attendees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    event_id UUID NOT NULL
        REFERENCES public.events(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    registration_status TEXT NOT NULL DEFAULT 'confirmed'
        CHECK (registration_status IN (
            'pending',
            'confirmed',
            'waitlisted',
            'cancelled',
            'refunded'
        )),

    payment_status TEXT NOT NULL DEFAULT 'not_required'
        CHECK (payment_status IN (
            'not_required',
            'pending',
            'paid',
            'failed',
            'refunded'
        )),

    ticket_code UUID NOT NULL DEFAULT gen_random_uuid(),

    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    cancelled_at TIMESTAMPTZ,

    UNIQUE (event_id, user_id),
    UNIQUE (ticket_code)
);

CREATE INDEX IF NOT EXISTS event_attendees_event_idx
ON public.event_attendees(event_id, registration_status);

CREATE INDEX IF NOT EXISTS event_attendees_user_idx
ON public.event_attendees(user_id, registered_at DESC);

-- =========================================================
-- Tickets
-- =========================================================

CREATE TABLE IF NOT EXISTS public.event_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    event_id UUID NOT NULL
        REFERENCES public.events(id) ON DELETE CASCADE,

    attendee_id UUID NOT NULL UNIQUE
        REFERENCES public.event_attendees(id) ON DELETE CASCADE,

    ticket_number TEXT NOT NULL UNIQUE,

    price_paid BIGINT NOT NULL DEFAULT 0
        CHECK (price_paid >= 0),

    currency TEXT NOT NULL DEFAULT 'VCOIN'
        CHECK (currency = 'VCOIN'),

    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    checked_in_at TIMESTAMPTZ,
    checked_in_by UUID REFERENCES public.profiles(id)
);

CREATE INDEX IF NOT EXISTS event_tickets_event_idx
ON public.event_tickets(event_id);

-- =========================================================
-- Invitations
-- =========================================================

CREATE TABLE IF NOT EXISTS public.event_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    event_id UUID NOT NULL
        REFERENCES public.events(id) ON DELETE CASCADE,

    invited_user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    invited_by UUID NOT NULL
        REFERENCES public.profiles(id),

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),

    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '14 days'),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (event_id, invited_user_id),

    CONSTRAINT event_invitation_expiry
        CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS event_invitations_user_idx
ON public.event_invitations(invited_user_id, status);

-- =========================================================
-- Helpers
-- =========================================================

CREATE OR REPLACE FUNCTION public.can_manage_event(
    target_event UUID,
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
        FROM public.events e
        WHERE e.id = target_event
          AND (
              e.creator_id = target_user
              OR EXISTS (
                  SELECT 1
                  FROM public.event_coorganizers ec
                  WHERE ec.event_id = e.id
                    AND ec.user_id = target_user
              )
          )
    );
$$;

REVOKE ALL ON FUNCTION public.can_manage_event(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_manage_event(UUID, UUID) TO authenticated;

-- =========================================================
-- Secure free-event registration
-- Paid registrations must use a separate atomic payment
-- operation. This function never debits V-Coins.
-- =========================================================

CREATE OR REPLACE FUNCTION public.register_for_free_event(
    target_event UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    actor UUID := auth.uid();
    event_row public.events%ROWTYPE;
    attendee_id UUID;
    actor_status TEXT;
    current_count INTEGER;
BEGIN
    IF actor IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT status INTO actor_status
    FROM public.profiles
    WHERE id = actor;

    IF actor_status IS DISTINCT FROM 'active' THEN
        RAISE EXCEPTION 'Active account required';
    END IF;

    SELECT * INTO event_row
    FROM public.events
    WHERE id = target_event
    FOR UPDATE;

    IF NOT FOUND
       OR event_row.status <> 'published'
       OR event_row.visibility = 'invite_only' THEN
        RAISE EXCEPTION 'Event unavailable';
    END IF;

    IF event_row.is_paid THEN
        RAISE EXCEPTION 'Paid registration requires secure payment';
    END IF;

    IF event_row.starts_at <= NOW() THEN
        RAISE EXCEPTION 'Registration is closed';
    END IF;

    IF event_row.registration_deadline IS NOT NULL
       AND event_row.registration_deadline <= NOW() THEN
        RAISE EXCEPTION 'Registration deadline has passed';
    END IF;

    IF event_row.visibility = 'private'
       AND NOT EXISTS (
           SELECT 1
           FROM public.event_invitations ei
           WHERE ei.event_id = target_event
             AND ei.invited_user_id = actor
             AND ei.status = 'accepted'
       ) THEN
        RAISE EXCEPTION 'Invitation required';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.event_attendees ea
        WHERE ea.event_id = target_event
          AND ea.user_id = actor
          AND ea.registration_status IN ('confirmed', 'pending')
    ) THEN
        RAISE EXCEPTION 'Already registered';
    END IF;

    SELECT COUNT(*) INTO current_count
    FROM public.event_attendees
    WHERE event_id = target_event
      AND registration_status = 'confirmed';

    IF event_row.capacity IS NOT NULL
       AND current_count >= event_row.capacity THEN

        IF event_row.allow_waitlist THEN
            INSERT INTO public.event_attendees (
                event_id,
                user_id,
                registration_status,
                payment_status
            )
            VALUES (
                target_event,
                actor,
                'waitlisted',
                'not_required'
            )
            ON CONFLICT (event_id, user_id)
            DO UPDATE SET
                registration_status = 'waitlisted',
                cancelled_at = NULL
            RETURNING id INTO attendee_id;

            RETURN attendee_id;
        ELSE
            RAISE EXCEPTION 'Event is full';
        END IF;
    END IF;

    INSERT INTO public.event_attendees (
        event_id,
        user_id,
        registration_status,
        payment_status
    )
    VALUES (
        target_event,
        actor,
        'confirmed',
        'not_required'
    )
    ON CONFLICT (event_id, user_id)
    DO UPDATE SET
        registration_status = 'confirmed',
        cancelled_at = NULL
    RETURNING id INTO attendee_id;

    RETURN attendee_id;
END;
$$;

REVOKE ALL ON FUNCTION public.register_for_free_event(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_for_free_event(UUID) TO authenticated;

-- =========================================================
-- Row Level Security
-- =========================================================

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_coorganizers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "events_read_published"
ON public.events
FOR SELECT TO authenticated
USING (
    (
        status = 'published'
        AND visibility = 'public'
    )
    OR creator_id = (SELECT auth.uid())
    OR public.can_manage_event(id)
    OR EXISTS (
        SELECT 1
        FROM public.event_invitations ei
        WHERE ei.event_id = id
          AND ei.invited_user_id = (SELECT auth.uid())
          AND ei.status IN ('pending', 'accepted')
    )
);

CREATE POLICY "events_create_own"
ON public.events
FOR INSERT TO authenticated
WITH CHECK (creator_id = (SELECT auth.uid()));

CREATE POLICY "events_update_manager"
ON public.events
FOR UPDATE TO authenticated
USING (public.can_manage_event(id))
WITH CHECK (public.can_manage_event(id));

CREATE POLICY "events_delete_creator"
ON public.events
FOR DELETE TO authenticated
USING (creator_id = (SELECT auth.uid()));

CREATE POLICY "event_coorganizers_read"
ON public.event_coorganizers
FOR SELECT TO authenticated
USING (
    public.can_manage_event(event_id)
    OR EXISTS (
        SELECT 1
        FROM public.events e
        WHERE e.id = event_id
          AND e.status = 'published'
          AND e.visibility = 'public'
    )
);

CREATE POLICY "event_coorganizers_manage"
ON public.event_coorganizers
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.events e
        WHERE e.id = event_id
          AND e.creator_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.events e
        WHERE e.id = event_id
          AND e.creator_id = (SELECT auth.uid())
    )
);

CREATE POLICY "event_attendees_read"
ON public.event_attendees
FOR SELECT TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR public.can_manage_event(event_id)
);

CREATE POLICY "event_tickets_read"
ON public.event_tickets
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.event_attendees ea
        WHERE ea.id = attendee_id
          AND (
              ea.user_id = (SELECT auth.uid())
              OR public.can_manage_event(ea.event_id)
          )
    )
);

CREATE POLICY "event_invitations_read"
ON public.event_invitations
FOR SELECT TO authenticated
USING (
    invited_user_id = (SELECT auth.uid())
    OR invited_by = (SELECT auth.uid())
    OR public.can_manage_event(event_id)
);

CREATE POLICY "event_invitations_create_manager"
ON public.event_invitations
FOR INSERT TO authenticated
WITH CHECK (
    invited_by = (SELECT auth.uid())
    AND public.can_manage_event(event_id)
);

CREATE POLICY "event_invitations_update_recipient"
ON public.event_invitations
FOR UPDATE TO authenticated
USING (invited_user_id = (SELECT auth.uid()))
WITH CHECK (invited_user_id = (SELECT auth.uid()));

-- Updated timestamps.
CREATE TRIGGER events_updated_at
BEFORE UPDATE ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.events IS
'VICE CITY events with free and paid participation, location and recurrence support.';

COMMENT ON TABLE public.event_attendees IS
'Event registrations and payment states.';

COMMENT ON TABLE public.event_tickets IS
'Event tickets and check-in records.';

COMMENT ON TABLE public.event_invitations IS
'Invitations to private and invite-only events.';
