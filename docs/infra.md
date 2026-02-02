# Infrastructure (Terraform)

Terraform lives in `infra/`.

## Typical workflow

```bash
terraform -chdir=infra init
terraform -chdir=infra plan -out tfplan
terraform -chdir=infra apply tfplan
```

## Variables

- Copy `infra/terraform.tfvars.example` to `infra/terraform.tfvars` and fill values.
- Do not commit `terraform.tfvars` or state files.
- `bootstrap_command` is marked sensitive and is passed via protected settings.

## State

- Local state is ignored by git.
- Optional: configure remote state in Azure Storage.
