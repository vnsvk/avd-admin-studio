const runService = require("../services/runService");

async function runFlow(req, res) {
  await runService.runImageFlow(req.body || {}, res);
}

module.exports = { runFlow };
