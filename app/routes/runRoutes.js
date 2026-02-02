const express = require("express");
const { runFlow } = require("../controllers/runController");

const router = express.Router();

router.post("/run", runFlow);

module.exports = router;
