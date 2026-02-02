const fs = require("fs");
const { spawn } = require("child_process");
const { RUN_PS1, ROOT, TFVARS_PATH } = require("../config/paths");
const { buildAzureEnv, getAppSettings, getAzureCredentials } = require("./settingsService");
const { buildTfvars } = require("../utils/tfvars");

let isRunning = false;

function psQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function parseGithubRepo(raw) {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("git@github.com:")) {
    const path = trimmed.replace("git@github.com:", "").replace(/\.git$/, "");
    const [owner, repo] = path.split("/");
    if (!owner || !repo) return null;
    return { owner, repo };
  }

  if (trimmed.startsWith("https://github.com/") || trimmed.startsWith("http://github.com/")) {
    try {
      const url = new URL(trimmed);
      const path = url.pathname.replace(/^\/+/, "").replace(/\.git$/, "");
      const [owner, repo] = path.split("/");
      if (!owner || !repo) return null;
      return { owner, repo };
    } catch (_err) {
      return null;
    }
  }

  return null;
}

function buildRepoDownloadScript({ label, repoUrl, destPath, branch, pat }) {
  const repo = parseGithubRepo(repoUrl);
  if (!repo) return "";

  const safeLabel = label.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  const zipPath = `C:\\ImageAutomation\\${safeLabel}.zip`;
  const tmpPath = `C:\\ImageAutomation\\${safeLabel}_tmp`;
  const zipUrl = `https://api.github.com/repos/${repo.owner}/${repo.repo}/zipball/${encodeURIComponent(branch)}`;

  const lines = [
    `Write-Host ${psQuote(`Downloading ${label}...`)}`,
    `Remove-Item -Recurse -Force ${psQuote(tmpPath)} -ErrorAction SilentlyContinue`,
    `Remove-Item -Force ${psQuote(zipPath)} -ErrorAction SilentlyContinue`,
    `New-Item -ItemType Directory -Force -Path ${psQuote(destPath)} | Out-Null`,
    `Invoke-WebRequest -Uri ${psQuote(zipUrl)} -Headers $headers -OutFile ${psQuote(zipPath)} -UseBasicParsing -ErrorAction Stop`,
    `Expand-Archive -Path ${psQuote(zipPath)} -DestinationPath ${psQuote(tmpPath)} -Force`,
    `$root = Get-ChildItem -Path ${psQuote(tmpPath)} | Select-Object -First 1`,
    `if (-not $root) { throw ${psQuote(`Failed to extract ${label}.`)} }`,
    `Move-Item -Path ($root.FullName + '\\\\*') -Destination ${psQuote(destPath)} -Force`,
    `Remove-Item -Recurse -Force ${psQuote(tmpPath)} -ErrorAction SilentlyContinue`,
    `Remove-Item -Force ${psQuote(zipPath)} -ErrorAction SilentlyContinue`
  ];

  return lines.join(" ; ");
}

function buildStorageDownloadScript({ accountName, containerName, prefix, creds }) {
  if (!accountName || !containerName) return "";
  if (!creds || !creds.clientId || !creds.clientSecret || !creds.tenantId) return "";

  const destPath = "C:\\ImageAutomation\\ImageBinaries";
  const safePrefix = String(prefix || "").trim().replace(/^\/+/, "").replace(/\/+$/, "");
  const sourceBase = `https://${accountName}.blob.core.windows.net/${containerName}`;
  const sourcePath = safePrefix ? `${sourceBase}/${safePrefix}` : sourceBase;
  const sourceForCopy = `${sourcePath}${sourcePath.endsWith("/") ? "" : "/"}*`;

  const lines = [
    "Write-Host 'Downloading ImageBinaries...'",
    `New-Item -ItemType Directory -Force -Path ${psQuote(destPath)} | Out-Null`,
    `$azcopyZip = ${psQuote("C:\\ImageAutomation\\azcopy.zip")}`,
    `$azcopyDir = ${psQuote("C:\\ImageAutomation\\azcopy")}`,
    "Remove-Item -Recurse -Force $azcopyDir -ErrorAction SilentlyContinue",
    "Remove-Item -Force $azcopyZip -ErrorAction SilentlyContinue",
    "Invoke-WebRequest -Uri 'https://aka.ms/downloadazcopy-v10-windows' -OutFile $azcopyZip -UseBasicParsing -ErrorAction Stop",
    "Expand-Archive -Path $azcopyZip -DestinationPath $azcopyDir -Force",
    "$azcopyExe = Get-ChildItem -Path $azcopyDir -Recurse -Filter azcopy.exe | Select-Object -First 1",
    "if (-not $azcopyExe) { throw 'AzCopy download failed.' }",
    "$azcopyLog = 'C:\\ImageAutomation\\azcopy-logs'",
    "New-Item -ItemType Directory -Force -Path $azcopyLog | Out-Null",
    "$env:AZCOPY_LOG_LOCATION = $azcopyLog",
    "$env:AZCOPY_LOG_LEVEL = 'INFO'",
    "$env:AZCOPY_OUTPUT_TYPE = 'text'",
    `$env:AZCOPY_SPA_APPLICATION_ID = ${psQuote(creds.clientId)}`,
    `$env:AZCOPY_SPA_CLIENT_SECRET = ${psQuote(creds.clientSecret)}`,
    `$env:AZCOPY_TENANT_ID = ${psQuote(creds.tenantId)}`,
    "& $azcopyExe.FullName login --service-principal --application-id $env:AZCOPY_SPA_APPLICATION_ID --tenant-id $env:AZCOPY_TENANT_ID | Out-Null",
    `& $azcopyExe.FullName list ${psQuote(sourcePath)}`,
    `& $azcopyExe.FullName copy ${psQuote(sourceForCopy)} ${psQuote(destPath)} --recursive --from-to=BlobLocal`
  ];

  return lines.join(" ; ");
}

