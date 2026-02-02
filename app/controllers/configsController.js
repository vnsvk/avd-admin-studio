const configsService = require("../services/configsService");

async function listConfigs(_req, res) {
  try {
    const configs = await configsService.listConfigs();
    res.json({ configs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function saveConfig(req, res) {
  try {
    await configsService.saveConfig(req.body || {});
    res.json({ ok: true });
  } catch (err) {
    if (err.code) {
      res.status(err.code).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: err.message });
  }
}

async function updateConfig(req, res) {
  const currentName = String(req.params.name || "").trim();
  try {
    await configsService.updateConfig(currentName, req.body || {});
    res.json({ ok: true });
  } catch (err) {
    if (err.code) {
      res.status(err.code).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: err.message });
  }
}

async function deleteConfig(req, res) {
  const targetName = String(req.params.name || "").trim();
  try {
    await configsService.removeConfig(targetName);
    res.json({ ok: true });
  } catch (err) {
    if (err.code) {
      res.status(err.code).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listConfigs,
  saveConfig,
  updateConfig,
  deleteConfig
};
