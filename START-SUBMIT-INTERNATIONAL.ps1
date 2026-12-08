$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Backend = Join-Path $Root 'submit-international-backend'
$FrontendDist = Join-Path $Root 'submit-international-frontend\dist\index.html'
if (-not (Test-Path $Backend\node_modules)) { throw 'Dependencies are not installed. Run INSTALL-SUBMIT-INTERNATIONAL.cmd first.' }
if (-not (Test-Path $FrontendDist)) { throw 'Frontend build is missing. Run INSTALL-SUBMIT-INTERNATIONAL.cmd first.' }
$existing = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
if (-not $existing) {
  Start-Process -FilePath 'npm.cmd' -ArgumentList @('start') -WorkingDirectory $Backend -WindowStyle Minimized
  $ready = $false
  for ($i=0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    try { $health = Invoke-RestMethod 'http://localhost:5000/health' -TimeoutSec 2; if ($health.status -eq 'ok' -and $health.database -eq 'connected') { $ready=$true; break } } catch {}
  }
  if (-not $ready) { throw 'The local server did not become ready. Check backend logs and PostgreSQL.' }
}
Start-Process 'http://localhost:5000'