function buildBootstrapCommandFromRepos(values, creds) {
  const installUrl = String(values.installscripts_repo_url || "").trim();
  const adminUrl = String(values.adminscripts_repo_url || "").trim();
  const storageScript = buildStorageDownloadScript({
    accountName: String(values.storage_account_name || "").trim(),
    containerName: String(values.storage_container_name || "").trim(),
    prefix: values.blob_prefix,
    creds
  });

  if (!installUrl && !adminUrl && !storageScript) return "";

  const branch = String(values.git_branch || "main").trim() || "main";
  const pat = String(values.github_pat || "").trim();
  const headers = [
    "$headers = @{ 'User-Agent' = 'AVD-Ops-Studio' }",
    pat ? `$headers.Authorization = ${psQuote(`token ${pat}`)}` : ""
  ].filter(Boolean).join(" ; ");

  const scripts = [
    "$ErrorActionPreference = 'Stop'",
    "$ProgressPreference = 'SilentlyContinue'",
    "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12",
    "New-Item -ItemType Directory -Force -Path 'C:\\ImageAutomation' | Out-Null",
    "$logPath = 'C:\\ImageAutomation\\bootstrap.log'",
    "$errPath = 'C:\\ImageAutomation\\bootstrap-error.log'",
    "try { Start-Transcript -Path $logPath -Append | Out-Null } catch { }",
    "try {",
    headers
  ];

  if (installUrl) {
    scripts.push(
      buildRepoDownloadScript({
        label: "InstallScripts",
        repoUrl: installUrl,
        destPath: "C:\\ImageAutomation\\InstallScripts",
        branch,
        pat
      })
    );
  }

  if (adminUrl) {
    scripts.push(
      buildRepoDownloadScript({
        label: "AdminScripts",
        repoUrl: adminUrl,
        destPath: "C:\\ImageAutomation\\AdminScripts",
        branch,
        pat
      })
    );
  }

  if (storageScript) {
    scripts.push(storageScript);
  }

  scripts.push("} catch { $_ | Out-File -FilePath $errPath -Append ; throw } finally { try { Stop-Transcript | Out-Null } catch { } }");

  const scriptBody = scripts.filter(Boolean).join(" ; ");
  if (!scriptBody) return "";
  return `powershell -NoProfile -ExecutionPolicy Bypass -Command "${scriptBody}"`;
}

async function runImageFlow(payload, res) {
  if (isRunning) {
    res.status(409).send("A run is already in progress.\n");
    return;
  }

  isRunning = true;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");

  try {
    res.write("Writing terraform.tfvars...\n");
    const safePayload = { ...(payload || {}) };
    const appSettings = await getAppSettings();
    const azureCreds = await getAzureCredentials();
    if (!safePayload.github_pat && appSettings?.githubPat) {
      safePayload.github_pat = appSettings.githubPat;
    }
    if (!safePayload.storage_account_name && appSettings?.storageAccountName) {
      safePayload.storage_account_name = appSettings.storageAccountName;
    }
    safePayload.storage_account_key = "";
    safePayload.storage_sas = "";
    if (
      (!safePayload.bootstrap_command || !String(safePayload.bootstrap_command).trim()) &&
      !String(safePayload.bootstrap_script_url || "").trim()
    ) {
      safePayload.bootstrap_command = buildBootstrapCommandFromRepos(safePayload, azureCreds);
    }
    const tfvars = buildTfvars(safePayload);
    fs.writeFileSync(TFVARS_PATH, tfvars, "utf8");
  } catch (err) {
    res.statusCode = 500;
    res.write(`Failed to write terraform.tfvars: ${err.message}\n`);
    res.end();
    isRunning = false;
    return;
  }

  res.write("Starting PowerShell runner...\n\n");
  const subscriptionId = String((payload || {}).subscription_id || "").trim();
  const env = await buildAzureEnv(
    subscriptionId ? { ARM_SUBSCRIPTION_ID: subscriptionId } : {}
  );
  const ps = spawn(
    process.platform === "win32" ? "powershell" : "pwsh",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", RUN_PS1, "-TfvarsPath", TFVARS_PATH],
    { cwd: ROOT, env }
  );

  ps.stdout.on("data", (chunk) => res.write(chunk));
  ps.stderr.on("data", (chunk) => res.write(chunk));

  ps.on("error", (err) => {
    res.statusCode = 500;
    res.write(`\nRunner error: ${err.message}\n`);
    res.end();
    isRunning = false;
  });

  ps.on("close", (code) => {
    res.write(`\nRunner exit code: ${code}\n`);
    res.end();
    isRunning = false;
  });
}

module.exports = {
  runImageFlow
};
