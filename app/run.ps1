param(
    [Parameter(Mandatory = $true)]
    [string]$TfvarsPath
)

$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Path $TfvarsPath -Parent
$InfraPath = Join-Path $RepoRoot "infra"

if (-not (Test-Path $InfraPath)) {
    Write-Output "Terraform configuration not found at $InfraPath"
    exit 1
}

if (-not (Test-Path $TfvarsPath)) {
    Write-Output "terraform.tfvars not found at $TfvarsPath"
    exit 1
}

function Get-WorkspaceName {
    param([string]$Path)
    $line = Select-String -Path $Path -Pattern '^\s*vm_name\s*=\s*"([^"]+)"' -AllMatches | Select-Object -First 1
    if ($line -and $line.Matches.Count -gt 0) {
        return $line.Matches[0].Groups[1].Value
    }
    return "default"
}

function Select-OrCreate-Workspace {
    param([string]$Name)
    $existing = terraform workspace list | ForEach-Object { $_.Trim() -replace '^\*', '' } | Where-Object { $_ -eq $Name }
    if ($existing) {
        terraform workspace select $Name
    } else {
        terraform workspace new $Name
    }
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Output "Terraform init..."
Push-Location $InfraPath
terraform init
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Output "Selecting Terraform workspace..."
$workspaceName = Get-WorkspaceName -Path $TfvarsPath
Select-OrCreate-Workspace -Name $workspaceName

Write-Output "Terraform plan..."
terraform plan -var-file="$TfvarsPath"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Output "Terraform apply..."
terraform apply -auto-approve -var-file="$TfvarsPath"
Pop-Location
exit $LASTEXITCODE
