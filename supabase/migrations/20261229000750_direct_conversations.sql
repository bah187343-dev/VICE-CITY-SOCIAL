-- =========================================================
-- VICE CITY SOCIAL
-- Migration 008 : Secure direct conversations
-- =========================================================

CREATE OR REPLACE FUNCTION public.get_or_create_direct_conversation(
    target_user UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    actor UUID := auth.uid();
    actor_status TEXT;
    target_status TEXT;
    existing_conversation UUID;
    new_conversation UUID;
    lock_key BIGINT;
BEGIN
    IF actor IS NULL OR target_user IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF actor = target_user THEN
        RAISE EXCEPTION 'Cannot create a conversation with yourself';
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

    lock_key := hashtextextended(
        LEAST(actor::TEXT, target_user::TEXT)
        || ':'
        || GREATEST(actor::TEXT, target_user::TEXT),
        0
    );

    PERFORM pg_advisory_xact_lock(lock_key);

    IF EXISTS (
        SELECT 1
        FROM public.user_blocks b
        WHERE (b.blocker_id = actor AND b.blocked_id = target_user)
           OR (b.blocker_id = target_user AND b.blocked_id = actor)
    ) THEN
        RAISE EXCEPTION 'Cannot create conversation because of a block';
    END IF;

    SELECT c.id
    INTO existing_conversation
    FROM public.conversations c
    JOIN public.conversation_members actor_member
      ON actor_member.conversation_id = c.id
     AND actor_member.user_id = actor
    JOIN public.conversation_members target_member
      ON target_member.conversation_id = c.id
     AND target_member.user_id = target_user
    WHERE c.conversation_type = 'direct'
      AND (
          SELECT COUNT(*)
          FROM public.conversation_members cm
          WHERE cm.conversation_id = c.id
      ) = 2
    ORDER BY c.created_at ASC
    LIMIT 1;

    IF existing_conversation IS NOT NULL THEN
        RETURN existing_conversation;
    END IF;

    INSERT INTO public.conversations (
        conversation_type,
        created_by
    )
    VALUES (
        'direct',
        actor
    )
    RETURNING id INTO new_conversation;

    INSERT INTO public.conversation_members (
        conversation_id,
        user_id,
        member_role
    )
    VALUES (
        new_conversation,
        target_user,
        'member'
    );

    RETURN new_conversation;
END;
$$;

REVOKE ALL ON FUNCTION
public.get_or_create_direct_conversation(UUID)
FROM PUBLIC;

REVOKE ALL ON FUNCTION
public.get_or_create_direct_conversation(UUID)
FROM anon;

GRANT EXECUTE ON FUNCTION
public.get_or_create_direct_conversation(UUID)
TO authenticated;

COMMENT ON FUNCTION public.get_or_create_direct_conversation(UUID)
IS 'Securely creates or reuses a direct conversation between two active users, checking blocks and preventing duplicates.';