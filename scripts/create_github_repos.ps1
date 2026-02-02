<#
Creates two GitHub repos (InstallScriptsDemo, AdminScriptsDemo) using `gh` CLI and initializes local demo content.
Requires: `gh` authenticated (run `gh auth login` beforehand).
Usage: .\create_github_repos.ps1 -Username <your-gh-username> -Visibility public
#>
param(
    [Parameter(Mandatory=$true)] [string]$Username,
    [ValidateSet('public','private')] [string]$Visibility = 'public',
    [switch]$Push
)

function Write-Log([string]$m) { Write-Host "[INFO] $m" }

# Check gh
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Error "GitHub CLI 'gh' not found. Install and run 'gh auth login' first."; exit 1
}

# Check auth
try {
    gh auth status --hostname github.com | Out-Null
} catch {
    Write-Error "gh is not authenticated. Run 'gh auth login' first."; exit 1
}

$repos = @('InstallScriptsDemo','AdminScriptsDemo')
$basePath = Join-Path $PSScriptRoot '..\repos' | Resolve-Path -ErrorAction SilentlyContinue
if (-not $basePath) { $basePath = Join-Path $PSScriptRoot '..\repos' }

foreach ($r in $repos) {
    $full = "$Username/$r"
    Write-Log "Creating remote repo $full (visibility=$Visibility) if missing"
    # create, ignore error if already exists
    gh repo create $full --$Visibility --confirm 2>$null

    # create local demo content
    $localDir = Join-Path $basePath $r
    if (-not (Test-Path $localDir)) { New-Item -ItemType Directory -Path $localDir -Force | Out-Null }
    $readme = Join-Path $localDir 'README.md'
    if (-not (Test-Path $readme)) {
        @"# $r

This is a demo repo created for AVD Image Automation testing.
"@ | Out-File -FilePath $readme -Encoding UTF8
    }

    Push-Location $localDir
    if (-not (Test-Path (Join-Path $localDir '.git'))) {
        git init
        git checkout -b main
        git add .
        git commit -m "Initial commit for $r" 2>$null
    }

    $remoteUrl = "https://github.com/$full.git"
    try {
        git remote remove origin 2>$null
    } catch {}
    git remote add origin $remoteUrl

    if ($Push) {
        Write-Log "Pushing $r to origin"
        git push -u origin main
    } else {
        Write-Log "Local repo created at $localDir. Run the script with -Push to push to GitHub (requires permission)."
    }
    Pop-Location
}

Write-Log "Done. Remember to update .env.template with your GitHub username (or re-run creation with -Push)."