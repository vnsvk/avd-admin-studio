const vmService = require("../services/vmService");

async function listVms(req, res) {
  const subscriptionId = String(req.query.subscriptionId || "").trim();
  const resourceGroup = String(req.query.resourceGroup || "").trim();

  try {
    const vms = await vmService.listRunningVms(subscriptionId, resourceGroup);
    res.json({ vms });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteVm(req, res) {
  const subscriptionId = String(req.query.subscriptionId || "").trim();
  const resourceGroup = String(req.query.resourceGroup || "").trim();
  const name = String(req.params.name || "").trim();

  try {
    await vmService.deleteVm(subscriptionId, resourceGroup, name);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function startVm(req, res) {
  const subscriptionId = String(req.query.subscriptionId || "").trim();
  const resourceGroup = String(req.query.resourceGroup || "").trim();
  const name = String(req.params.name || "").trim();

  try {
    await vmService.startVm(subscriptionId, resourceGroup, name);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function stopVm(req, res) {
  const subscriptionId = String(req.query.subscriptionId || "").trim();
  const resourceGroup = String(req.query.resourceGroup || "").trim();
  const name = String(req.params.name || "").trim();

  try {
    await vmService.stopVm(subscriptionId, resourceGroup, name);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listVms,
  deleteVm,
  startVm,
  stopVm
};
