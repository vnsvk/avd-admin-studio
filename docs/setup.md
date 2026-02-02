# Setup

This project runs as a Dockerized Node API + Postgres + React UI.
Use the UI to configure Azure credentials, GitHub PAT, and storage settings.

## Prerequisites

- Docker Desktop (Windows/Mac) or Docker Engine (Linux)
- Azure subscription with permissions to create app registrations and role assignments

## Quick start (Docker)

From the repo root:

```bash
docker compose up -d --build
```

Open: http://localhost:3000

## Azure app registration

Create a service principal scoped to your subscription:

```powershell
.\scripts\create_azure_app.ps1 -SubscriptionId "<SUBSCRIPTION_ID>"
```

The script outputs:
- Client ID
- Client Secret
- Tenant ID

Paste these into the Settings tab and click **Save**, then **Validate**.

> Secrets are stored in Postgres and are **not** committed to the repo.
> Terraform plans redact sensitive values.

## Storage account access (RBAC)

The app uses the **same Client ID/Secret** to create storage containers via Azure AD.
Grant the service principal one of these roles on the **storage account**:

- `Storage Blob Data Contributor` (recommended)
- `Storage Blob Data Owner`

Once assigned, enter **Storage Account Name** in Settings and save.
The app will create (if missing):
- `terraform-state`
- `pg-backups`

## Local (non-Docker) run (optional)

If you run the Node server locally, ensure:
- `az` CLI is installed on your machine
- PostgreSQL is reachable

The validation endpoint uses `az login --service-principal`.
