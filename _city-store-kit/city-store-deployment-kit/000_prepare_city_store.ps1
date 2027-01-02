[CmdletBinding()]
param(
  [string]$ProjectRoot = (Get-Location).Path,
  [string]$ArchivePath = "",
  [switch]$SkipConfirmation
)
$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path $ProjectRoot).Path
if (-not $ArchivePath) {
  $ArchivePath = Read-Host "Chemin complet vers VICE_CITY_CITY_STORE_COLLECTIONS.zip"
}
if (-not (Test-Path -LiteralPath $ArchivePath -PathType Leaf)) { throw "Archive introuvable: $ArchivePath" }
if ([IO.Path]::GetExtension($ArchivePath) -ne '.zip') { throw 'Le fichier source doit être un ZIP.' }
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupRoot = Join-Path $ProjectRoot "backups\city-store-$stamp"
$assetRoot = Join-Path $ProjectRoot 'apps\web\public\city-store\collections'
$migrationDir = Join-Path $ProjectRoot 'supabase\migrations'
$scriptDir = Join-Path $ProjectRoot 'scripts\city-store'
New-Item -ItemType Directory -Force -Path $backupRoot,$assetRoot,$migrationDir,$scriptDir | Out-Null

$targets = @(
  'apps\web\src\app\(workspace)\store',
  'apps\web\src\features\store',
  'apps\web\src\components\store',
  'apps\web\src\components\profile\ProfileHeader.tsx',
  'apps\web\public\city-store',
  'supabase\migrations'
)
foreach ($relative in $targets) {
  $source = Join-Path $ProjectRoot $relative
  if (Test-Path -LiteralPath $source) {
    $dest = Join-Path $backupRoot $relative
    $parent = Split-Path -Parent $dest
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
    Copy-Item -LiteralPath $source -Destination $dest -Recurse -Force
  }
}
Copy-Item -LiteralPath $ArchivePath -Destination (Join-Path $backupRoot 'original-collection-pack.zip') -Force

$temp = Join-Path $env:TEMP "vc-city-store-$stamp"
New-Item -ItemType Directory -Force -Path $temp | Out-Null
Expand-Archive -LiteralPath $ArchivePath -DestinationPath $temp -Force
$sourceRoot = Join-Path $temp 'VICE_CITY_CITY_STORE_COLLECTIONS'
if (-not (Test-Path (Join-Path $sourceRoot 'README.txt'))) { throw 'Structure ZIP inattendue: README.txt absent.' }
$expectedFolders = 1..5 | ForEach-Object { 'collection-{0:D2}' -f $_ }
foreach ($folder in $expectedFolders) {
  $dir = Join-Path $sourceRoot $folder
  if (-not (Test-Path (Join-Path $dir 'manifest.txt'))) { throw "Manifest absent: $folder" }
  foreach ($file in @('theme.png','cover.png','avatar_frame.png','badge.png','pedestal.png','effect.png','store_thumbnail.png')) {
    if (-not (Test-Path (Join-Path $dir $file))) { throw "Asset absent: $folder/$file" }
  }
}
if (-not $SkipConfirmation) {
  Write-Host "Projet : $ProjectRoot" -ForegroundColor Cyan
  Write-Host "Sauvegarde locale : $backupRoot" -ForegroundColor Green
  Write-Host "Les anciens assets seront conservés dans la sauvegarde; le nouveau pack sera copié dans public/city-store/collections."
  $answer = Read-Host 'Tape INSTALL-CITY-STORE-ASSETS pour continuer'
  if ($answer -cne 'INSTALL-CITY-STORE-ASSETS') { throw 'Annulé par utilisateur.' }
}
foreach ($folder in $expectedFolders) {
  $destination = Join-Path $assetRoot $folder
  if (Test-Path $destination) { Remove-Item -LiteralPath $destination -Recurse -Force }
  Copy-Item -LiteralPath (Join-Path $sourceRoot $folder) -Destination $destination -Recurse -Force
}

$kitRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Copy-Item (Join-Path $kitRoot '001_reset_city_store.sql') (Join-Path $migrationDir '202701020001_replace_city_store_catalog.sql') -Force
Copy-Item (Join-Path $kitRoot '002_seed_city_store.mjs') (Join-Path $scriptDir '002_seed_city_store.mjs') -Force
Copy-Item (Join-Path $kitRoot 'README.txt') (Join-Path $scriptDir 'README.txt') -Force

$files = Get-ChildItem -LiteralPath $assetRoot -Recurse -File -Filter '*.png'
if ($files.Count -ne 35) { throw "Contrôle assets échoué: 35 PNG attendus, $($files.Count) trouvés." }
Write-Host ''
Write-Host 'Préparation locale terminée.' -ForegroundColor Green
Write-Host "Sauvegarde : $backupRoot"
Write-Host "Assets : $assetRoot ($($files.Count) PNG)"
Write-Host "Migration SQL : $(Join-Path $migrationDir '202701020001_replace_city_store_catalog.sql')"
Write-Host "Seeder : $(Join-Path $scriptDir '002_seed_city_store.mjs')"
Write-Host 'AUCUNE requête distante Supabase n’a été exécutée par ce script.' -ForegroundColor Yellow
Write-Host 'Étape suivante : inspecter puis exécuter manuellement la migration SQL dans Supabase.'
