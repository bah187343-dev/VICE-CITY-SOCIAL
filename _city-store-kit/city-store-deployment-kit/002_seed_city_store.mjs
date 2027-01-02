import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const ROOT = path.resolve(process.argv[2] || 'public/city-store/collections');
// Charge les variables locales du projet sans jamais les afficher.
for (const envPath of [path.resolve('apps/web/.env.local'), path.resolve('.env.local')]) {
  try {
    const envText = await fs.readFile(envPath, 'utf8');
    for (const line of envText.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!match || process.env[match[1]]) continue;
      let value = match[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL || !KEY) throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
if (!KEY.startsWith('eyJ')) throw new Error('Service-role key format looks invalid; check the environment variable without printing it.');

const supabase = createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const bucket = 'city-store-assets';
const collections = [
  { folder: 'collection-01', slug: 'nocturne', name: 'NOCTURNE — Marble Legacy', theme: 'Classical marble, neoclassical ruins and sculptural luxury', palette: ['#080808','#D5D4D2','#55545A','#A7A7AA'] },
  { folder: 'collection-02', slug: 'celestia', name: 'CELESTIA — Blue Reverie', theme: 'Dreamcore pastel collage, kawaii illustration, butterflies and icy audio accessories', palette: ['#B9D2E7','#F5F4F2','#A9A7C9','#7089A7'] },
  { folder: 'collection-03', slug: 'frequency', name: 'FREQUENCY — Black Signal', theme: 'Monochrome DJ hardware, vinyl, sound engineering and nocturnal club culture', palette: ['#090A0C','#777C83','#C5C9CE','#F0F1F2'] },
  { folder: 'collection-04', slug: 'anatomica', name: 'ANATOMICA — The Golden Archive', theme: 'Antique anatomical atlas, engraved bones, botanical specimens and scientific archive', palette: ['#D7C19A','#76513A','#E9D9B9','#783D39'] },
  { folder: 'collection-05', slug: 'memento', name: 'MEMENTO — Eternal Hour', theme: 'Gothic reaper, antique clockwork, hourglass and cold cinematic mist', palette: ['#B7B6B4','#171719','#353438','#E5E1DA'] },
];
const products = [
  { file: 'theme.png', type: 'theme', slot: 'theme', label: 'Thème de profil', price: 600, order: 10 },
  { file: 'cover.png', type: 'cover', slot: 'cover', label: 'Couverture', price: 350, order: 20 },
  { file: 'avatar_frame.png', type: 'avatar_frame', slot: 'avatar_frame', label: "Cadre d'avatar", price: 250, order: 30 },
  { file: 'badge.png', type: 'badge', slot: 'badge', label: 'Badge', price: 150, order: 40 },
  { file: 'pedestal.png', type: 'effect', slot: 'pedestal', label: 'Piédestal', price: 300, order: 50 },
  { file: 'effect.png', type: 'effect', slot: 'effect', label: 'Effet visuel', price: 300, order: 60 },
];

const publicUrl = (objectPath) => `${URL.replace(/\/$/, '')}/storage/v1/object/public/${bucket}/${objectPath.split('/').map(encodeURIComponent).join('/')}`;
async function upload(filePath, objectPath) {
  const body = await fs.readFile(filePath);
  const { error } = await supabase.storage.from(bucket).upload(objectPath, body, {
    contentType: 'image/png', upsert: true, cacheControl: '31536000'
  });
  if (error) throw new Error(`Upload failed for ${objectPath}: ${error.message}`);
}

// Refuser de seeder si la phase SQL n'a pas été exécutée ou si le reset n'a pas été effectué.
const { data: defaults, error: defaultError } = await supabase.from('city_store_items')
  .select('id,slug,is_default').eq('slug', 'city-default-cover').eq('is_default', true);
if (defaultError) throw defaultError;
if (defaults?.length !== 1) throw new Error('CITY Original missing or duplicated. Stop; do not seed.');
const { count: otherCount, error: countError } = await supabase.from('city_store_items')
  .select('*', { count: 'exact', head: true }).neq('slug', 'city-default-cover');
if (countError) throw countError;
if ((otherCount ?? -1) !== 0) throw new Error(`Expected only CITY Original before seeding; found ${otherCount} other items.`);

const rows = [];
for (const collection of collections) {
  const dir = path.join(ROOT, collection.folder);
  const thumbPath = `${collection.slug}/store_thumbnail.png`;
  await upload(path.join(dir, 'store_thumbnail.png'), thumbPath);
  for (const product of products) {
    const objectPath = `${collection.slug}/${product.file}`;
    await upload(path.join(dir, product.file), objectPath);
    rows.push({
      slug: `${collection.slug}-${product.slot.replaceAll('_','-')}`,
      item_type: product.type,
      name: `${collection.name} · ${product.label}`,
      description: collection.theme,
      asset_url: publicUrl(objectPath),
      preview_url: publicUrl(thumbPath),
      price_vcoins: product.price,
      is_active: true,
      is_featured: product.slot === 'theme',
      is_default: false,
      display_order: (collections.indexOf(collection) + 1) * 100 + product.order,
      metadata: {
        collection_slug: collection.slug,
        collection_name: collection.name,
        collection_theme: collection.theme,
        palette: collection.palette,
        slot: product.slot,
        asset_file: product.file,
        thumbnail_file: 'store_thumbnail.png',
        pack: 'VICE_CITY_CITY_STORE_COLLECTIONS'
      }
    });
  }
}
if (rows.length !== 30) throw new Error(`Internal safety check failed: expected 30 products, got ${rows.length}.`);

const { data: inserted, error: insertError } = await supabase.from('city_store_items').insert(rows).select('id,slug,item_type,price_vcoins');
if (insertError) throw insertError;
if ((inserted?.length ?? 0) !== 30) throw new Error(`Expected 30 inserted products, got ${inserted?.length ?? 0}.`);

const { data: finalItems, error: finalError } = await supabase.from('city_store_items')
  .select('slug,item_type,price_vcoins,is_default').order('display_order');
if (finalError) throw finalError;
const expected = 31;
if (finalItems?.length !== expected || finalItems.filter(x => x.is_default).length !== 1) {
  throw new Error(`Post-seed verification failed. Expected 31 rows incl. one default; got ${finalItems?.length ?? 0}.`);
}
console.log(JSON.stringify({ uploaded_objects: 35, inserted_products: inserted.length, total_catalog_items: finalItems.length, default_item: 'city-default-cover', pricing: { badge:150, avatar_frame:250, pedestal:300, effect:300, cover:350, theme:600 } }, null, 2));
