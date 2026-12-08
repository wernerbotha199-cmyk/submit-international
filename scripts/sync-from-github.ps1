<#
.SYNOPSIS
  Keeps the local SubMIT workfolder up to date with GitHub (cloud sessions, PRs, other machines).

.DESCRIPTION
  Safe, pull-only sync. Run by the "SubMIT GitHub Sync" scheduled task every few minutes.
  - Fetches origin and fast-forwards the checked-out branch to its GitHub copy.
  - Never stashes, resets, rebases, deletes or pushes. Never touches uncommitted work.
  - Skips (and logs why) when: another branch is checked out, a merge/rebase is in
    progress, local commits are not on GitHub yet (diverged), or incoming changes
    would overwrite uncommitted local edits. The next run retries.
  Log: %LOCALAPPDATA%\submit-sync\sync.log   Status: %LOCALAPPDATA%\submit-sync\status.txt

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-from-github.ps1
#>
param(
  [string]$Repo   = 'C:\Work\claude\repos\submit-international-production',
  [string]$Branch = 'wernerbotha199-cmyk-jubilant-system'
)

$ErrorActionPreference = 'Continue'
$dir = Join-Path $env:LOCALAPPDATA 'submit-sync'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$logFile    = Join-Path $dir 'sync.log'
$statusFile = Join-Path $dir 'status.txt'

function Write-SyncLog([string]$msg) {
  $line = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
  Add-Content -Path $logFile -Value $line -Encoding utf8
  Set-Content -Path $statusFile -Value $line -Encoding utf8
}
function Invoke-Git {
  $out = & git -C $Repo @args 2>&1 | Out-String
  return @{ Code = $LASTEXITCODE; Out = $out.Trim() }
}

# Keep the log from growing forever.
if ((Test-Path $logFile) -and ((Get-Item $logFile).Length -gt 1MB)) {
  Get-Content $logFile -Tail 2000 | Set-Content "$logFile.tmp" -Encoding utf8
  Move-Item "$logFile.tmp" $logFile -Force
}

$fetch = Invoke-Git fetch --prune --quiet origin
if ($fetch.Code -ne 0) { Write-SyncLog "ERROR fetch failed: $($fetch.Out)"; exit 1 }

$gitDir = Join-Path $Repo '.git'
foreach ($marker in 'MERGE_HEAD', 'rebase-merge', 'rebase-apply', 'CHERRY_PICK_HEAD') {
  if (Test-Path (Join-Path $gitDir $marker)) { Write-SyncLog "SKIP $marker in progress"; exit 0 }
}

$current = (Invoke-Git branch --show-current).Out
if ($current -ne $Branch) { Write-SyncLog "SKIP on branch '$current', sync only updates '$Branch'"; exit 0 }

$counts = (Invoke-Git rev-list --left-right --count "HEAD...origin/$Branch").Out -split '\s+'
$ahead = [int]$counts[0]; $behind = [int]$counts[1]

if ($behind -eq 0 -and $ahead -eq 0) { Set-Content $statusFile ('{0} OK up to date' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')) -Encoding utf8; exit 0 }
if ($behind -eq 0) { Write-SyncLog "OK $ahead local commit(s) not on GitHub yet (nothing to pull)"; exit 0 }
if ($ahead -gt 0)  { Write-SyncLog "SKIP diverged: $ahead local vs $behind GitHub commit(s); merge manually"; exit 0 }

$before = (Invoke-Git rev-parse --short HEAD).Out
$merge = Invoke-Git merge --ff-only --quiet "origin/$Branch"
if ($merge.Code -ne 0) { Write-SyncLog "SKIP fast-forward blocked (uncommitted local edits overlap incoming files): $($merge.Out)"; exit 0 }
$after = (Invoke-Git rev-parse --short HEAD).Out
$subjects = (Invoke-Git log --format='%h %s' "$before..$after").Out -replace "`r?`n", ' | '
Write-SyncLog "PULLED $behind commit(s) $before -> $after : $subjects"
