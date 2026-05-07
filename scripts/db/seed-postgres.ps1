param(
  [string]$DatabaseUrl,
  [string]$SeedFile = (Join-Path $PSScriptRoot "..\..\prisma\seed.sql")
)

. (Join-Path $PSScriptRoot "_postgres-tools.ps1")

Import-ProjectEnv

$resolvedUrl = Resolve-PostgresUrl -DatabaseUrl $DatabaseUrl
Assert-DirectPostgresUrl -DatabaseUrl $resolvedUrl

if (-not (Test-Path -LiteralPath $SeedFile)) {
  throw "Seed file not found: $SeedFile"
}

$psql = Find-PostgresTool -Name "psql"

Write-Host "Seeding PostgreSQL database $(Mask-PostgresUrl -DatabaseUrl $resolvedUrl)"
& $psql --set ON_ERROR_STOP=1 --dbname $resolvedUrl --file $SeedFile

if ($LASTEXITCODE -ne 0) {
  throw "PostgreSQL seed failed with exit code $LASTEXITCODE"
}

Write-Host "PostgreSQL seed completed."
