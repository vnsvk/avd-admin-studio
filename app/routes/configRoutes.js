const express = require("express");
const { getDefaults } = require("../controllers/configController");

const router = express.Router();

router.get("/config", getDefaults);

module.exports = router;
