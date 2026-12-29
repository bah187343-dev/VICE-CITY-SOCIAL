-- =========================================================
-- VICE CITY SOCIAL
-- Migration 007 : Messaging security
-- =========================================================

-- Prevent users from joining conversations arbitrarily.
DROP POLICY IF EXISTS "conversation_members_join_self"
ON public.conversation_members;

-- Automatically add the creator as conversation owner.
CREATE OR REPLACE FUNCTION public.add_conversation_creator()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.conversation_members (
        conversation_id,
        user_id,
        member_role
    )
    VALUES (
        NEW.id,
        NEW.created_by,
        'owner'
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER conversation_creator_membership
AFTER INSERT ON public.conversations
FOR EACH ROW
EXECUTE FUNCTION public.add_conversation_creator();

-- Secure function for adding participants.
CREATE OR REPLACE FUNCTION public.add_conversation_member(
    target_conversation UUID,
    target_user UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    actor UUID := auth.uid();
    actor_role TEXT;
    conversation_kind TEXT;
    actor_status TEXT;
    target_status TEXT;
BEGIN
    IF actor IS NULL OR target_user IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT status INTO actor_status
    FROM public.profiles
    WHERE id = actor;

    SELECT status INTO target_status
    FROM public.profiles
    WHERE id = target_user;

    IF actor_status IS DISTINCT FROM 'active'
       OR target_status IS DISTINCT FROM 'active' THEN
        RAISE EXCEPTION 'Both accounts must be active';
    END IF;

    SELECT c.conversation_type, cm.member_role
    INTO conversation_kind, actor_role
    FROM public.conversations c
    JOIN public.conversation_members cm
      ON cm.conversation_id = c.id
    WHERE c.id = target_conversation
      AND cm.user_id = actor;

    IF actor_role IS NULL OR actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'Only conversation owners or admins can add members';
    END IF;

    IF conversation_kind = 'direct' THEN
        RAISE EXCEPTION 'Direct conversations cannot accept additional members';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.user_blocks b
        WHERE (b.blocker_id = actor AND b.blocked_id = target_user)
           OR (b.blocker_id = target_user AND b.blocked_id = actor)
    ) THEN
        RAISE EXCEPTION 'Membership is unavailable due to a block';
    END IF;

    INSERT INTO public.conversation_members (
        conversation_id,
        user_id,
        member_role
    )
    VALUES (
        target_conversation,
        target_user,
        'member'
    )
    ON CONFLICT (conversation_id, user_id) DO NOTHING;

    RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.add_conversation_member(UUID, UUID)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.add_conversation_member(UUID, UUID)
TO authenticated;

COMMENT ON FUNCTION public.add_conversation_member(UUID, UUID)
IS 'Adds an active user to a group conversation after checking administrator permissions and blocks.';
