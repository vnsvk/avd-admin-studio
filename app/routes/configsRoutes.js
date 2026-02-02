const express = require("express");
const controller = require("../controllers/configsController");

const router = express.Router();

router.get("/saved-configs", controller.listConfigs);
router.post("/saved-configs", controller.saveConfig);
router.put("/saved-configs/:name", controller.updateConfig);
router.delete("/saved-configs/:name", controller.deleteConfig);

module.exports = router;
