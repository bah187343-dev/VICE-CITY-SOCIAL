-- VICE CITY CITY STORE — sauvegarde + reset contrôlé
-- À exécuter dans Supabase SQL Editor APRÈS avoir vérifié le projet.
-- Cette migration conserve exactement l'article CITY Original.

begin;

-- Refuser toute exécution répétée : les tables de sauvegarde sont immuables.
do $$
begin
  if to_regclass('public.city_store_items_backup_20270102') is not null
     or to_regclass('public.city_store_inventory_backup_20270102') is not null
     or to_regclass('public.city_store_equipped_backup_20270102') is not null then
    raise exception 'CITY STORE BACKUP ALREADY EXISTS — stop; inspect backups before retrying';
  end if;
end $$;

-- Vérifications structurelles et présence de CITY Original.
do $$
declare
  default_count integer;
begin
  if to_regclass('public.city_store_items') is null
     or to_regclass('public.city_store_inventory') is null
     or to_regclass('public.city_store_equipped') is null then
    raise exception 'Required CITY Store tables are missing';
  end if;

  select count(*) into default_count
  from public.city_store_items
  where slug = 'city-default-cover' and is_default = true and item_type = 'cover';

  if default_count <> 1 then
    raise exception 'Expected exactly one active CITY Original default item; found %', default_count;
  end if;
end $$;

-- Sauvegarde complète des trois tables avant suppression.
create table public.city_store_items_backup_20270102 as
  table public.city_store_items;
create table public.city_store_inventory_backup_20270102 as
  table public.city_store_inventory;
create table public.city_store_equipped_backup_20270102 as
  table public.city_store_equipped;

-- Supprimer les équipements puis les inventaires (ordre imposé par les FK).
delete from public.city_store_equipped;
delete from public.city_store_inventory;

-- Supprimer les 57 anciens articles en conservant CITY Original.
delete from public.city_store_items
where not (slug = 'city-default-cover' and is_default = true);

-- Bucket public dédié aux images du catalogue.
insert into storage.buckets (id, name, public)
values ('city-store-assets', 'city-store-assets', true)
on conflict (id) do update set public = true;

-- Corriger l'équipement : pedestal et effect sont tous deux item_type='effect',
-- mais metadata.slot distingue leurs emplacements sur le profil.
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
  where id = target_inventory_id and user_id = current_user_id;
  if not found then
    raise exception 'This item is not in your inventory';
  end if;

  select * into item_row
  from public.city_store_items
  where id = inventory_row.item_id and is_active = true;
  if not found then
    raise exception 'Store item not found or unavailable';
  end if;

  target_slot := coalesce(nullif(item_row.metadata->>'slot', ''), item_row.item_type);
  if target_slot not in ('cover', 'avatar_frame', 'badge', 'theme', 'effect', 'pedestal') then
    raise exception 'Unsupported CITY Store equipment slot: %', target_slot;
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

-- Contrôle post-migration : CITY Original doit être le seul article à ce stade.
select slug, name, item_type, is_default, price_vcoins
from public.city_store_items
order by slug;
