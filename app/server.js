const express = require("express");
const path = require("path");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const { initDb, pool, DB_ENABLED } = require("./db");
const { resolveStaticDir } = require("./config/paths");
const { requireAuth } = require("./middleware/auth");
const userService = require("./services/userService");
const bcrypt = require("bcryptjs");

const configRoutes = require("./routes/configRoutes");
const configsRoutes = require("./routes/configsRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const vmsRoutes = require("./routes/vmsRoutes");
const runRoutes = require("./routes/runRoutes");
const authRoutes = require("./routes/authRoutes");
const usersRoutes = require("./routes/usersRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
const staticDir = resolveStaticDir();
const SESSION_SECRET = process.env.SESSION_SECRET || "dev-session-secret";

app.use(express.json({ limit: "2mb" }));

if (DB_ENABLED && pool) {
  app.use(
    session({
      store: new PgSession({ pool, createTableIfMissing: true }),
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false
      }
    })
  );
}

app.use(express.static(staticDir));

app.use(authRoutes);
app.use(usersRoutes);

app.use(requireAuth);
app.use(configRoutes);
app.use(configsRoutes);
app.use(settingsRoutes);
app.use(vmsRoutes);
app.use(runRoutes);

app.get("/", (_req, res) => {
  res.sendFile(path.join(staticDir, "index.html"));
});

async function ensureDefaultAdmin() {
  if (!DB_ENABLED || !pool) return;
  const { rows } = await pool.query("SELECT COUNT(*) AS count FROM users");
  const count = Number(rows[0]?.count || 0);
  if (count === 0) {
    const hash = await bcrypt.hash("admin", 10);
    await pool.query(
      "INSERT INTO users (username, password_hash, role, must_change_password) VALUES ($1, $2, $3, $4)",
      ["admin", hash, "admin", true]
    );
  }
}

async function start() {
  try {
    await initDb();
    if (DB_ENABLED && pool) {
      await pool.query("CREATE EXTENSION IF NOT EXISTS pgcrypto");
      await pool.query(
        "CREATE TABLE IF NOT EXISTS users (id UUID DEFAULT gen_random_uuid() PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL, must_change_password BOOLEAN NOT NULL DEFAULT true, created_at TIMESTAMPTZ NOT NULL DEFAULT now())"
      );
    }
    await ensureDefaultAdmin();
    app.listen(PORT, () => {
      console.log(`Server listening at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to initialize server:", err.message);
    process.exit(1);
  }
}

start();
