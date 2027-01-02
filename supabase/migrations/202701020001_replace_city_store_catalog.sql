-- VICE CITY CITY STORE — reset contrôlé et sauvegardes privées
-- À exécuter manuellement dans Supabase SQL Editor après vérification du projet.
-- Transaction atomique : si une étape échoue, tout le reset est annulé.

begin;

-- 1) Garde-fous : refuser une seconde exécution et vérifier le schéma.
do $guard$
declare
  default_count integer;
begin
  if to_regclass('public.city_store_items') is null
     or to_regclass('public.city_store_inventory') is null
     or to_regclass('public.city_store_equipped') is null then
    raise exception 'Required CITY Store tables are missing';
  end if;

  if to_regclass('public.city_store_items_backup_20270102') is not null
     or to_regclass('public.city_store_inventory_backup_20270102') is not null
     or to_regclass('public.city_store_equipped_backup_20270102') is not null then
    raise exception 'CITY STORE BACKUP ALREADY EXISTS — inspect existing backups; do not rerun';
  end if;

  select count(*) into default_count
  from public.city_store_items
  where slug = 'city-default-cover'
    and is_default = true
    and item_type = 'cover'
    and is_active = true
    and price_vcoins = 0;

  if default_count <> 1 then
    raise exception 'Expected exactly one active, free CITY Original default cover; found %', default_count;
  end if;
end
$guard$;

-- 2) Snapshot complet des lignes avant toute suppression.
create table public.city_store_items_backup_20270102 as table public.city_store_items;
create table public.city_store_inventory_backup_20270102 as table public.city_store_inventory;
create table public.city_store_equipped_backup_20270102 as table public.city_store_equipped;

-- Les snapshots contiennent des user_id et des inventaires privés :
-- aucune exposition via les rôles API habituels.
alter table public.city_store_items_backup_20270102 enable row level security;
alter table public.city_store_inventory_backup_20270102 enable row level security;
alter table public.city_store_equipped_backup_20270102 enable row level security;
revoke all on table public.city_store_items_backup_20270102 from public, anon, authenticated, service_role;
revoke all on table public.city_store_inventory_backup_20270102 from public, anon, authenticated, service_role;
revoke all on table public.city_store_equipped_backup_20270102 from public, anon, authenticated, service_role;

-- 3) Reset des cosmétiques détenus, puis du catalogue.
-- L'ordre respecte les clés étrangères observées dans l'audit.
delete from public.city_store_equipped;
delete from public.city_store_inventory;
delete from public.city_store_items
where not (
  slug = 'city-default-cover'
  and is_default = true
  and item_type = 'cover'
);

-- 4) Bucket public pour la livraison des PNG du catalogue.
-- Les écritures seront effectuées uniquement par le seeder côté serveur
-- avec la clé service_role, jamais depuis le navigateur.
insert into storage.buckets (id, name, public)
values ('city-store-assets', 'city-store-assets', true)
on conflict (id) do update set public = true;

-- 5) Distinguer pedestal et effect : les deux ont item_type='effect',
-- leur emplacement de profil réel est metadata.slot.
-- La fonction d'achat et apply_wallet_transaction() ne sont pas modifiées.
create or replace function public.equip_city_store_item(target_inventory_id uuid)
returns uuid
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  current_user_id uuid;
  inventory_row public.city_store_inventory%rowtype;
  item_row public.city_store_items%rowtype;
  equipped_id uuid;
  target_slot text;
begin
  current_user_id := auth.uid();
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into inventory_row
  from public.city_store_inventory
  where id = target_inventory_id
    and user_id = current_user_id;
  if not found then
    raise exception 'This item is not in your inventory';
  end if;

  select * into item_row
  from public.city_store_items
  where id = inventory_row.item_id
    and is_active = true;
  if not found then
    raise exception 'Store item not found or unavailable';
  end if;

  target_slot := coalesce(nullif(item_row.metadata->>'slot', ''), item_row.item_type);

  if target_slot not in ('cover', 'avatar_frame', 'badge', 'theme', 'effect', 'pedestal') then
    raise exception 'Unsupported CITY Store equipment slot: %', target_slot;
  end if;

  -- Seuls les articles de type effect peuvent cibler effect/pedestal.
  -- Pour les autres types, metadata.slot doit correspondre à item_type.
  if item_row.item_type = 'effect' then
    if target_slot not in ('effect', 'pedestal') then
      raise exception 'Invalid slot for effect item: %', target_slot;
    end if;
  elsif target_slot <> item_row.item_type then
    raise exception 'Item type/slot mismatch: % / %', item_row.item_type, target_slot;
  end if;

  insert into public.city_store_equipped (user_id, slot, inventory_id, equipped_at)
  values (current_user_id, target_slot, inventory_row.id, now())
  on conflict (user_id, slot)
  do update set inventory_id = excluded.inventory_id, equipped_at = now()
  returning id into equipped_id;

  return equipped_id;
end;
$function$;

commit;

-- 6) Résultat de contrôle après commit.
select
  count(*) as catalog_items_after_reset,
  count(*) filter (where slug = 'city-default-cover' and is_default and is_active and price_vcoins = 0) as preserved_city_original
from public.city_store_items;

select
  to_regclass('public.city_store_items_backup_20270102') is not null as items_backup_created,
  to_regclass('public.city_store_inventory_backup_20270102') is not null as inventory_backup_created,
  to_regclass('public.city_store_equipped_backup_20270102') is not null as equipped_backup_created;
