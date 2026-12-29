-- =========================================================
-- VICE CITY SOCIAL
-- Migration 009 : Communities and Groups
-- =========================================================

CREATE TABLE IF NOT EXISTS public.communities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,

    avatar_url TEXT,
    cover_url TEXT,

    owner_id UUID NOT NULL REFERENCES public.profiles(id),

    visibility TEXT NOT NULL DEFAULT 'public'
        CHECK (visibility IN ('public', 'private', 'secret')),

    membership_type TEXT NOT NULL DEFAULT 'free'
        CHECK (membership_type IN ('free', 'paid')),

    membership_price BIGINT NOT NULL DEFAULT 0
        CHECK (membership_price >= 0),

    currency TEXT NOT NULL DEFAULT 'VCOIN'
        CHECK (currency = 'VCOIN'),

    requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
    allow_member_posts BOOLEAN NOT NULL DEFAULT TRUE,

    max_members INTEGER
        CHECK (max_members IS NULL OR max_members > 0),

    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT community_name_length
        CHECK (char_length(name) BETWEEN 2 AND 80),

    CONSTRAINT community_description_length
        CHECK (description IS NULL OR char_length(description) <= 3000),

    CONSTRAINT paid_community_price CHECK (
        (membership_type = 'free' AND membership_price = 0)
        OR
        (membership_type = 'paid' AND membership_price > 0)
    )
);

CREATE INDEX IF NOT EXISTS communities_owner_idx
ON public.communities(owner_id);

CREATE INDEX IF NOT EXISTS communities_visibility_idx
ON public.communities(visibility, is_active);

CREATE TABLE IF NOT EXISTS public.community_members (
    community_id UUID NOT NULL
        REFERENCES public.communities(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    member_role TEXT NOT NULL DEFAULT 'member'
        CHECK (member_role IN ('owner', 'admin', 'moderator', 'member')),

    membership_status TEXT NOT NULL DEFAULT 'active'
        CHECK (membership_status IN ('active', 'suspended')),

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (community_id, user_id)
);

CREATE INDEX IF NOT EXISTS community_members_user_idx
ON public.community_members(user_id);

CREATE INDEX IF NOT EXISTS community_members_role_idx
ON public.community_members(community_id, member_role);

CREATE TABLE IF NOT EXISTS public.community_join_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    community_id UUID NOT NULL
        REFERENCES public.communities(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    message TEXT,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),

    reviewed_by UUID REFERENCES public.profiles(id),
    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT community_request_message_length
        CHECK (message IS NULL OR char_length(message) <= 1000)
);

CREATE UNIQUE INDEX IF NOT EXISTS community_one_pending_request
ON public.community_join_requests(community_id, user_id)
WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS public.community_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    community_id UUID NOT NULL
        REFERENCES public.communities(id) ON DELETE CASCADE,

    invited_user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    invited_by UUID NOT NULL
        REFERENCES public.profiles(id),

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),

    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT community_invitation_expiry
        CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS community_invitations_user_idx
ON public.community_invitations(invited_user_id, status);

-- =========================================================
-- Helper functions
-- =========================================================

CREATE OR REPLACE FUNCTION public.is_community_member(
    target_community UUID,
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
        FROM public.community_members cm
        WHERE cm.community_id = target_community
          AND cm.user_id = target_user
          AND cm.membership_status = 'active'
    );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_community(
    target_community UUID,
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
        FROM public.community_members cm
        WHERE cm.community_id = target_community
          AND cm.user_id = target_user
          AND cm.membership_status = 'active'
          AND cm.member_role IN ('owner', 'admin')
    );
$$;

