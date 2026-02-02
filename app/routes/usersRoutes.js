const express = require("express");
const usersController = require("../controllers/usersController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/users", requireAuth, requireAdmin, usersController.listUsers);
router.post("/users", requireAuth, requireAdmin, usersController.createUser);
router.delete("/users/:id", requireAuth, requireAdmin, usersController.deleteUser);
router.put("/users/:id/password", requireAuth, requireAdmin, usersController.resetPassword);
router.put("/users/:id/role", requireAuth, requireAdmin, usersController.updateRole);

module.exports = router;
