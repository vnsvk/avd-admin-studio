const fs = require("fs");
const { Pool } = require("pg");
const { SAVED_CONFIGS_PATH } = require("../config/paths");

const DB_ENABLED = Boolean(process.env.PGHOST || process.env.DATABASE_URL);
const pool = DB_ENABLED
  ? new Pool({
      host: process.env.PGHOST,
      port: process.env.PGPORT ? Number(process.env.PGPORT) : undefined,
      database: process.env.PGDATABASE,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      connectionString: process.env.DATABASE_URL
    })
  : null;

async function initDb() {
  if (!DB_ENABLED || !pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS saved_configs (
      name TEXT PRIMARY KEY,
      values JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    )
  `);

  const { rows } = await pool.query("SELECT COUNT(*) AS count FROM saved_configs");
  const count = Number(rows[0]?.count || 0);
  if (count === 0) {
    const legacy = readSavedConfigsFile();
    if (legacy.length) {
      for (const config of legacy) {
        await pool.query(
          `
          INSERT INTO saved_configs (name, values, updated_at)
          VALUES ($1, $2, $3)
          ON CONFLICT (name) DO NOTHING
          `,
          [config.name, config.values || {}, config.updatedAt || new Date().toISOString()]
        );
      }
    }
  }
}

function readSavedConfigsFile() {
  if (!fs.existsSync(SAVED_CONFIGS_PATH)) {
    return [];
  }

  try {
    const raw = fs.readFileSync(SAVED_CONFIGS_PATH, "utf8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (_err) {
    return [];
  }
}

function writeSavedConfigsFile(configs) {
  fs.writeFileSync(SAVED_CONFIGS_PATH, `${JSON.stringify(configs, null, 2)}\n`, "utf8");
}

async function readSavedConfigs() {
  if (!DB_ENABLED || !pool) {
    return readSavedConfigsFile();
  }
  const { rows } = await pool.query(
    "SELECT name, values, updated_at FROM saved_configs ORDER BY updated_at DESC"
  );
  return rows.map((row) => ({
    name: row.name,
    values: row.values || {},
    updatedAt: row.updated_at
  }));
}

async function saveConfigEntry(entry, overwrite) {
  if (!DB_ENABLED || !pool) {
    const configs = readSavedConfigsFile();
    const existingIndex = configs.findIndex((config) => config.name === entry.name);
    if (existingIndex !== -1 && !overwrite) {
      throw new Error("CONFIG_EXISTS");
    }
    if (existingIndex === -1) {
      configs.push(entry);
    } else {
      configs[existingIndex] = entry;
    }
    writeSavedConfigsFile(configs);
    return;
  }

  if (!overwrite) {
    const existing = await pool.query("SELECT 1 FROM saved_configs WHERE name = $1", [entry.name]);
    if (existing.rowCount > 0) {
      throw new Error("CONFIG_EXISTS");
    }
  }

  await pool.query(
    `
    INSERT INTO saved_configs (name, values, updated_at)
    VALUES ($1, $2, $3)
    ON CONFLICT (name)
    DO UPDATE SET values = EXCLUDED.values, updated_at = EXCLUDED.updated_at
    `,
    [entry.name, entry.values, entry.updatedAt]
  );
}

async function updateConfigEntry(currentName, updatedEntry) {
  if (!DB_ENABLED || !pool) {
    const configs = readSavedConfigsFile();
    const existingIndex = configs.findIndex((config) => config.name === currentName);
    if (existingIndex === -1) {
      throw new Error("CONFIG_NOT_FOUND");
    }
    if (
      updatedEntry.name !== currentName
      && configs.some((config) => config.name === updatedEntry.name)
    ) {
      throw new Error("CONFIG_EXISTS");
    }
    configs[existingIndex] = updatedEntry;
    writeSavedConfigsFile(configs);
    return;
  }

  const existing = await pool.query("SELECT 1 FROM saved_configs WHERE name = $1", [currentName]);
  if (existing.rowCount === 0) {
    throw new Error("CONFIG_NOT_FOUND");
  }
  if (updatedEntry.name !== currentName) {
    const nameCheck = await pool.query("SELECT 1 FROM saved_configs WHERE name = $1", [
      updatedEntry.name
    ]);
    if (nameCheck.rowCount > 0) {
      throw new Error("CONFIG_EXISTS");
    }
  }

  await pool.query(
    `
    UPDATE saved_configs
    SET name = $1, values = $2, updated_at = $3
    WHERE name = $4
    `,
    [updatedEntry.name, updatedEntry.values, updatedEntry.updatedAt, currentName]
  );
}

async function deleteConfigEntry(name) {
  if (!DB_ENABLED || !pool) {
    const configs = readSavedConfigsFile();
    const filtered = configs.filter((config) => config.name !== name);
    if (filtered.length === configs.length) {
      throw new Error("CONFIG_NOT_FOUND");
    }
    writeSavedConfigsFile(filtered);
    return;
  }

  const result = await pool.query("DELETE FROM saved_configs WHERE name = $1", [name]);
  if (result.rowCount === 0) {
    throw new Error("CONFIG_NOT_FOUND");
  }
}

async function upsertSetting(key, value) {
  if (!DB_ENABLED || !pool) return;
  await pool.query(
    `
    INSERT INTO settings (key, value, updated_at)
    VALUES ($1, $2, $3)
    ON CONFLICT (key)
    DO UPDATE SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at
    `,
    [key, value, new Date().toISOString()]
  );
}

async function readSetting(key) {
  if (!DB_ENABLED || !pool) return null;
  const { rows } = await pool.query("SELECT value FROM settings WHERE key = $1", [key]);
  return rows[0] ? rows[0].value : null;
}

async function clearSetting(key) {
  if (!DB_ENABLED || !pool) return;
  await pool.query("DELETE FROM settings WHERE key = $1", [key]);
}

module.exports = {
  DB_ENABLED,
  pool,
  initDb,
  readSavedConfigs,
  saveConfigEntry,
  updateConfigEntry,
  deleteConfigEntry,
  upsertSetting,
  readSetting,
  clearSetting
};
