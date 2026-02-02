const { DB_ENABLED } = require("../db");
const settingsService = require("../services/settingsService");

async function getSettings(_req, res) {
  if (!DB_ENABLED) {
    res.status(503).json({ error: "Database not configured." });
    return;
  }
  try {
    const creds = await settingsService.getAzureCredentials();
    const appSettings = await settingsService.getAppSettings();
    if (!creds) {
      res.json({
        clientId: "",
        hasSecret: false,
        tenantId: "",
        subscriptionId: "",
        githubPat: "",
        storageAccountName: appSettings?.storageAccountName || "",
        hasGithubPat: Boolean(appSettings?.githubPat)
      });
      return;
    }
    res.json({
      clientId: creds.clientId || "",
      tenantId: creds.tenantId || "",
      subscriptionId: creds.subscriptionId || "",
      hasSecret: Boolean(creds.clientSecret),
      githubPat: "",
      storageAccountName: appSettings?.storageAccountName || "",
      hasGithubPat: Boolean(appSettings?.githubPat)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function saveSettings(req, res) {
  if (!DB_ENABLED) {
    res.status(503).json({ error: "Database not configured." });
    return;
  }

  const {
    clientId,
    clientSecret,
    tenantId,
    subscriptionId,
    githubPat,
    storageAccountName
  } = req.body || {};

  const existingCreds = await settingsService.getAzureCredentials();
  const existingAppSettings = await settingsService.getAppSettings();

  const azurePayload = {
    clientId: String(clientId || "").trim(),
    clientSecret: String(clientSecret || "") || (existingCreds?.clientSecret || ""),
    tenantId: String(tenantId || "").trim(),
    subscriptionId: String(subscriptionId || "").trim()
  };

  if (!azurePayload.clientId) {
    res.status(400).json({ error: "Client ID is required." });
    return;
  }
  if (!azurePayload.clientSecret) {
    res.status(400).json({ error: "Client Secret is required." });
    return;
  }

  const appPayload = {
    githubPat: String(githubPat || "") || (existingAppSettings?.githubPat || ""),
    storageAccountName: String(storageAccountName || "").trim()
      || (existingAppSettings?.storageAccountName || "")
  };

  try {
    await settingsService.saveSettings({ azure: azurePayload, app: appPayload });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function clearSettings(_req, res) {
  if (!DB_ENABLED) {
    res.status(503).json({ error: "Database not configured." });
    return;
  }
  try {
    await settingsService.clearSettings();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function validateSettings(_req, res) {
  if (!DB_ENABLED) {
    res.status(503).json({ error: "Database not configured." });
    return;
  }
  try {
    const result = await settingsService.validateAzureCredentials();
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = {
  getSettings,
  saveSettings,
  clearSettings,
  validateSettings
};
