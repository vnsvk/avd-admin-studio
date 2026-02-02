# Architecture

## Components

- **UI**: `frontend/` (React + Vite) builds to `frontend/dist` and is served by the Node API.
- **API**: `app/server.js` handles REST endpoints and orchestrates CLI/PS runs.
- **Postgres**: stores saved configs and settings.
- **Azure CLI**: used for VM inventory actions and settings validation.
- **PowerShell runner**: executes automation scripts for image build flows.

## Data flow

- UI calls API endpoints (fetch) for configs, settings, and actions.
- Settings are saved in Postgres and injected into CLI/PowerShell operations.
- Saved configs are stored in Postgres and can be loaded back into the UI.

## Key endpoints

- `POST /run` — run image factory flow
- `GET /vms` — list VMs
- `POST /vms/:name/start` — start VM
- `POST /vms/:name/stop` — stop VM
- `DELETE /vms/:name` — delete VM
- `GET /saved-configs` — list configs
- `POST /saved-configs` — save config
- `PUT /saved-configs/:name` — update config
- `DELETE /saved-configs/:name` — delete config
- `GET /settings/azure-credentials` — load settings
- `POST /settings/azure-credentials` — save settings
- `POST /settings/azure-credentials/validate` — validate creds

## Security notes

- Secrets are stored in the database. For production, use Key Vault.
- Limit role assignments to the minimum required scope.

