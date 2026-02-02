#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${PORT:-3000}"
DB_NAME="${POSTGRES_DB:-avd_automation}"
DB_USER="${POSTGRES_USER:-avd_app}"
DB_PASS="${POSTGRES_PASSWORD:-avd_app_pass}"

echo "==> Working directory: ${ROOT}"

if ! command -v sudo >/dev/null 2>&1; then
  echo "sudo is required to install packages and manage PostgreSQL."
  exit 1
fi

if ! command -v psql >/dev/null 2>&1; then
  echo "==> Installing PostgreSQL..."
  sudo apt-get update -y
  sudo apt-get install -y postgresql postgresql-contrib
fi

echo "==> Ensuring PostgreSQL service is running..."
sudo systemctl enable --now postgresql

echo "==> Creating database user/db if missing..."
USER_EXISTS="$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'")"
if [[ "${USER_EXISTS}" != "1" ]]; then
  sudo -u postgres psql -c "CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASS}';"
fi

DB_EXISTS="$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'")"
if [[ "${DB_EXISTS}" != "1" ]]; then
  sudo -u postgres psql -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};"
fi

ENV_PATH="${ROOT}/.env"
if [[ ! -f "${ENV_PATH}" ]]; then
  cat > "${ENV_PATH}" <<EOF
PORT=${PORT}
POSTGRES_DB=${DB_NAME}
POSTGRES_USER=${DB_USER}
POSTGRES_PASSWORD=${DB_PASS}
EOF
  echo "==> Wrote ${ENV_PATH}"
else
  echo "==> ${ENV_PATH} already exists; leaving as-is."
fi

if ! command -v node >/dev/null 2>&1; then
  echo "==> Installing Node.js and npm..."
  sudo apt-get install -y nodejs npm
fi

cd "${ROOT}"
if [[ ! -d node_modules ]]; then
  echo "==> Installing Node dependencies..."
  npm install
fi

if command -v ss >/dev/null 2>&1 && ss -ltn | grep -q ":${PORT} "; then
  echo "==> Port ${PORT} is already in use; skipping server start."
else
  echo "==> Starting server on port ${PORT}..."
  nohup npm start > "${ROOT}/server.log" 2>&1 &
  echo "==> Server starting; logs: ${ROOT}/server.log"
fi

echo "==> Done."
