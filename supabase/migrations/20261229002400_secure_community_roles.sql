-- =========================================================
-- VICE CITY SOCIAL
-- Migration 024 : Secure community member roles
-- =========================================================

-- Remove unrestricted direct member updates.
DROP POLICY IF EXISTS "community_members_update_admin"
ON public.community_members;

-- Prevent users from changing their own membership role,
-- membership status, or community assignment through
-- ordinary authenticated updates.
CREATE OR REPLACE FUNCTION public.protect_community_member_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF auth.uid() IS NOT NULL THEN
        IF NEW.community_id IS DISTINCT FROM OLD.community_id
           OR NEW.user_id IS DISTINCT FROM OLD.user_id
           OR NEW.member_role IS DISTINCT FROM OLD.member_role
           OR NEW.membership_status IS DISTINCT FROM OLD.membership_status
        THEN
            RAISE EXCEPTION 'Membership changes require an authorized server operation.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_community_member_fields_trigger
ON public.community_members;

CREATE TRIGGER protect_community_member_fields_trigger
BEFORE UPDATE ON public.community_members
FOR EACH ROW
EXECUTE FUNCTION public.protect_community_member_fields();

REVOKE ALL ON FUNCTION public.protect_community_member_fields()
FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION public.protect_community_member_fields() IS
'Prevents direct client modification of community membership roles and status.';
