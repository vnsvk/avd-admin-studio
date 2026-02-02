param(
  [string]$AppName = "avd-automation-app",
  [Parameter(Mandatory = $true)]
  [string]$SubscriptionId,
  [string[]]$AdditionalSubscriptions = @(),
  [string]$Role = "Contributor",
  [int]$SecretDays = 365,
  [string]$ApiBaseUrl = ""
)

$ErrorActionPreference = "Stop"

function Require-AzCli {
  if (-not (Get-Command az -ErrorAction SilentlyContinue)) {
    throw "Azure CLI (az) not found. Install it and run 'az login' first."
  }
}

function Ensure-Login {
  $account = az account show --output json 2>$null | ConvertFrom-Json
  if (-not $account) {
    throw "Not logged in. Run 'az login' first."
  }
  return $account
}

function Assign-Role {
  param(
    [string]$Assignee,
    [string]$SubId,
    [string]$RoleName
  )

  $scope = "/subscriptions/$SubId"
  az role assignment create --assignee $Assignee --role $RoleName --scope $scope --output none
}

Require-AzCli
$account = Ensure-Login

# Ensure we're on the requested subscription for app creation/role assignment
az account set --subscription $SubscriptionId | Out-Null
$tenantId = $account.tenantId

# Create app registration
$app = az ad app create --display-name $AppName --output json | ConvertFrom-Json
$clientId = $app.appId

# Create service principal
$sp = az ad sp create --id $clientId --output json | ConvertFrom-Json

# Create client secret
$secret = az ad app credential reset --id $clientId --display-name "automation-secret" --end-date (Get-Date).AddDays($SecretDays).ToString("yyyy-MM-dd") --output json | ConvertFrom-Json
$clientSecret = $secret.password

# Assign role on primary subscription
Assign-Role -Assignee $clientId -SubId $SubscriptionId -RoleName $Role

# Assign role on any additional subscriptions
foreach ($sub in $AdditionalSubscriptions) {
  if ([string]::IsNullOrWhiteSpace($sub)) { continue }
  Assign-Role -Assignee $clientId -SubId $sub.Trim() -RoleName $Role
}

Write-Host ""
Write-Host "Azure App Registration created."
Write-Host "Client ID:      $clientId"
Write-Host "Client Secret:  $clientSecret"
Write-Host "Tenant ID:      $tenantId"
$subscriptionList = $SubscriptionId
if ($AdditionalSubscriptions.Count -gt 0) {
  $subscriptionList = "$subscriptionList, $($AdditionalSubscriptions -join ", ")"
}
Write-Host "Subscription(s): $subscriptionList"
Write-Host ""
Write-Host "Paste Client ID and Client Secret into the Settings tab."

if ($ApiBaseUrl) {
  $payload = @{ clientId = $clientId; clientSecret = $clientSecret }
  try {
    Invoke-RestMethod -Method Post -Uri "$ApiBaseUrl/settings/azure-credentials" -ContentType "application/json" -Body ($payload | ConvertTo-Json)
    Write-Host "Saved credentials to $ApiBaseUrl/settings/azure-credentials"
  } catch {
    Write-Host "Failed to save via API: $($_.Exception.Message)"
  }
}
