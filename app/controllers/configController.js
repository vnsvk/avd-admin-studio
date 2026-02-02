const fs = require("fs");
const { TFVARS_PATH } = require("../config/paths");
const { parseTfvars } = require("../utils/tfvars");
const { sensitiveKeys } = require("../config/fields");

function getDefaults(_req, res) {
  let values = {};
  if (fs.existsSync(TFVARS_PATH)) {
    const parsed = parseTfvars(fs.readFileSync(TFVARS_PATH, "utf8"));
    values = Object.fromEntries(
      Object.entries(parsed).filter(([key]) => !sensitiveKeys.has(key))
    );
  }
  res.json({ values });
}

module.exports = { getDefaults };
