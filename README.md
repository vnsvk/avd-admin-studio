# AVD Admin Studio

A web UI and API for AVD image automation and VM lifecycle actions.
The app provides:
- Image Factory runs (PowerShell + Terraform)
- VM inventory start/stop/delete via Azure CLI
- Saved config library backed by Postgres
- Settings store for Azure credentials, GitHub PAT, and storage config

## Quick start (Docker)

1) Ensure Docker is installed and running.
2) From the repo root:

```bash
docker compose up -d --build
```

3) Open:
- http://localhost:3000

Login:
- Default credentials: `admin` / `admin`
- You will be prompted to change the password on first login.

## Credentials setup

1) Create an Azure app registration and service principal:

```powershell
.\scripts\create_azure_app.ps1 -SubscriptionId "<SUBSCRIPTION_ID>"
```

2) In the UI Settings tab, enter:
- Client ID
- Client Secret
- Tenant ID
- (Optional) Default Subscription ID
- Click Save, then Validate.

3) Storage account access:
- Assign the service principal `Storage Blob Data Contributor` (or Owner)
  role on the storage account.
- Enter Storage Account Name and save; the app will create `terraform-state`
  and `pg-backups` containers if missing.

## Secrets hygiene

- No secrets are committed to the repo.
- `.env` and `terraform.tfvars` are ignored by git.
- The bootstrap command is passed via Terraform **protected settings** and is
  treated as sensitive in plans and logs.

## How it works (high level)

- UI (frontend) calls API endpoints on the Node server and is built into frontend/dist.
- Saved configs are stored in Postgres when DB is enabled.
- Azure credentials are stored in Postgres and injected into:
  - Azure CLI commands for inventory actions
  - PowerShell runner for image build flow
- Settings can also store GitHub PAT and storage account info.

## Repo structure

- app/            Node API + PowerShell runner
- frontend/       React + Vite UI (builds to frontend/dist)
- scripts/        Admin scripts (Azure app creation, bootstrap, setup)
- infra/          Terraform configuration
- docs/           Documentation
- docker-compose.yml
- Dockerfile
- .env.template   Environment template (do not delete)

## Documentation

- docs/setup.md
- docs/usage.md
- docs/architecture.md
- docs/infra.md

## Notes

- The app requires Azure CLI inside the container (installed in Dockerfile).
- Postgres is used for saved configs and settings.
- Terraform state is not tracked in git.
