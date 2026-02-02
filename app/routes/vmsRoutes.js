const express = require("express");
const controller = require("../controllers/vmsController");

const router = express.Router();

router.get("/vms", controller.listVms);
router.delete("/vms/:name", controller.deleteVm);
router.post("/vms/:name/start", controller.startVm);
router.post("/vms/:name/stop", controller.stopVm);

module.exports = router;
