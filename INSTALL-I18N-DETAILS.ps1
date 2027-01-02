$ErrorActionPreference = "Stop"
$Root = (Get-Location).Path
$Patch = Join-Path $PSScriptRoot "apps\web\src"
$TargetRoot = Join-Path $Root "apps\web\src"
$Stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$Backup = Join-Path $Root "_I18N_DETAILS_BACKUP_$Stamp"
$Files = @(
  "app\(workspace)\communities\[communityId]\page.tsx",
  "app\(workspace)\events\[eventId]\page.tsx",
  "app\(workspace)\marketplace\[listingId]\page.tsx"
)
if (!(Test-Path (Join-Path $Root "pnpm-workspace.yaml"))) { throw "Lance ce script depuis la racine du projet VICE-CITY-REBUILD." }
foreach ($f in $Files) {
  if (!(Test-Path (Join-Path $Patch $f))) { throw "Fichier du patch manquant : $f" }
  if (!(Test-Path (Join-Path $TargetRoot $f))) { throw "Fichier cible manquant : $f" }
}
foreach ($f in $Files) {
  $src = Join-Path $Patch $f
  $dst = Join-Path $TargetRoot $f
  $bak = Join-Path $Backup $f
  New-Item -ItemType Directory -Path (Split-Path $bak -Parent) -Force | Out-Null
  Copy-Item -LiteralPath $dst -Destination $bak -Force
  Copy-Item -LiteralPath $src -Destination $dst -Force
  Write-Host "Integre : $f" -ForegroundColor Green
}
Write-Host "Sauvegarde : $Backup" -ForegroundColor Yellow
Write-Host "`n=== TYPECHECK ===" -ForegroundColor Cyan
pnpm typecheck
if ($LASTEXITCODE -ne 0) { throw "Typecheck echoue. Les originaux sont dans $Backup" }
Write-Host "`n=== LINT ===" -ForegroundColor Cyan
pnpm lint
if ($LASTEXITCODE -ne 0) { throw "Lint echoue. Les originaux sont dans $Backup" }
Write-Host "`nPatch des pages detaillees integre avec succes." -ForegroundColor Green
