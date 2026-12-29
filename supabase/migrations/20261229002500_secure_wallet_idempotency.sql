-- =========================================================
-- VICE CITY SOCIAL
-- Migration 025 : Secure wallet idempotency
-- =========================================================

CREATE OR REPLACE FUNCTION public.apply_wallet_transaction(
    target_user UUID,
    target_type TEXT,
    delta_purchased BIGINT DEFAULT 0,
    delta_earned BIGINT DEFAULT 0,
    delta_reserved_purchased BIGINT DEFAULT 0,
    delta_reserved_earned BIGINT DEFAULT 0,
    target_idempotency_key TEXT DEFAULT NULL,
    target_reference_type TEXT DEFAULT NULL,
    target_reference_id UUID DEFAULT NULL,
    target_description TEXT DEFAULT NULL,
    target_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    wallet_row public.wallets%ROWTYPE;
    existing_transaction public.wallet_transactions%ROWTYPE;
    transaction_id UUID;
BEGIN
    IF COALESCE(auth.role(), '') <> 'service_role' THEN
        RAISE EXCEPTION 'Trusted server operation required';
    END IF;

    IF target_user IS NULL THEN
        RAISE EXCEPTION 'Target user is required';
    END IF;

    IF target_idempotency_key IS NULL
       OR char_length(target_idempotency_key) NOT BETWEEN 8 AND 200 THEN
        RAISE EXCEPTION 'Valid idempotency key required';
    END IF;

    IF target_type IS NULL OR target_type NOT IN (
        'purchase',
        'activity_reward',
        'creator_reward',
        'debit',
        'reservation',
        'reservation_capture',
        'reservation_release',
        'refund',
        'admin_adjustment',
        'expiry'
    ) THEN
        RAISE EXCEPTION 'Invalid transaction type';
    END IF;

    IF delta_purchased = 0
       AND delta_earned = 0
       AND delta_reserved_purchased = 0
       AND delta_reserved_earned = 0 THEN
        RAISE EXCEPTION 'Transaction cannot be empty';
    END IF;

    IF target_metadata IS NULL
       OR jsonb_typeof(target_metadata) <> 'object' THEN
        RAISE EXCEPTION 'Metadata must be a JSON object';
    END IF;

    -- Serialize operations using the same idempotency key.
    PERFORM pg_advisory_xact_lock(
        hashtextextended(target_idempotency_key, 0)
    );

    -- Check whether this exact operation already exists.
    SELECT *
    INTO existing_transaction
    FROM public.wallet_transactions
    WHERE idempotency_key = target_idempotency_key;

    IF FOUND THEN
        IF existing_transaction.user_id IS DISTINCT FROM target_user
           OR existing_transaction.transaction_type IS DISTINCT FROM target_type
           OR existing_transaction.purchased_delta IS DISTINCT FROM delta_purchased
           OR existing_transaction.earned_delta IS DISTINCT FROM delta_earned
           OR existing_transaction.reserved_purchased_delta IS DISTINCT FROM delta_reserved_purchased
           OR existing_transaction.reserved_earned_delta IS DISTINCT FROM delta_reserved_earned
           OR existing_transaction.reference_type IS DISTINCT FROM target_reference_type
           OR existing_transaction.reference_id IS DISTINCT FROM target_reference_id
           OR existing_transaction.description IS DISTINCT FROM target_description
           OR existing_transaction.metadata IS DISTINCT FROM target_metadata
        THEN
            RAISE EXCEPTION 'Idempotency key reused with different transaction parameters';
        END IF;

        RETURN existing_transaction.id;
    END IF;

    -- Create wallet if necessary.
    INSERT INTO public.wallets(user_id)
    VALUES (target_user)
    ON CONFLICT (user_id) DO NOTHING;

    -- Lock wallet while updating balances.
    SELECT *
    INTO wallet_row
    FROM public.wallets
    WHERE user_id = target_user
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Wallet could not be found or created';
    END IF;

    -- Prevent negative balances.
    IF wallet_row.purchased_balance + delta_purchased < 0
       OR wallet_row.earned_balance + delta_earned < 0
       OR wallet_row.reserved_purchased + delta_reserved_purchased < 0
       OR wallet_row.reserved_earned + delta_reserved_earned < 0 THEN
        RAISE EXCEPTION 'Insufficient wallet balance';
    END IF;

    -- Record immutable ledger entry.
    INSERT INTO public.wallet_transactions (
        wallet_id,
        user_id,
        transaction_type,
        purchased_delta,
        earned_delta,
        reserved_purchased_delta,
        reserved_earned_delta,
        reference_type,
        reference_id,
        idempotency_key,
        description,
        metadata
    )
    VALUES (
        wallet_row.id,
        target_user,
        target_type,
        delta_purchased,
        delta_earned,
        delta_reserved_purchased,
        delta_reserved_earned,
        target_reference_type,
        target_reference_id,
        target_idempotency_key,
        target_description,
        target_metadata
    )
    RETURNING id INTO transaction_id;

    -- Update balances atomically with the ledger entry.
    UPDATE public.wallets
    SET
        purchased_balance = purchased_balance + delta_purchased,
        earned_balance = earned_balance + delta_earned,
        reserved_purchased = reserved_purchased + delta_reserved_purchased,
        reserved_earned = reserved_earned + delta_reserved_earned,
        updated_at = NOW()
    WHERE id = wallet_row.id;

    RETURN transaction_id;
END;
$$;

REVOKE ALL ON FUNCTION public.apply_wallet_transaction(
    UUID, TEXT, BIGINT, BIGINT, BIGINT, BIGINT,
    TEXT, TEXT, UUID, TEXT, JSONB
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.apply_wallet_transaction(
    UUID, TEXT, BIGINT, BIGINT, BIGINT, BIGINT,
    TEXT, TEXT, UUID, TEXT, JSONB
) TO service_role;

COMMENT ON FUNCTION public.apply_wallet_transaction(
    UUID, TEXT, BIGINT, BIGINT, BIGINT, BIGINT,
    TEXT, TEXT, UUID, TEXT, JSONB
) IS
'Atomic server-only wallet operation with serialized idempotency, parameter validation and balance protection.';
