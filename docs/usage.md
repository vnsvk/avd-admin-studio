# Usage

## Settings tab

Configure credentials and integrations:
- Azure Client ID / Client Secret / Tenant ID
- Default Subscription ID (optional)
- GitHub PAT (for private repo access)
- Storage Account Name (used with Azure AD auth)

Actions:
- **Save** stores values in the database.
- **Validate** runs a service principal login and account check.
- **Clear** removes stored values.

## Storage account access

Grant the service principal `Storage Blob Data Contributor` (or Owner)
role on the storage account so container creation works.

## Image Factory

- Fill the form and click **Run VM Image Flow**.
- Use **Save New** to store a config.
- Use **Update Selected** to update the currently loaded config.

## Saved Configs

- Lists saved configs from Postgres.
- Select a config and click **Load Selected** to apply it to the form.
- **Delete Selected** removes it.

## VM Inventory

- Provide Subscription ID and Resource Group (or reuse Image Factory values).
- **Refresh Running VMs** loads current VMs.
- **Start/Stop/Delete Selected** updates selected VMs.

## Notes

- Saved configs and settings are stored in Postgres.
- For production, prefer Azure Key Vault for secrets.
- Bootstrap commands are treated as sensitive and passed via Terraform protected settings.
