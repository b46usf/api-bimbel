Set-StrictMode -Version Latest

function Import-ProjectEnv {
  param(
    [string]$EnvFile = (Join-Path $PSScriptRoot "..\..\.env")
  )

  if (-not (Test-Path -LiteralPath $EnvFile)) {
    return
  }

  foreach ($line in Get-Content -LiteralPath $EnvFile) {
    if ($line -match '^\s*$' -or $line -match '^\s*#') {
      continue
    }

    if ($line -notmatch '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
      continue
    }

    $name = $Matches[1]
    $value = $Matches[2].Trim()

    if (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'"))) {
      $value = $value.Substring(1, $value.Length - 2)
    }

    if (-not [Environment]::GetEnvironmentVariable($name, "Process")) {
      [Environment]::SetEnvironmentVariable($name, $value, "Process")
    }
  }
}

function Resolve-PostgresUrl {
  param(
    [string]$DatabaseUrl
  )

  if ($DatabaseUrl) {
    return $DatabaseUrl
  }

  if ($env:DIRECT_DATABASE_URL) {
    return $env:DIRECT_DATABASE_URL
  }

  if ($env:DATABASE_URL) {
    return $env:DATABASE_URL
  }

  throw "Set DATABASE_URL or DIRECT_DATABASE_URL before running this command."
}

function Assert-DirectPostgresUrl {
  param(
    [Parameter(Mandatory = $true)]
    [string]$DatabaseUrl
  )

  if ($DatabaseUrl -notmatch '^postgres(ql)?://') {
    throw "pg tools need a direct PostgreSQL URL. Set DIRECT_DATABASE_URL=postgresql://user:pass@host:5432/dbname when DATABASE_URL uses a prisma+postgres proxy URL."
  }
}

function Find-PostgresTool {
  param(
    [Parameter(Mandatory = $true)]
    [string]$Name
  )

  $command = Get-Command $Name -ErrorAction SilentlyContinue
  if ($command) {
    return $command.Source
  }

  $programFiles = @($env:ProgramFiles, ${env:ProgramFiles(x86)}) | Where-Object { $_ }
  $versions = @("18", "17", "16", "15", "14", "13", "12")
  $candidates = New-Object System.Collections.Generic.List[string]

  foreach ($base in $programFiles) {
    foreach ($version in $versions) {
      $candidates.Add((Join-Path $base "PostgreSQL\$version\bin\$Name.exe"))
      $candidates.Add((Join-Path $base "PostgreSQL\$version\pgAdmin 4\runtime\$Name.exe"))
    }
  }

  foreach ($candidate in $candidates) {
    if (Test-Path -LiteralPath $candidate) {
      return $candidate
    }
  }

  throw "Could not find $Name. Install PostgreSQL client tools or add them to PATH."
}

function Get-DefaultBackupDir {
  if ($env:DB_BACKUP_DIR) {
    return $env:DB_BACKUP_DIR
  }

  return (Join-Path $PSScriptRoot "..\..\backups\postgres")
}

function Get-BackupTimestamp {
  return (Get-Date).ToString("yyyyMMdd_HHmmss")
}

function Mask-PostgresUrl {
  param(
    [Parameter(Mandatory = $true)]
    [string]$DatabaseUrl
  )

  return ($DatabaseUrl -replace '://([^:/@]+):([^@]+)@', '://$1:***@')
}
