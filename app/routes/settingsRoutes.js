const express = require("express");
const controller = require("../controllers/settingsController");

const router = express.Router();

router.get("/settings/azure-credentials", controller.getSettings);
router.post("/settings/azure-credentials", controller.saveSettings);
router.delete("/settings/azure-credentials", controller.clearSettings);
router.post("/settings/azure-credentials/validate", controller.validateSettings);

module.exports = router;
