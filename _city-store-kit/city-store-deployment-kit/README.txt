VICE CITY — CITY STORE REPLACEMENT KIT

WHAT THIS KIT DOES
- Backs up local CITY Store source files and existing public/city-store assets.
- Extracts the five supplied collections into public/city-store/collections.
- Provides a guarded SQL reset that snapshots all three store tables, clears equipped + inventory + old catalog rows, preserves CITY Original, creates the public asset bucket, and fixes the pedestal/effect slot collision.
- Provides a Node seeder that uploads 35 PNG objects and inserts 30 purchasable cosmetics with tiered V-Coins prices.

TIERED PRICES
Badge 150; avatar frame 250; pedestal 300; effect 300; cover 350; theme 600 V-Coins.

IMPORTANT ORDER
1. Run 000_prepare_city_store.ps1 in PowerShell from the project root (or pass -ProjectRoot).
2. Inspect the generated backup and migration file.
3. Run supabase/migrations/202701020001_replace_city_store_catalog.sql in Supabase SQL Editor. This is destructive to old inventories/equipped cosmetics/catalog entries, but snapshots are retained in *_backup_20270102 tables. CITY Original remains.
4. From project root, run: node .\scripts\city-store\002_seed_city_store.mjs .\public\city-store\collections
   Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are loaded in the shell. Do not paste or share the service key.
5. Verify the final JSON says 35 uploaded objects, 30 inserted products, 31 total catalog items, one default item.
6. Run pnpm typecheck and pnpm lint.

ROLLBACK
The SQL snapshot tables preserve the pre-reset rows. Do not drop them. A rollback must restore equipped/inventory/items in FK order and should be performed only after reviewing the live state. Uploaded objects are intentionally not deleted on rollback.

LIMITATION
This kit seeds the database and storage. The existing storefront page currently filters by item_type only, so the two effect-type products (effect and pedestal) appear under the same generic category until the storefront UI is updated to use metadata.slot. The profile RPC already returns the equipped slot and the profile header already looks for both 'effect' and 'pedestal'.
