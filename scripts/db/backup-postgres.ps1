param(
  [string]$DatabaseUrl,
  [string]$OutputDir,
  [switch]$Plain
)

. (Join-Path $PSScriptRoot "_postgres-tools.ps1")

Import-ProjectEnv

$resolvedUrl = Resolve-PostgresUrl -DatabaseUrl $DatabaseUrl
Assert-DirectPostgresUrl -DatabaseUrl $resolvedUrl

if (-not $OutputDir) {
  $OutputDir = Get-DefaultBackupDir
}

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

$pgDump = Find-PostgresTool -Name "pg_dump"
$timestamp = Get-BackupTimestamp
$extension = if ($Plain) { "sql" } else { "dump" }
$outputFile = Join-Path $OutputDir "bimbel_$timestamp.$extension"

$args = @(
  "--no-owner",
  "--no-privileges",
  "--file", $outputFile
)

if ($Plain) {
  $args += @("--format", "plain")
} else {
  $args += @("--format", "custom", "--compress", "9")
}

$args += $resolvedUrl

Write-Host "Backing up PostgreSQL database $(Mask-PostgresUrl -DatabaseUrl $resolvedUrl)"
& $pgDump @args

if ($LASTEXITCODE -ne 0) {
  throw "PostgreSQL backup failed with exit code $LASTEXITCODE"
}

Write-Host "Backup written to $outputFile"
