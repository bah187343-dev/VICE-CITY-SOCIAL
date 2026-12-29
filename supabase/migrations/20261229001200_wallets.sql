-- =========================================================
-- VICE CITY SOCIAL
-- Migration 012 : V-Coins Wallet
-- =========================================================

-- =========================================================
-- Wallet accounts
-- =========================================================

CREATE TABLE IF NOT EXISTS public.wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    purchased_balance BIGINT NOT NULL DEFAULT 0,
    earned_balance BIGINT NOT NULL DEFAULT 0,

    reserved_purchased BIGINT NOT NULL DEFAULT 0,
    reserved_earned BIGINT NOT NULL DEFAULT 0,

    currency TEXT NOT NULL DEFAULT 'VCOIN'
        CHECK (currency = 'VCOIN'),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (purchased_balance >= 0),
    CHECK (earned_balance >= 0),
    CHECK (reserved_purchased >= 0),
    CHECK (reserved_earned >= 0)
);

CREATE INDEX IF NOT EXISTS wallets_user_idx
ON public.wallets(user_id);

-- =========================================================
-- Immutable financial ledger
-- =========================================================

CREATE TABLE IF NOT EXISTS public.wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    wallet_id UUID NOT NULL
        REFERENCES public.wallets(id),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id),

    transaction_type TEXT NOT NULL CHECK (
        transaction_type IN (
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
        )
    ),

    purchased_delta BIGINT NOT NULL DEFAULT 0,
    earned_delta BIGINT NOT NULL DEFAULT 0,

    reserved_purchased_delta BIGINT NOT NULL DEFAULT 0,
    reserved_earned_delta BIGINT NOT NULL DEFAULT 0,

    reference_type TEXT,
    reference_id UUID,

    idempotency_key TEXT NOT NULL UNIQUE,

    description TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT wallet_transaction_nonzero
        CHECK (
            purchased_delta <> 0
            OR earned_delta <> 0
            OR reserved_purchased_delta <> 0
            OR reserved_earned_delta <> 0
        ),

    CONSTRAINT wallet_transaction_metadata_object
        CHECK (jsonb_typeof(metadata) = 'object'),

    CONSTRAINT wallet_transaction_description_length
        CHECK (description IS NULL OR char_length(description) <= 500)
);

CREATE INDEX IF NOT EXISTS wallet_transactions_user_idx
ON public.wallet_transactions(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS wallet_transactions_wallet_idx
ON public.wallet_transactions(wallet_id, created_at DESC);

CREATE INDEX IF NOT EXISTS wallet_transactions_reference_idx
ON public.wallet_transactions(reference_type, reference_id);

-- =========================================================
-- Automatically create wallets for new profiles
-- =========================================================

CREATE OR REPLACE FUNCTION public.create_user_wallet()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.wallets(user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$;

CREATE TRIGGER profile_create_wallet
AFTER INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.create_user_wallet();

INSERT INTO public.wallets(user_id)
SELECT id FROM public.profiles
ON CONFLICT (user_id) DO NOTHING;

-- =========================================================
-- Atomic wallet operation
-- Only trusted server-side code may execute this function.
-- All balance changes and ledger entries happen together.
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

    IF target_type NOT IN (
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

    INSERT INTO public.wallets(user_id)
    VALUES (target_user)
    ON CONFLICT (user_id) DO NOTHING;

    SELECT *
    INTO wallet_row
    FROM public.wallets
    WHERE user_id = target_user
    FOR UPDATE;

    SELECT id INTO transaction_id
    FROM public.wallet_transactions
    WHERE idempotency_key = target_idempotency_key;

    IF transaction_id IS NOT NULL THEN
        RETURN transaction_id;
    END IF;

    IF wallet_row.purchased_balance + delta_purchased < 0
       OR wallet_row.earned_balance + delta_earned < 0
       OR wallet_row.reserved_purchased + delta_reserved_purchased < 0
       OR wallet_row.reserved_earned + delta_reserved_earned < 0 THEN
        RAISE EXCEPTION 'Insufficient wallet balance';
    END IF;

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

-- =========================================================
-- Protect ledger from modification
-- =========================================================

CREATE OR REPLACE FUNCTION public.prevent_wallet_ledger_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'Wallet ledger entries are immutable';
END;
$$;

CREATE TRIGGER wallet_transactions_immutable
BEFORE UPDATE OR DELETE ON public.wallet_transactions
FOR EACH ROW
EXECUTE FUNCTION public.prevent_wallet_ledger_mutation();

-- =========================================================
-- Row Level Security
-- =========================================================

ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "wallet_read_own"
ON public.wallets
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "wallet_transactions_read_own"
ON public.wallet_transactions
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- No direct user INSERT, UPDATE or DELETE policies.
-- All financial mutations must pass through trusted server code.

COMMENT ON TABLE public.wallets IS
'VICE CITY wallet balances, separating purchased, earned and reserved V-Coins.';

COMMENT ON TABLE public.wallet_transactions IS
'Immutable and auditable ledger of all V-Coins movements.';

COMMENT ON FUNCTION public.apply_wallet_transaction(
    UUID, TEXT, BIGINT, BIGINT, BIGINT, BIGINT,
    TEXT, TEXT, UUID, TEXT, JSONB
) IS
'Atomic server-only wallet operation with idempotency and balance protection.';
