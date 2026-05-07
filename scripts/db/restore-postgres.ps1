param(
  [Parameter(Mandatory = $true)]
  [string]$InputFile,
  [string]$DatabaseUrl,
  [switch]$Clean,
  [switch]$Create,
  [switch]$Plain
)

. (Join-Path $PSScriptRoot "_postgres-tools.ps1")

Import-ProjectEnv

$resolvedUrl = Resolve-PostgresUrl -DatabaseUrl $DatabaseUrl
Assert-DirectPostgresUrl -DatabaseUrl $resolvedUrl

if (-not (Test-Path -LiteralPath $InputFile)) {
  throw "Backup file not found: $InputFile"
}

$extension = [System.IO.Path]::GetExtension($InputFile).ToLowerInvariant()
$isPlainSql = $Plain -or $extension -eq ".sql"

Write-Host "Restoring PostgreSQL database $(Mask-PostgresUrl -DatabaseUrl $resolvedUrl)"

if ($isPlainSql) {
  $psql = Find-PostgresTool -Name "psql"
  $args = @(
    "--set", "ON_ERROR_STOP=1",
    "--single-transaction",
    "--dbname", $resolvedUrl,
    "--file", $InputFile
  )

  & $psql @args
} else {
  $pgRestore = Find-PostgresTool -Name "pg_restore"
  $args = @(
    "--no-owner",
    "--no-privileges",
    "--dbname", $resolvedUrl
  )

  if ($Clean) {
    $args += @("--clean", "--if-exists")
  }

  if ($Create) {
    $args += "--create"
  }

  $args += $InputFile

  & $pgRestore @args
}

if ($LASTEXITCODE -ne 0) {
  throw "PostgreSQL restore failed with exit code $LASTEXITCODE"
}

Write-Host "PostgreSQL restore completed."
