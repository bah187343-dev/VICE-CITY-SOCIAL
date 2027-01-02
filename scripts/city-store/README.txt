VICE CITY — CITY STORE REPLACEMENT KIT v2

CONTENU
- 000_prepare_city_store.ps1 : sauvegarde locale et extraction des 5 collections.
- 001_reset_city_store.sql : snapshot privé des anciennes données, reset contrôlé, bucket et correction pedestal/effect.
- 002_seed_city_store.mjs : validation des PNG, upload de 35 fichiers et insertion de 30 articles.

CE QUI EST PRÉSERVÉ
- La ligne CITY Original (slug city-default-cover) : doit rester active, gratuite et default.
- La fonction purchase_city_store_item et apply_wallet_transaction : aucune modification.
- Les tables wallet et wallet_transactions : aucune modification.
- Les politiques RLS des trois tables du catalogue : aucune modification.

CE QUI EST REMPLACÉ
- Les 57 anciens articles autres que CITY Original.
- Les inventaires et équipements actuels des utilisateurs.
Les trois tables sont copiées dans des tables de sauvegarde suffixées _backup_20270102. Les tables de sauvegarde ont RLS activé et aucun droit accordé aux rôles API (anon, authenticated, service_role).

PRIX EN V-COINS
Badge 150 ; cadre d'avatar 250 ; piédestal 300 ; effet visuel 300 ; couverture 350 ; thème 600.
Total après seed : 31 articles (30 nouveaux + CITY Original).

ORDRE DE TRAVAIL — NE PAS SAUTER D'ÉTAPE
1. Décompresser ce kit.
2. Ouvrir PowerShell à la racine du projet VICE CITY REBUILD.
3. Lancer :
   .\000_prepare_city_store.ps1 -ProjectRoot . -ArchivePath "C:\chemin\VICE_CITY_CITY_STORE_COLLECTIONS.zip"
   Adapter le chemin du ZIP original.
4. Vérifier la sauvegarde locale créée dans backups\city-store-... et vérifier les 35 PNG copiés.
5. IMPORTANT : la migration SQL est destructive pour les inventaires/équipements/catalogue existants. Ne l'exécuter qu'après confirmation explicite.
6. Après validation, exécuter le contenu de supabase\migrations\202701020001_replace_city_store_catalog.sql dans Supabase SQL Editor.
7. Dans PowerShell, définir la clé sans la communiquer :
   $env:SUPABASE_SERVICE_ROLE_KEY = Read-Host "Colle la clé service_role (elle ne sera pas envoyée ici)"
   NEXT_PUBLIC_SUPABASE_URL doit également être disponible dans apps\web\.env.local.
8. Depuis la racine du projet :
   node .\scripts\city-store\002_seed_city_store.mjs .\apps\web\public\city-store\collections
9. Vérifier le résultat : 35 objets, 30 produits insérés, 31 articles au total, 1 CITY Original.
10. Vérifier ensuite les pages Store et profil, puis lancer pnpm typecheck et pnpm lint.

SÉCURITÉ
- Ne jamais coller la clé service_role dans le chat, dans un commit Git ou dans le navigateur.
- Le script PowerShell ne contacte pas Supabase.
- Le seeder utilise la clé service_role côté serveur uniquement.
- Le bucket est public pour la lecture des images. Les écritures se font via service_role.
- Ne pas supprimer les tables de sauvegarde.

LIMITATION ACTUELLE
Ce kit prépare les assets, le catalogue et la fonction d'équipement côté base de données. Il ne refond pas encore les composants UI du storefront : la page catalogue doit encore exploiter metadata.slot/collection_slug pour séparer correctement les effets et piédestaux et présenter les cinq collections. Ne pas considérer le Store entièrement terminé avant cette adaptation et les tests.

ROLLBACK
Les snapshots contiennent les lignes d'avant reset. Ne pas tenter un rollback automatique après l'insertion du nouveau catalogue. Restaurer uniquement après inspection de l'état courant, en respectant les clés étrangères : supprimer équipements, supprimer inventaires, restaurer articles, restaurer inventaires, restaurer équipements. Garder les backups jusqu'à validation complète.
