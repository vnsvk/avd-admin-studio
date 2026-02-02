const { readSetting, upsertSetting, clearSetting } = require("../db");
const { runCommand } = require("../utils/command");

async function getAzureCredentials() {
  const stored = await readSetting("azure_credentials");
  return stored || null;
}

async function getAppSettings() {
  const stored = await readSetting("app_settings");
  return stored || null;
}

async function buildAzureEnv(extra = {}) {
  const env = { ...process.env, ...extra };
  const creds = await getAzureCredentials();
  if (creds && creds.clientId) {
    env.AZURE_CLIENT_ID = creds.clientId;
    env.ARM_CLIENT_ID = creds.clientId;
  }
  if (creds && creds.clientSecret) {
    env.AZURE_CLIENT_SECRET = creds.clientSecret;
    env.ARM_CLIENT_SECRET = creds.clientSecret;
  }
  if (creds && creds.tenantId) {
    env.AZURE_TENANT_ID = creds.tenantId;
    env.ARM_TENANT_ID = creds.tenantId;
  }
  if (creds && creds.subscriptionId) {
    env.ARM_SUBSCRIPTION_ID = creds.subscriptionId;
  }
  return env;
}

async function loginWithServicePrincipal() {
  const creds = await getAzureCredentials();
  if (!creds || !creds.clientId || !creds.clientSecret || !creds.tenantId) {
    throw new Error("Azure credentials with tenant ID are required for storage access.");
  }
  const env = await buildAzureEnv();
  await runCommand(
    "az",
    [
      "login",
      "--service-principal",
      "-u",
      creds.clientId,
      "-p",
      creds.clientSecret,
      "--tenant",
      creds.tenantId,
      "--output",
      "none"
    ],
    env
  );
  return env;
}

async function ensureStorageContainers({ accountName }) {
  if (!accountName) return;
  const containers = ["terraform-state", "pg-backups"];
  const env = await loginWithServicePrincipal();

  for (const container of containers) {
    const args = [
      "storage",
      "container",
      "create",
      "--name",
      container,
      "--account-name",
      accountName,
      "--auth-mode",
      "login"
    ];
    await runCommand("az", args, env);
  }
}

async function saveSettings(payload) {
  await upsertSetting("azure_credentials", payload.azure);
  await upsertSetting("app_settings", payload.app);

  if (payload.app.storageAccountName) {
    await ensureStorageContainers({
      accountName: payload.app.storageAccountName
    });
  }
}

async function clearSettings() {
  await clearSetting("azure_credentials");
  await clearSetting("app_settings");
}

async function validateAzureCredentials() {
  const creds = await getAzureCredentials();
  if (!creds || !creds.clientId || !creds.clientSecret) {
    throw new Error("Missing stored credentials.");
  }
  if (!creds.tenantId) {
    throw new Error("Tenant ID is required for validation.");
  }

  const env = await buildAzureEnv();
  await runCommand(
    "az",
    [
      "login",
      "--service-principal",
      "-u",
      creds.clientId,
      "-p",
      creds.clientSecret,
      "--tenant",
      creds.tenantId,
      "--output",
      "none"
    ],
    env
  );

  if (creds.subscriptionId) {
    await runCommand(
      "az",
      ["account", "set", "--subscription", creds.subscriptionId, "--output", "none"],
      env
    );
  }

  const accountRaw = await runCommand("az", ["account", "show", "--output", "json"], env);
  const account = JSON.parse(accountRaw || "{}");
  return {
    tenantId: account.tenantId || creds.tenantId,
    subscriptionId: account.id || creds.subscriptionId || "",
    name: account.name || "",
    user: account.user || {}
  };
}

module.exports = {
  getAzureCredentials,
  getAppSettings,
  buildAzureEnv,
  loginWithServicePrincipal,
  saveSettings,
  clearSettings,
  validateAzureCredentials
};
