const bcrypt = require("bcryptjs");
const { pool } = require("../db");

async function getUserByUsername(username) {
  const { rows } = await pool.query(
    "SELECT id, username, password_hash, role, must_change_password, created_at FROM users WHERE username = $1",
    [username]
  );
  return rows[0] || null;
}

async function getUserById(id) {
  const { rows } = await pool.query(
    "SELECT id, username, role, must_change_password, created_at FROM users WHERE id = $1",
    [id]
  );
  return rows[0] || null;
}

async function listUsers() {
  const { rows } = await pool.query(
    "SELECT id, username, role, must_change_password, created_at FROM users ORDER BY created_at ASC"
  );
  return rows;
}

async function createUser({ username, password, role }) {
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    "INSERT INTO users (username, password_hash, role, must_change_password) VALUES ($1, $2, $3, $4) RETURNING id, username, role, must_change_password, created_at",
    [username, hash, role, true]
  );
  return rows[0];
}

async function deleteUser(id) {
  await pool.query("DELETE FROM users WHERE id = $1", [id]);
}

async function updateUserPassword(id, newPassword, requireChange = false) {
  const hash = await bcrypt.hash(newPassword, 10);
  await pool.query(
    "UPDATE users SET password_hash = $1, must_change_password = $2 WHERE id = $3",
    [hash, requireChange, id]
  );
}

async function updateUserRole(id, role) {
  await pool.query("UPDATE users SET role = $1 WHERE id = $2", [role, id]);
}

module.exports = {
  getUserByUsername,
  getUserById,
  listUsers,
  createUser,
  deleteUser,
  updateUserPassword,
  updateUserRole
};
