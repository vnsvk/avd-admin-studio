const path = require("path");
const fs = require("fs");

const ROOT = path.resolve(__dirname, "..", "..");
const TFVARS_PATH = path.join(ROOT, "terraform.tfvars");
const RUN_PS1 = path.join(ROOT, "app", "run.ps1");
const SAVED_CONFIGS_PATH = path.join(ROOT, "saved-configs.json");

const DEFAULT_STATIC_DIR = path.join(ROOT, "frontend", "dist");
const FALLBACK_STATIC_DIR = path.join(ROOT, "public");

function resolveStaticDir() {
  if (process.env.STATIC_DIR) {
    return process.env.STATIC_DIR;
  }
  if (fs.existsSync(DEFAULT_STATIC_DIR)) {
    return DEFAULT_STATIC_DIR;
  }
  return FALLBACK_STATIC_DIR;
}

module.exports = {
  ROOT,
  TFVARS_PATH,
  RUN_PS1,
  SAVED_CONFIGS_PATH,
  DEFAULT_STATIC_DIR,
  FALLBACK_STATIC_DIR,
  resolveStaticDir
};
