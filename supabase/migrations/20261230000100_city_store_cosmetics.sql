-- =========================================================
-- VICE CITY SOCIAL
-- CITY Store Cosmetics
-- Secure catalog, inventory, purchases and equipment
-- =========================================================

-- =========================================================
-- 1. STORE CATALOG
-- =========================================================

CREATE TABLE IF NOT EXISTS public.city_store_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    item_type TEXT NOT NULL CHECK (
        item_type IN ('cover', 'avatar_frame', 'badge', 'theme', 'effect')
    ),
    name TEXT NOT NULL,
    description TEXT,
    asset_url TEXT,
    preview_url TEXT,
    price_vcoins BIGINT NOT NULL DEFAULT 0 CHECK (price_vcoins >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (char_length(slug) BETWEEN 2 AND 100),
    CHECK (char_length(name) BETWEEN 2 AND 120),
    CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS city_store_items_catalog_idx
ON public.city_store_items(is_active, item_type, display_order);

CREATE INDEX IF NOT EXISTS city_store_items_featured_idx
ON public.city_store_items(is_featured, is_active);

CREATE UNIQUE INDEX IF NOT EXISTS city_store_one_default_cover_idx
ON public.city_store_items(item_type)
WHERE item_type = 'cover' AND is_default = TRUE;


-- =========================================================
-- 2. USER INVENTORY
-- =========================================================

CREATE TABLE IF NOT EXISTS public.city_store_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.city_store_items(id),
    acquisition_type TEXT NOT NULL CHECK (
        acquisition_type IN ('free', 'purchase', 'admin_grant')
    ),
    acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, item_id),
    UNIQUE (id, user_id)
);

CREATE INDEX IF NOT EXISTS city_store_inventory_user_idx
ON public.city_store_inventory(user_id, acquired_at DESC);


-- =========================================================
-- 3. EQUIPPED ITEMS
-- =========================================================

