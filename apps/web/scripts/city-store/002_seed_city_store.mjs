import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const ROOT = path.resolve(process.argv[2] || 'apps/web/public/city-store/collections');

// Charge les variables locales sans jamais les afficher.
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

if (!URL || !KEY) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent etre definies.");
}

const supabase = createClient(URL, KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const bucket = 'city-store-assets';
const collections = [
  { folder: 'collection-01', slug: 'nocturne', name: 'NOCTURNE â€” Marble Legacy', theme: 'Classical marble, neoclassical ruins and sculptural luxury', palette: ['#080808','#D5D4D2','#55545A','#A7A7AA'] },
  { folder: 'collection-02', slug: 'celestia', name: 'CELESTIA â€” Blue Reverie', theme: 'Dreamcore pastel collage, kawaii illustration, butterflies and icy audio accessories', palette: ['#B9D2E7','#F5F4F2','#A9A7C9','#7089A7'] },
  { folder: 'collection-03', slug: 'frequency', name: 'FREQUENCY â€” Black Signal', theme: 'Monochrome DJ hardware, vinyl, sound engineering and nocturnal club culture', palette: ['#090A0C','#777C83','#C5C9CE','#F0F1F2'] },
  { folder: 'collection-04', slug: 'anatomica', name: 'ANATOMICA â€” The Golden Archive', theme: 'Antique anatomical atlas, engraved bones, botanical specimens and scientific archive', palette: ['#D7C19A','#76513A','#E9D9B9','#783D39'] },
  { folder: 'collection-05', slug: 'memento', name: 'MEMENTO â€” Eternal Hour', theme: 'Gothic reaper, antique clockwork, hourglass and cold cinematic mist', palette: ['#B7B6B4','#171719','#353438','#E5E1DA'] },
];
const products = [
  { file: 'theme.png', type: 'theme', slot: 'theme', label: 'Profile theme', price: 600, order: 10 },
  { file: 'cover.png', type: 'cover', slot: 'cover', label: 'Profile cover', price: 350, order: 20 },
  { file: 'avatar_frame.png', type: 'avatar_frame', slot: 'avatar_frame', label: 'Avatar frame', price: 250, order: 30 },
  { file: 'badge.png', type: 'badge', slot: 'badge', label: 'Badge', price: 150, order: 40 },
  { file: 'pedestal.png', type: 'effect', slot: 'pedestal', label: 'Profile pedestal', price: 300, order: 50 },
  { file: 'effect.png', type: 'effect', slot: 'effect', label: 'Visual effect', price: 300, order: 60 },
];
const publicUrl = (objectPath) => `${URL.replace(/\/$/, '')}/storage/v1/object/public/${bucket}/${objectPath.split('/').map(encodeURIComponent).join('/')}`;

async function validatePng(filePath) {
  const handle = await fs.open(filePath, 'r');
  try {
    const header = Buffer.alloc(8);
    const { bytesRead } = await handle.read(header, 0, 8, 0);
    if (bytesRead !== 8 || !header.equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
      throw new Error(`Fichier PNG invalide : ${filePath}`);
    }
  } finally { await handle.close(); }
}

// PrÃ©validation locale complÃ¨te avant le moindre upload.
const uploadPlan = [];
for (const collection of collections) {
  const dir = path.join(ROOT, collection.folder);
  for (const file of ['store_thumbnail.png', ...products.map((p) => p.file)]) {
    const filePath = path.join(dir, file);
    await validatePng(filePath);
    const objectPath = `${collection.slug}/${file}`;
    uploadPlan.push({ filePath, objectPath });
  }
}
if (uploadPlan.length !== 35) throw new Error(`ContrÃ´le interne : 35 PNG attendus, ${uploadPlan.length} trouvÃ©s.`);

// Le bucket doit avoir Ã©tÃ© crÃ©Ã© par la migration SQL.
const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
if (bucketError) throw bucketError;
const storeBucket = buckets?.find((b) => b.id === bucket);
if (!storeBucket || storeBucket.public !== true) throw new Error('Bucket public city-store-assets absent. ExÃ©cute et vÃ©rifie la migration SQL avant le seeding.');

// Garde-fous DB : seul CITY Original doit rester avant l'installation.
const { data: defaults, error: defaultError } = await supabase.from('city_store_items')
  .select('id,slug,is_default,is_active,price_vcoins,item_type')
  .eq('slug', 'city-default-cover').eq('is_default', true);
if (defaultError) throw defaultError;
if (defaults?.length !== 1 || defaults[0].item_type !== 'cover' || defaults[0].is_active !== true || defaults[0].price_vcoins !== 0) {
  throw new Error('CITY Original absent, dupliquÃ©, inactif ou payant. Aucun seeding effectuÃ©.');
}
const { count: otherCount, error: countError } = await supabase.from('city_store_items')
  .select('*', { count: 'exact', head: true }).neq('slug', 'city-default-cover');
if (countError) throw countError;
if ((otherCount ?? -1) !== 0) throw new Error(`Le catalogue n'est pas vide : ${otherCount} autres articles dÃ©tectÃ©s. Aucun seeding effectuÃ©.`);

async function upload(filePath, objectPath) {
  const body = await fs.readFile(filePath);
  const { error } = await supabase.storage.from(bucket).upload(objectPath, body, {
    contentType: 'image/png', upsert: true, cacheControl: '31536000'
  });
  if (error) throw new Error(`Upload Ã©chouÃ© (${objectPath}) : ${error.message}`);
}
for (const item of uploadPlan) await upload(item.filePath, item.objectPath);

const rows = [];
for (let collectionIndex = 0; collectionIndex < collections.length; collectionIndex++) {
  const collection = collections[collectionIndex];
  const thumbPath = `${collection.slug}/store_thumbnail.png`;
  for (const product of products) {
    const objectPath = `${collection.slug}/${product.file}`;
    rows.push({
      slug: `${collection.slug}-${product.slot.replaceAll('_', '-')}`,
      item_type: product.type,
      name: `${collection.name} Â· ${product.label}`,
      description: collection.theme,
      asset_url: publicUrl(objectPath),
      preview_url: publicUrl(thumbPath),
      price_vcoins: product.price,
      is_active: true,
      is_featured: product.slot === 'theme',
      is_default: false,
      display_order: (collectionIndex + 1) * 100 + product.order,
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
if (rows.length !== 30) throw new Error(`ContrÃ´le interne : 30 articles attendus, ${rows.length} prÃ©parÃ©s.`);

const { data: inserted, error: insertError } = await supabase.from('city_store_items').insert(rows).select('id,slug,item_type,price_vcoins');
if (insertError) throw insertError;
if ((inserted?.length ?? 0) !== 30) throw new Error(`Insertion incomplÃ¨te : ${inserted?.length ?? 0}/30 articles.`);

const { data: finalItems, error: finalError } = await supabase.from('city_store_items')
  .select('slug,item_type,price_vcoins,is_default').order('display_order');
if (finalError) throw finalError;
const expectedSlugs = new Set(rows.map((r) => r.slug));
const missingSlugs = [...expectedSlugs].filter((slug) => !finalItems.some((item) => item.slug === slug));
if (finalItems?.length !== 31 || finalItems.filter((x) => x.is_default).length !== 1 || missingSlugs.length) {
  throw new Error(`VÃ©rification finale Ã©chouÃ©e : ${finalItems?.length ?? 0} articles, ${missingSlugs.length} slugs manquants.`);
}
console.log(JSON.stringify({
  uploaded_objects: uploadPlan.length,
  inserted_products: inserted.length,
  total_catalog_items: finalItems.length,
  preserved_default: 'city-default-cover',
  collections: collections.map((c) => c.slug),
  pricing_vcoins: { badge: 150, avatar_frame: 250, pedestal: 300, effect: 300, cover: 350, theme: 600 }
}, null, 2));








