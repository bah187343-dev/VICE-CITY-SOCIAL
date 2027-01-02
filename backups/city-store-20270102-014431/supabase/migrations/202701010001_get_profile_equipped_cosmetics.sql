-- Public, read-only view of equipped CITY STORE cosmetics.
-- Does not expose inventory rows, wallet data, purchases, or unequipped items.
CREATE OR REPLACE FUNCTION public.get_profile_equipped_cosmetics(target_profile_id uuid)
RETURNS TABLE (
  slot text,
  item_type text,
  slug text,
  name text,
  asset_url text,
  preview_url text,
  metadata jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT
    equipped.slot,
    item.item_type,
    item.slug,
    item.name,
    item.asset_url,
    item.preview_url,
    item.metadata
  FROM public.city_store_equipped AS equipped
  INNER JOIN public.city_store_inventory AS inventory
    ON inventory.id = equipped.inventory_id
   AND inventory.user_id = equipped.user_id
  INNER JOIN public.city_store_items AS item
    ON item.id = inventory.item_id
  INNER JOIN public.profiles AS profile
    ON profile.id = equipped.user_id
  WHERE equipped.user_id = target_profile_id
    AND (profile.visibility = 'public' OR profile.id = auth.uid());
$function$;

REVOKE ALL ON FUNCTION public.get_profile_equipped_cosmetics(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_profile_equipped_cosmetics(uuid) TO anon, authenticated;