CREATE TABLE IF NOT EXISTS public.city_store_equipped (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    slot TEXT NOT NULL CHECK (
        slot IN ('cover', 'avatar_frame', 'badge', 'theme', 'effect')
    ),
    inventory_id UUID NOT NULL,
    equipped_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (user_id, slot),
    UNIQUE (inventory_id),

    CONSTRAINT city_store_equipped_owned_item
        FOREIGN KEY (inventory_id, user_id)
        REFERENCES public.city_store_inventory(id, user_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS city_store_equipped_user_idx
ON public.city_store_equipped(user_id);


-- =========================================================
-- 4. DEFAULT FREE COVER
-- =========================================================

INSERT INTO public.city_store_items (
    slug, item_type, name, description,
    price_vcoins, is_active, is_featured,
    is_default, display_order, metadata
)
VALUES (
    'city-default-cover',
    'cover',
    'CITY Original',
    'The free original cover available to every CITY member.',
    0,
    TRUE,
    FALSE,
    TRUE,
    0,
    '{"background":"linear-gradient(120deg,#10264a,#1d4ed8,#172033)","style":"default"}'::JSONB
)
ON CONFLICT (slug) DO UPDATE SET
    item_type = EXCLUDED.item_type,
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    price_vcoins = 0,
    is_active = TRUE,
    is_default = TRUE,
    metadata = EXCLUDED.metadata,
    updated_at = NOW();


-- =========================================================
-- 5. ADMIN PERMISSION
-- =========================================================

CREATE OR REPLACE FUNCTION public.is_city_store_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_roles
        WHERE user_id = auth.uid()
          AND role = 'admin'
          AND is_active = TRUE
    );
$$;

REVOKE ALL ON FUNCTION public.is_city_store_admin()
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_city_store_admin()
TO authenticated;


-- =========================================================
-- 6. DEFAULT COVER ASSIGNMENT
-- =========================================================

CREATE OR REPLACE FUNCTION public.assign_city_default_cover()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    default_item_id UUID;
    inventory_item_id UUID;
BEGIN
    SELECT id INTO default_item_id
    FROM public.city_store_items
    WHERE slug = 'city-default-cover';

    IF default_item_id IS NULL THEN
        RAISE EXCEPTION 'CITY default cover is missing';
    END IF;

    INSERT INTO public.city_store_inventory (
        user_id, item_id, acquisition_type
    )
    VALUES (NEW.id, default_item_id, 'free')
    ON CONFLICT (user_id, item_id) DO NOTHING;

    SELECT id INTO inventory_item_id
    FROM public.city_store_inventory
    WHERE user_id = NEW.id
      AND item_id = default_item_id;

    INSERT INTO public.city_store_equipped (
        user_id, slot, inventory_id
    )
    VALUES (NEW.id, 'cover', inventory_item_id)
    ON CONFLICT (user_id, slot) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profile_assign_city_default_cover
ON public.profiles;

CREATE TRIGGER profile_assign_city_default_cover
AFTER INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.assign_city_default_cover();


-- Existing accounts receive the free cover.
INSERT INTO public.city_store_inventory (
    user_id, item_id, acquisition_type
)
SELECT p.id, i.id, 'free'
FROM public.profiles p
CROSS JOIN public.city_store_items i
WHERE i.slug = 'city-default-cover'
ON CONFLICT (user_id, item_id) DO NOTHING;

-- Equip it only if the user has no cover equipped.
INSERT INTO public.city_store_equipped (
    user_id, slot, inventory_id
)
SELECT inv.user_id, 'cover', inv.id
FROM public.city_store_inventory inv
JOIN public.city_store_items item ON item.id = inv.item_id
WHERE item.slug = 'city-default-cover'
  AND NOT EXISTS (
      SELECT 1
      FROM public.city_store_equipped e
      WHERE e.user_id = inv.user_id
        AND e.slot = 'cover'
  )
ON CONFLICT (user_id, slot) DO NOTHING;


-- =========================================================
-- 7. SECURE SERVER-ONLY PURCHASE
-- =========================================================

CREATE OR REPLACE FUNCTION public.purchase_city_store_item(
    target_user UUID,
    target_item_id UUID,
    target_idempotency_key TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    item_row public.city_store_items%ROWTYPE;
    wallet_row public.wallets%ROWTYPE;
    existing_transaction public.wallet_transactions%ROWTYPE;

    inventory_item_id UUID;
    wallet_key TEXT;

    purchased_to_spend BIGINT := 0;
    earned_to_spend BIGINT := 0;
    remaining_price BIGINT := 0;
BEGIN
    IF COALESCE(auth.role(), '') <> 'service_role' THEN
        RAISE EXCEPTION 'Trusted server operation required';
    END IF;

    IF target_user IS NULL OR target_item_id IS NULL THEN
        RAISE EXCEPTION 'User and item are required';
    END IF;

    IF target_idempotency_key IS NULL
       OR char_length(target_idempotency_key) NOT BETWEEN 8 AND 120 THEN
        RAISE EXCEPTION 'Valid idempotency key required';
    END IF;

    wallet_key := 'city-store:' || target_user::TEXT || ':' || target_idempotency_key;

    -- Serialize repeated requests using the same key.
    PERFORM pg_advisory_xact_lock(hashtextextended(wallet_key, 0));

    -- An already completed purchase must never debit again.
    SELECT * INTO existing_transaction
    FROM public.wallet_transactions
    WHERE idempotency_key = wallet_key;

    IF FOUND THEN
        IF existing_transaction.user_id IS DISTINCT FROM target_user
           OR existing_transaction.transaction_type IS DISTINCT FROM 'debit'
           OR existing_transaction.reference_type IS DISTINCT FROM 'city_store_purchase'
           OR existing_transaction.metadata->>'item_id' IS DISTINCT FROM target_item_id::TEXT
           OR existing_transaction.reference_id IS NULL THEN
            RAISE EXCEPTION 'Idempotency key reused with different parameters';
        END IF;

        RETURN existing_transaction.reference_id;
    END IF;

    SELECT * INTO item_row
    FROM public.city_store_items
    WHERE id = target_item_id
      AND is_active = TRUE
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Store item is unavailable';
    END IF;

    -- An owned item cannot be purchased a second time.
    SELECT id INTO inventory_item_id
    FROM public.city_store_inventory
    WHERE user_id = target_user
      AND item_id = target_item_id;

    IF inventory_item_id IS NOT NULL THEN
        RETURN inventory_item_id;
    END IF;

    -- Free item claim.
    IF item_row.price_vcoins = 0 THEN
        INSERT INTO public.city_store_inventory (
            user_id, item_id, acquisition_type
        )
        VALUES (target_user, target_item_id, 'free')
        ON CONFLICT (user_id, item_id) DO NOTHING
        RETURNING id INTO inventory_item_id;

        IF inventory_item_id IS NULL THEN
            SELECT id INTO inventory_item_id
            FROM public.city_store_inventory
            WHERE user_id = target_user
              AND item_id = target_item_id;
        END IF;

        RETURN inventory_item_id;
    END IF;

    -- Ensure wallet exists, then lock it.
    INSERT INTO public.wallets(user_id)
    VALUES (target_user)
    ON CONFLICT (user_id) DO NOTHING;

    SELECT * INTO wallet_row
    FROM public.wallets
    WHERE user_id = target_user
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Wallet not found';
    END IF;

    remaining_price := item_row.price_vcoins;

    -- Spend purchased coins first, excluding reserved balance.
    purchased_to_spend := LEAST(
        GREATEST(wallet_row.purchased_balance - wallet_row.reserved_purchased, 0),
        remaining_price
    );

    remaining_price := remaining_price - purchased_to_spend;

    -- Then spend earned coins, excluding reserved balance.
    earned_to_spend := LEAST(
        GREATEST(wallet_row.earned_balance - wallet_row.reserved_earned, 0),
        remaining_price
    );

    remaining_price := remaining_price - earned_to_spend;

    IF remaining_price > 0 THEN
        RAISE EXCEPTION 'Insufficient available V-Coins';
    END IF;

    -- Insert inventory first. Any later failure rolls this back too.
    INSERT INTO public.city_store_inventory (
        user_id, item_id, acquisition_type
    )
    VALUES (target_user, target_item_id, 'purchase')
    RETURNING id INTO inventory_item_id;

    -- Use the existing trusted wallet ledger function.
    PERFORM public.apply_wallet_transaction(
        target_user,
        'debit',
        -purchased_to_spend,
        -earned_to_spend,
        0,
        0,
        wallet_key,
        'city_store_purchase',
        inventory_item_id,
        'CITY Store cosmetic purchase',
        jsonb_build_object(
            'item_id', target_item_id,
            'item_slug', item_row.slug,
            'item_name', item_row.name,
            'price_vcoins', item_row.price_vcoins
        )
    );

    RETURN inventory_item_id;
END;
$$;

REVOKE ALL ON FUNCTION public.purchase_city_store_item(UUID, UUID, TEXT)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.purchase_city_store_item(UUID, UUID, TEXT)
TO service_role;


-- =========================================================
-- 8. EQUIP OWNED ITEM
-- =========================================================

CREATE OR REPLACE FUNCTION public.equip_city_store_item(
    target_inventory_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    current_user_id UUID;
    inventory_row public.city_store_inventory%ROWTYPE;
    item_row public.city_store_items%ROWTYPE;
    equipped_id UUID;
BEGIN
    current_user_id := auth.uid();

    IF current_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT * INTO inventory_row
    FROM public.city_store_inventory
    WHERE id = target_inventory_id
      AND user_id = current_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'This item is not in your inventory';
    END IF;

    SELECT * INTO item_row
    FROM public.city_store_items
    WHERE id = inventory_row.item_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Store item not found';
    END IF;

    INSERT INTO public.city_store_equipped (
        user_id, slot, inventory_id, equipped_at
    )
    VALUES (
        current_user_id, item_row.item_type, inventory_row.id, NOW()
    )
    ON CONFLICT (user_id, slot)
    DO UPDATE SET
        inventory_id = EXCLUDED.inventory_id,
        equipped_at = NOW()
    RETURNING id INTO equipped_id;

    RETURN equipped_id;
END;
$$;

REVOKE ALL ON FUNCTION public.equip_city_store_item(UUID)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.equip_city_store_item(UUID)
TO authenticated;


-- =========================================================
-- 9. UNEQUIP ITEM
-- =========================================================

CREATE OR REPLACE FUNCTION public.unequip_city_store_item(
    target_slot TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF target_slot NOT IN (
        'cover', 'avatar_frame', 'badge', 'theme', 'effect'
    ) THEN
        RAISE EXCEPTION 'Invalid cosmetic slot';
    END IF;

    IF target_slot = 'cover' THEN
        RAISE EXCEPTION 'A profile cover must always be equipped';
    END IF;

    DELETE FROM public.city_store_equipped
    WHERE user_id = auth.uid()
      AND slot = target_slot;

    RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.unequip_city_store_item(TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.unequip_city_store_item(TEXT)
TO authenticated;


-- =========================================================
-- 10. ROW LEVEL SECURITY
-- =========================================================

ALTER TABLE public.city_store_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.city_store_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.city_store_equipped ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "city_store_items_read_active"
ON public.city_store_items;

CREATE POLICY "city_store_items_read_active"
ON public.city_store_items
FOR SELECT TO authenticated
USING (is_active = TRUE OR public.is_city_store_admin());

DROP POLICY IF EXISTS "city_store_items_admin_insert"
ON public.city_store_items;

CREATE POLICY "city_store_items_admin_insert"
ON public.city_store_items
FOR INSERT TO authenticated
WITH CHECK (public.is_city_store_admin());

DROP POLICY IF EXISTS "city_store_items_admin_update"
ON public.city_store_items;

CREATE POLICY "city_store_items_admin_update"
ON public.city_store_items
FOR UPDATE TO authenticated
USING (public.is_city_store_admin())
WITH CHECK (public.is_city_store_admin());

DROP POLICY IF EXISTS "city_store_items_admin_delete"
ON public.city_store_items;

CREATE POLICY "city_store_items_admin_delete"
ON public.city_store_items
FOR DELETE TO authenticated
USING (public.is_city_store_admin());

DROP POLICY IF EXISTS "city_store_inventory_read_own"
ON public.city_store_inventory;

CREATE POLICY "city_store_inventory_read_own"
ON public.city_store_inventory
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "city_store_equipped_read_own"
ON public.city_store_equipped;

CREATE POLICY "city_store_equipped_read_own"
ON public.city_store_equipped
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Explicit table privileges.
GRANT SELECT ON public.city_store_items TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.city_store_items TO authenticated;

GRANT SELECT ON public.city_store_inventory TO authenticated;
GRANT SELECT ON public.city_store_equipped TO authenticated;

-- No direct user write privileges on inventory or equipment.
REVOKE INSERT, UPDATE, DELETE
ON public.city_store_inventory, public.city_store_equipped
FROM anon, authenticated;


-- =========================================================
-- 11. UPDATED AT
-- =========================================================

DROP TRIGGER IF EXISTS city_store_items_updated_at
ON public.city_store_items;

CREATE TRIGGER city_store_items_updated_at
BEFORE UPDATE ON public.city_store_items
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- =========================================================
-- 12. DOCUMENTATION
-- =========================================================

COMMENT ON TABLE public.city_store_items IS
'Official CITY Store catalog of profile cosmetics and digital items.';

COMMENT ON TABLE public.city_store_inventory IS
'Items owned by users, acquired free, by purchase or official admin grant.';

COMMENT ON TABLE public.city_store_equipped IS
'Cosmetic items currently equipped on user profiles.';

COMMENT ON FUNCTION public.purchase_city_store_item(UUID, UUID, TEXT) IS
'Service-role-only atomic CITY Store purchase using the existing immutable V-Coins ledger.';

COMMENT ON FUNCTION public.equip_city_store_item(UUID) IS
'Equips only an item owned by the authenticated user.';

COMMENT ON FUNCTION public.unequip_city_store_item(TEXT) IS
'Unequips an owned cosmetic slot while preserving the mandatory profile cover.';
