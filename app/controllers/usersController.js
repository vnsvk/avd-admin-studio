const userService = require("../services/userService");

async function listUsers(_req, res) {
  const users = await userService.listUsers();
  res.json({ users });
}

async function createUser(req, res) {
  const { username, password, role } = req.body || {};
  const trimmed = String(username || "").trim();
  if (!trimmed || !password) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }

  const finalRole = role === "admin" ? "admin" : "user";
  try {
    const user = await userService.createUser({ username: trimmed, password, role: finalRole });
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteUser(req, res) {
  const id = String(req.params.id || "").trim();
  if (!id) {
    res.status(400).json({ error: "User ID is required." });
    return;
  }
  await userService.deleteUser(id);
  res.json({ ok: true });
}

async function resetPassword(req, res) {
  const id = String(req.params.id || "").trim();
  const { newPassword } = req.body || {};
  if (!id || !newPassword) {
    res.status(400).json({ error: "User ID and new password are required." });
    return;
  }
  await userService.updateUserPassword(id, newPassword, true);
  res.json({ ok: true });
}

async function updateRole(req, res) {
  const id = String(req.params.id || "").trim();
  const { role } = req.body || {};
  if (!id || !role) {
    res.status(400).json({ error: "User ID and role are required." });
    return;
  }
  const finalRole = role === "admin" ? "admin" : "user";
  await userService.updateUserRole(id, finalRole);
  res.json({ ok: true });
}

module.exports = {
  listUsers,
  createUser,
  deleteUser,
  resetPassword,
  updateRole
};
