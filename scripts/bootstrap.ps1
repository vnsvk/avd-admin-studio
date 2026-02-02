<#
.SYNOPSIS
  Bootstrap script for AVD Image Automation VM.# .VERSION 1.0.0
# .LASTMODIFIED 2026-01-12.PARAMETER EnvFile
  Path to .env containing environment variables (optional). Default: C:\ImageAutomation\.env
#>
param (
    [string]$EnvFile = "C:\ImageAutomation\.env"
)

Set-StrictMode -Version Latest
[Console]::OutputEncoding = [Text.UTF8Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$LogDir = 'C:\ImageAutomation\logs'
$LogFile = Join-Path $LogDir 'bootstrap.log'

function Write-Log {
    param([string]$msg, [string]$level = 'INFO')
    $timestamp = (Get-Date).ToString('o')
    $line = "$timestamp [$level] $msg"
    Write-Output $line
    try { Add-Content -Path $LogFile -Value $line -Force -ErrorAction SilentlyContinue } catch {}
}

function Fail {
    param([string]$msg)
    Write-Log $msg 'ERROR'
    Exit 1
}

# Ensure directories
Write-Log "Starting bootstrap"
foreach ($d in @('C:\ImageAutomation', 'C:\ImageAutomation\ImageBinaries', 'C:\ImageAutomation\InstallScripts', 'C:\Windows\AdminScripts', $LogDir)) {
    if (-not (Test-Path $d)) {
        New-Item -ItemType Directory -Path $d -Force | Out-Null
        Write-Log "Created directory $d"
    } else {
        Write-Log "Directory exists: $d"
    }
}

# Load .env if present
if (Test-Path $EnvFile) {
    Write-Log "Loading env vars from $EnvFile"
    Get-Content $EnvFile | ForEach-Object {
        if ($_ -match '^(\s*#)|(^\s*$)') { return }
        $parts = $_ -split '=',2
        if ($parts.Count -eq 2) {
            $k = $parts[0].Trim()
            $v = $parts[1].Trim()
            Set-Item -Path "Env:$k" -Value $v -Force
        }
    }
} else {
    Write-Log "Env file not found: $EnvFile"
}

# Helper to get env var or default
function Get-Var([string]$name, [string]$default=''){
    if (Test-Path Env:$name) { return (Get-Item Env:$name).Value } else { return $default }
}

$storageAccount = Get-Var 'STORAGE_ACCOUNT_NAME'
$container = Get-Var 'STORAGE_CONTAINER_NAME'
$storageKey = Get-Var 'STORAGE_ACCOUNT_KEY'
$storageSas = Get-Var 'STORAGE_SAS'
$blobPrefix = Get-Var 'BLOB_PREFIX'
$installRepo = Get-Var 'INSTALLSCRIPTS_REPO_URL'
$adminRepo = Get-Var 'ADMINSCRIPTS_REPO_URL'
$pat = Get-Var 'GITHUB_PAT'
$branch = Get-Var 'GIT_BRANCH' 'main'

# Ensure AzCopy present
function Ensure-AzCopy {
    $azcopy = Get-Command azcopy -ErrorAction SilentlyContinue
    if ($null -ne $azcopy) {
        Write-Log "AzCopy found: $($azcopy.Path)"
        return $azcopy.Path
    }

    # Download AzCopy
    $tmp = Join-Path $env:TEMP 'azcopy.zip'
    $url = 'https://aka.ms/downloadazcopy-v10-windows'
    try {
        Write-Log "Downloading AzCopy from $url"
        Invoke-WebRequest -Uri $url -OutFile $tmp -UseBasicParsing -ErrorAction Stop
        $extractPath = Join-Path $env:TEMP 'azcopy'
        if (Test-Path $extractPath) { Remove-Item -Recurse -Force $extractPath }
        Expand-Archive -LiteralPath $tmp -DestinationPath $extractPath
        $bin = Get-ChildItem -Path $extractPath -Recurse -Filter azcopy.exe | Select-Object -First 1
        if ($null -eq $bin) { Fail "AzCopy not found in archive" }
        $dest = 'C:\Program Files (x86)\Microsoft AzCopy\azcopy.exe'
        if (-not (Test-Path (Split-Path $dest))) { New-Item -ItemType Directory -Path (Split-Path $dest) -Force | Out-Null }
        Copy-Item $bin.FullName -Destination $dest -Force
        Write-Log "Installed AzCopy to $dest"
        return $dest
    } catch {
        Fail "Failed to install AzCopy: $_"
    }
}

$azcopyExe = Ensure-AzCopy

# Download blobs using AzCopy
if ($storageAccount -and $container) {
    $src = "https://$storageAccount.blob.core.windows.net/$container"
    if ($blobPrefix -ne '') { $src = "$($src)/$blobPrefix" }

    $dest = 'C:\ImageAutomation\ImageBinaries'
    if ($storageSas -ne '') {
        # Expect SAS without leading '?'
        if ($storageSas -match '^\?') { $storageSas = $storageSas.Substring(1) }
        $srcWithSas = "$src`?$storageSas"
        $cmd = "`"$azcopyExe`" copy `"$srcWithSas`" `"$dest`" --recursive"
    } elseif ($storageKey -ne '') {
        $cmd = "`"$azcopyExe`" copy `"$src`" `"$dest`" --recursive --account-key `"$storageKey`""
    } else {
        Write-Log "No storage credentials provided; skipping blob download" 'WARN'
        $cmd = $null
    }

    if ($cmd) {
        Write-Log "Running AzCopy: $cmd"
        try {
            $res = cmd.exe /c $cmd
            if ($LASTEXITCODE -ne 0) { Fail "AzCopy failed with exit code $LASTEXITCODE" }
            Write-Log "AzCopy completed"
        } catch {
            Fail "AzCopy execution failed: $_"
        }
    }
} else {
    Write-Log "Storage account/container not provided; skipping blob download" 'WARN'
}

# Git clone/pull helper
function Clone-Or-Update-Repo([string]$repoUrl, [string]$targetPath) {
    if (-not $repoUrl) { Write-Log "Repo URL not provided for target $targetPath" 'WARN'; return }

    # Build auth-safe URL if PAT provided
    $safeUrl = $repoUrl
    if ($pat -and $repoUrl -match '^https://') {
        # inject PAT without logging it
        $safeUrl = $repoUrl -replace '^https://', "https://$($pat)@"
    }

    if (Test-Path $targetPath) {
        Write-Log "Repo already exists at $targetPath; attempting fetch/reset"
        try {
            Push-Location $targetPath
            git fetch --all --prune
            if ($LASTEXITCODE -ne 0) { Fail "git fetch failed for $targetPath" }
            git checkout $branch
            if ($LASTEXITCODE -ne 0) { Fail "git checkout $branch failed for $targetPath" }
            git reset --hard origin/$branch
            if ($LASTEXITCODE -ne 0) { Fail "git reset failed for $targetPath" }
            git clean -fdx
            if ($LASTEXITCODE -ne 0) { Fail "git clean failed for $targetPath" }
            Pop-Location
            Write-Log "Updated repo at $targetPath to $branch"
        } catch {
            Fail "Failed to update repo at $targetPath: $_"
        }
    } else {
        try {
            Write-Log "Cloning repo to $targetPath"
            git clone --branch $branch $safeUrl $targetPath 2>&1 | ForEach-Object { Write-Log $_ }
            Write-Log "Cloned $repoUrl"
        } catch {
            Fail "Failed to clone $repoUrl: $_"
        }
    }
}

# Clone InstallScripts into C:\ImageAutomation\InstallScripts
Clone-Or-Update-Repo -repoUrl $installRepo -targetPath 'C:\ImageAutomation\InstallScripts'

# Clone AdminScripts into C:\Windows\AdminScripts
Clone-Or-Update-Repo -repoUrl $adminRepo -targetPath 'C:\Windows\AdminScripts'

Write-Log "Bootstrap completed successfully"
Exit 0
