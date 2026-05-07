param(
  [string]$DatabaseUrl,
  [string]$SchemaFile = (Join-Path $PSScriptRoot "..\..\..\schema.sql")
)

. (Join-Path $PSScriptRoot "_postgres-tools.ps1")

Import-ProjectEnv

$resolvedUrl = Resolve-PostgresUrl -DatabaseUrl $DatabaseUrl
Assert-DirectPostgresUrl -DatabaseUrl $resolvedUrl

if (-not (Test-Path -LiteralPath $SchemaFile)) {
  throw "Schema file not found: $SchemaFile"
}

$psql = Find-PostgresTool -Name "psql"

Write-Host "Applying PostgreSQL schema to $(Mask-PostgresUrl -DatabaseUrl $resolvedUrl)"
& $psql --set ON_ERROR_STOP=1 --dbname $resolvedUrl --file $SchemaFile

if ($LASTEXITCODE -ne 0) {
  throw "PostgreSQL schema apply failed with exit code $LASTEXITCODE"
}

Write-Host "PostgreSQL schema applied."
