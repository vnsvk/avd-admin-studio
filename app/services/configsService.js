const { readSavedConfigs, saveConfigEntry, updateConfigEntry, deleteConfigEntry } = require("../db");
const { sanitizeValues } = require("../utils/tfvars");

async function listConfigs() {
  return readSavedConfigs();
}

async function saveConfig(body) {
  const { name, values, includeSecrets, overwrite } = body || {};
  const trimmedName = String(name || "").trim();
  if (!trimmedName) {
    throw new Error("Config name is required.");
  }

  const entry = {
    name: trimmedName,
    values: sanitizeValues(values, includeSecrets),
    updatedAt: new Date().toISOString()
  };

  try {
    await saveConfigEntry(entry, Boolean(overwrite));
  } catch (err) {
    if (err.message === "CONFIG_EXISTS") {
      const error = new Error("Config name already exists.");
      error.code = 409;
      throw error;
    }
    throw err;
  }
}

async function updateConfig(currentName, body) {
  const { name, values, includeSecrets } = body || {};
  const trimmedName = String(name || currentName).trim();
  if (!currentName) {
    throw new Error("Config name is required.");
  }

  const entry = {
    name: trimmedName,
    values: sanitizeValues(values, includeSecrets),
    updatedAt: new Date().toISOString()
  };

  try {
    await updateConfigEntry(currentName, entry);
  } catch (err) {
    if (err.message === "CONFIG_NOT_FOUND") {
      const error = new Error("Config not found.");
      error.code = 404;
      throw error;
    }
    if (err.message === "CONFIG_EXISTS") {
      const error = new Error("New config name already exists.");
      error.code = 409;
      throw error;
    }
    throw err;
  }
}

async function removeConfig(name) {
  if (!name) {
    throw new Error("Config name is required.");
  }
  try {
    await deleteConfigEntry(name);
  } catch (err) {
    if (err.message === "CONFIG_NOT_FOUND") {
      const error = new Error("Config not found.");
      error.code = 404;
      throw error;
    }
    throw err;
  }
}

module.exports = {
  listConfigs,
  saveConfig,
  updateConfig,
  removeConfig
};
