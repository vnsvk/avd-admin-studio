const bcrypt = require("bcryptjs");
const userService = require("../services/userService");

function getSessionUser(req) {
  return req.session && req.session.user ? req.session.user : null;
}

async function login(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }

  const user = await userService.getUserByUsername(String(username).trim());
  if (!user) {
    res.status(401).json({ error: "Invalid username or password." });
    return;
  }

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    res.status(401).json({ error: "Invalid username or password." });
    return;
  }

  req.session.user = {
    id: user.id,
    username: user.username,
    role: user.role,
    mustChangePassword: user.must_change_password
  };

  res.json({
    ok: true,
    user: req.session.user
  });
}

function logout(req, res) {
  if (!req.session) {
    res.json({ ok: true });
    return;
  }
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: "Failed to logout." });
      return;
    }
    res.json({ ok: true });
  });
}

async function me(req, res) {
  const user = getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }
  res.json({ ok: true, user });
}

async function changePassword(req, res) {
  const user = getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }

  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: "Current and new password are required." });
    return;
  }

  const fullUser = await userService.getUserByUsername(user.username);
  if (!fullUser) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }

  const ok = await bcrypt.compare(currentPassword, fullUser.password_hash);
  if (!ok) {
    res.status(401).json({ error: "Current password is incorrect." });
    return;
  }

  await userService.updateUserPassword(fullUser.id, newPassword, false);
  req.session.user.mustChangePassword = false;
  res.json({ ok: true });
}

module.exports = {
  login,
  logout,
  me,
  changePassword
};