REVOKE ALL ON FUNCTION public.is_community_member(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_manage_community(UUID, UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_community_member(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_community(UUID, UUID) TO authenticated;

-- Automatically make the creator the owner.
CREATE OR REPLACE FUNCTION public.add_community_owner()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.community_members (
        community_id,
        user_id,
        member_role
    )
    VALUES (NEW.id, NEW.owner_id, 'owner');

    RETURN NEW;
END;
$$;

CREATE TRIGGER community_owner_membership
AFTER INSERT ON public.communities
FOR EACH ROW
EXECUTE FUNCTION public.add_community_owner();

-- =========================================================
-- Join request
-- Free communities only. Paid membership must use a
-- server-controlled V-Coins payment operation.
-- =========================================================

CREATE OR REPLACE FUNCTION public.request_community_join(
    target_community UUID,
    request_message TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    actor UUID := auth.uid();
    community_row public.communities%ROWTYPE;
    request_id UUID;
    actor_status TEXT;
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

    SELECT * INTO community_row
    FROM public.communities
    WHERE id = target_community
      AND is_active = TRUE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Community unavailable';
    END IF;

    IF community_row.visibility = 'secret' THEN
        RAISE EXCEPTION 'Secret communities require an invitation';
    END IF;

    IF community_row.membership_type = 'paid' THEN
        RAISE EXCEPTION 'Paid membership must be purchased securely';
    END IF;

    IF public.is_community_member(target_community, actor) THEN
        RAISE EXCEPTION 'Already a member';
    END IF;

    IF community_row.max_members IS NOT NULL
       AND (
           SELECT COUNT(*)
           FROM public.community_members
           WHERE community_id = target_community
             AND membership_status = 'active'
       ) >= community_row.max_members THEN
        RAISE EXCEPTION 'Community is full';
    END IF;

    IF community_row.requires_approval THEN
        INSERT INTO public.community_join_requests (
            community_id,
            user_id,
            message
        )
        VALUES (
            target_community,
            actor,
            request_message
        )
        ON CONFLICT (community_id, user_id)
        WHERE status = 'pending'
        DO UPDATE SET
            message = EXCLUDED.message
        RETURNING id INTO request_id;

        RETURN request_id;
    END IF;

    INSERT INTO public.community_members (
        community_id,
        user_id,
        member_role
    )
    VALUES (
        target_community,
        actor,
        'member'
    )
    ON CONFLICT (community_id, user_id) DO NOTHING;

    RETURN NULL;
END;
$$;

-- Approve or reject a pending join request.
CREATE OR REPLACE FUNCTION public.review_community_join_request(
    target_request UUID,
    approve BOOLEAN
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    actor UUID := auth.uid();
    request_row public.community_join_requests%ROWTYPE;
    community_row public.communities%ROWTYPE;
BEGIN
    IF actor IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT * INTO request_row
    FROM public.community_join_requests
    WHERE id = target_request
    FOR UPDATE;

    IF NOT FOUND OR request_row.status <> 'pending' THEN
        RAISE EXCEPTION 'Pending request not found';
    END IF;

    IF NOT public.can_manage_community(request_row.community_id, actor) THEN
        RAISE EXCEPTION 'Community administrator required';
    END IF;

    SELECT * INTO community_row
    FROM public.communities
    WHERE id = request_row.community_id
    FOR UPDATE;

    IF approve THEN
        IF community_row.membership_type <> 'free' THEN
            RAISE EXCEPTION 'Paid membership requires payment';
        END IF;

        IF community_row.max_members IS NOT NULL
           AND (
               SELECT COUNT(*)
               FROM public.community_members
               WHERE community_id = request_row.community_id
                 AND membership_status = 'active'
           ) >= community_row.max_members THEN
            RAISE EXCEPTION 'Community is full';
        END IF;

        INSERT INTO public.community_members (
            community_id,
            user_id,
            member_role
        )
        VALUES (
            request_row.community_id,
            request_row.user_id,
            'member'
        )
        ON CONFLICT (community_id, user_id)
        DO UPDATE SET membership_status = 'active';
    END IF;

    UPDATE public.community_join_requests
    SET
        status = CASE WHEN approve THEN 'approved' ELSE 'rejected' END,
        reviewed_by = actor,
        reviewed_at = NOW()
    WHERE id = target_request;

    RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.request_community_join(UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.review_community_join_request(UUID, BOOLEAN) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.request_community_join(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_community_join_request(UUID, BOOLEAN) TO authenticated;

-- =========================================================
-- Row Level Security
-- =========================================================

ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "communities_read_visible"
ON public.communities
FOR SELECT TO authenticated
USING (
    is_active = TRUE
    AND (
        visibility = 'public'
        OR owner_id = (SELECT auth.uid())
        OR public.is_community_member(id)
    )
);

CREATE POLICY "communities_create_own"
ON public.communities
FOR INSERT TO authenticated
WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY "communities_update_admin"
ON public.communities
FOR UPDATE TO authenticated
USING (public.can_manage_community(id))
WITH CHECK (public.can_manage_community(id));

CREATE POLICY "communities_delete_owner"
ON public.communities
FOR DELETE TO authenticated
USING (
    owner_id = (SELECT auth.uid())
);

CREATE POLICY "community_members_read"
ON public.community_members
FOR SELECT TO authenticated
USING (
    public.is_community_member(community_id)
    OR EXISTS (
        SELECT 1 FROM public.communities c
        WHERE c.id = community_id
          AND c.visibility = 'public'
          AND c.is_active = TRUE
    )
);

CREATE POLICY "community_members_update_admin"
ON public.community_members
FOR UPDATE TO authenticated
USING (public.can_manage_community(community_id))
WITH CHECK (public.can_manage_community(community_id));

CREATE POLICY "community_members_delete_admin_or_self"
ON public.community_members
FOR DELETE TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR public.can_manage_community(community_id)
);

CREATE POLICY "community_requests_read"
ON public.community_join_requests
FOR SELECT TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR public.can_manage_community(community_id)
);

CREATE POLICY "community_requests_cancel_own"
ON public.community_join_requests
FOR DELETE TO authenticated
USING (
    user_id = (SELECT auth.uid())
    AND status = 'pending'
);

CREATE POLICY "community_invitations_read"
ON public.community_invitations
FOR SELECT TO authenticated
USING (
    invited_user_id = (SELECT auth.uid())
    OR invited_by = (SELECT auth.uid())
    OR public.can_manage_community(community_id)
);

CREATE POLICY "community_invitations_create_admin"
ON public.community_invitations
FOR INSERT TO authenticated
WITH CHECK (
    invited_by = (SELECT auth.uid())
    AND public.can_manage_community(community_id)
);

CREATE POLICY "community_invitations_update_recipient"
ON public.community_invitations
FOR UPDATE TO authenticated
USING (invited_user_id = (SELECT auth.uid()))
WITH CHECK (invited_user_id = (SELECT auth.uid()));

-- Updated timestamps.
CREATE TRIGGER communities_updated_at
BEFORE UPDATE ON public.communities
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.communities IS
'Public, private and secret VICE CITY communities.';

COMMENT ON TABLE public.community_members IS
'Community members and their roles.';

COMMENT ON TABLE public.community_join_requests IS
'Requests to join communities requiring approval.';

COMMENT ON TABLE public.community_invitations IS
'Invitations to join private and secret communities.';
