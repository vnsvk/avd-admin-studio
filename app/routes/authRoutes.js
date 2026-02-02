const express = require("express");
const authController = require("../controllers/authController");

const router = express.Router();

router.post("/auth/login", authController.login);
router.post("/auth/logout", authController.logout);
router.get("/auth/me", authController.me);
router.post("/auth/change-password", authController.changePassword);

module.exports = router;
