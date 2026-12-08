# SubMIT International — Windows first-time installer
# Requires Windows 10/11, winget, and an internet connection for initial dependency downloads.
$ErrorActionPreference = 'Stop'
# PostgreSQL provisioning requires an elevated session.
$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$principal = [Security.Principal.WindowsPrincipal]::new($identity)
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  $script = $MyInvocation.MyCommand.Path
  Start-Process powershell.exe -Verb RunAs -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-File',"`"$script`"")
  exit
}
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Backend = Join-Path $Root 'submit-international-backend'
$Frontend = Join-Path $Root 'submit-international-frontend'
$DbName = 'submit_international_db'
$PgService = 'postgresql-x64-17'

function Say($Text) { Write-Host "`n==> $Text" -ForegroundColor Cyan }
function Fail($Text) { Write-Host "ERROR: $Text" -ForegroundColor Red; exit 1 }
function Find-Psql {
  $cmd = Get-Command psql.exe -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $candidates = @('C:\Program Files\PostgreSQL\17\bin\psql.exe','C:\Program Files\PostgreSQL\16\bin\psql.exe','C:\Program Files\PostgreSQL\15\bin\psql.exe')
  foreach ($c in $candidates) { if (Test-Path $c) { return $c } }
  return $null
}

Say 'Checking Windows package manager'
if (-not (Get-Command winget.exe -ErrorAction SilentlyContinue)) { Fail 'winget is required. Install or update App Installer from Microsoft Store, then rerun this installer.' }

Say 'Checking Node.js (LTS)'
if (-not (Get-Command node.exe -ErrorAction SilentlyContinue)) {
  winget install --id OpenJS.NodeJS.LTS --exact --silent --accept-package-agreements --accept-source-agreements
  if ($LASTEXITCODE -ne 0) { Fail 'Node.js installation failed. Install the current Node.js LTS release and rerun.' }
  $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
}
$NodeMajor = [int]((node -p "process.versions.node.split('.')[0]") -as [string])
if ($NodeMajor -lt 20) { Fail "Node.js 20 or newer is required; detected $(node --version)." }
Write-Host "Node $(node --version) / npm $(npm --version)"

Say 'Checking PostgreSQL'
$Psql = Find-Psql
if (-not $Psql) {
  $DbPassword = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(24))
  $PgArgs = "--mode unattended --superpassword `"$DbPassword`" --servicename postgresql-17 --serverport 5432"
  winget install --id PostgreSQL.PostgreSQL.17 --exact --silent --override $PgArgs --accept-package-agreements --accept-source-agreements
  if ($LASTEXITCODE -ne 0) { Fail 'PostgreSQL installation failed. Install PostgreSQL 17 and rerun.' }
  Start-Sleep -Seconds 8
  $Psql = Find-Psql
  if (-not $Psql) { Fail 'PostgreSQL installed but psql.exe was not found. Restart Windows and rerun.' }
  $pgService = Get-Service | Where-Object { $_.Name -match '^postgresql' -or $_.DisplayName -match 'PostgreSQL' } | Select-Object -First 1
  if ($pgService -and $pgService.Status -ne 'Running') { Start-Service -Name $pgService.Name; Start-Sleep -Seconds 5 }
} else {
  $pgService = Get-Service | Where-Object { $_.Name -match '^postgresql' -or $_.DisplayName -match 'PostgreSQL' } | Select-Object -First 1
  if ($pgService -and $pgService.Status -ne 'Running') { Start-Service -Name $pgService.Name; Start-Sleep -Seconds 5 }
  $secure = Read-Host 'Enter the PostgreSQL postgres-user password (existing installation)' -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $DbPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

Say 'Creating application database'
$env:PGPASSWORD = $DbPassword
& $Psql -h localhost -p 5432 -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$DbName'" | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'Could not connect to PostgreSQL. Check the password, service, and port 5432.' }
$exists = (& $Psql -h localhost -p 5432 -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$DbName'").Trim()
if ($exists -ne '1') {
  & $Psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE $DbName;"
  if ($LASTEXITCODE -ne 0) { Fail 'Database creation failed.' }
}

Say 'Creating secure local application configuration'
$Jwt = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
$envFile = Join-Path $Backend '.env'
if (-not (Test-Path $envFile)) {
@"
NODE_ENV=production
PORT=5000
FRONTEND_URL=http://localhost:5000
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=$DbName
DATABASE_USER=postgres
DATABASE_PASSWORD=$DbPassword
JWT_SECRET=$Jwt
LOG_LEVEL=info
AI_PROVIDER_DEFAULT=emma-i
UPLOAD_DIR=uploads
"@ | Set-Content -Path $envFile -Encoding UTF8
  # Restrict the generated secrets file to the current Windows user and SYSTEM.
  icacls $envFile /inheritance:r /grant:r "$($env:USERNAME):(R,W)" 'SYSTEM:(F)' | Out-Null
} else {
  Write-Host 'Existing backend .env retained; installer will not overwrite credentials.' -ForegroundColor Yellow
}
Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue

Say 'Installing locked backend dependencies (npm ci)'
Push-Location $Backend
try { npm ci; if ($LASTEXITCODE -ne 0) { Fail 'Backend dependency installation failed (npm ci).' } } finally { Pop-Location }

Say 'Installing locked frontend dependencies (npm ci)'
Push-Location $Frontend
try { npm ci; if ($LASTEXITCODE -ne 0) { Fail 'Frontend dependency installation failed (npm ci).' }; npm run build; if ($LASTEXITCODE -ne 0) { Fail 'Frontend production build failed.' } } finally { Pop-Location }

Say 'Creating desktop shortcut'
$ShortcutPath = Join-Path ([Environment]::GetFolderPath('Desktop')) 'SubMIT International.lnk'
$Wsh = New-Object -ComObject WScript.Shell
$Shortcut = $Wsh.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = Join-Path $Root 'START-SUBMIT-INTERNATIONAL.cmd'
$Shortcut.WorkingDirectory = $Root
$Shortcut.Description = 'Launch SubMIT International locally'
$Shortcut.Save()

Write-Host "`nINSTALLATION COMPLETE" -ForegroundColor Green
Write-Host 'Use the SubMIT International desktop shortcut to start the application.'
Write-Host 'First startup applies database migrations. Configure Emma-i/cloud AI credentials in the app settings as required.'
