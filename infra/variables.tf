variable "subscription_id" {
  type        = string
  description = "Target subscription ID"
}

variable "location" {
  type        = string
  description = "Azure region"
  default     = "eastus"
}

variable "resource_group_name" {
  type        = string
  description = "Name of the existing Resource Group"
}

variable "vnet_id" {
  type        = string
  description = "(Optional) Subnet ID to use. If provided, subnet_name/vnet_name are ignored"
  default     = ""
}

variable "vnet_name" {
  type        = string
  description = "(Optional) VNet name if vnet_id not provided"
  default     = ""
}

variable "subnet_name" {
  type        = string
  description = "(Optional) Subnet name if vnet_id not provided"
  default     = ""
}

variable "create_vnet" {
  type        = bool
  description = "Create a VNet/subnet in target region when true (used when vnet_id is not provided)"
  default     = false
}

variable "vnet_address_space" {
  type        = string
  description = "Address space to use when creating a VNet"
  default     = "10.20.0.0/16"
}

variable "subnet_prefix" {
  type        = string
  description = "Address prefix for the created subnet"
  default     = "10.20.1.0/24"
}

variable "tags_json" {
  type        = string
  description = "Optional tags as JSON string"
  default     = "{}"
}

variable "vm_name" {
  type        = string
  description = "Name of the VM to create"
}

variable "vm_size" {
  type        = string
  description = "VM size (e.g., Standard_DS2_v2). Default uses a small general-purpose SKU to avoid regional capacity issues."
  default     = "Standard_B2s_v2"
}

variable "admin_username" {
  type        = string
  description = "Local admin username"
}

variable "admin_password" {
  type        = string
  description = "Local admin password"
  sensitive   = true
}

variable "public_ip_enabled" {
  type        = bool
  description = "Create Public IP for the VM"
  default     = false
}

variable "allow_rdp_cidrs" {
  type        = string
  description = "Comma-separated CIDRs allowed to RDP when public IP is enabled"
  default     = ""
}

variable "image_publisher" {
  type        = string
  description = "Marketplace image publisher"
}

variable "image_offer" {
  type        = string
  description = "Marketplace image offer"
}

variable "image_sku" {
  type        = string
  description = "Marketplace image SKU"
}

variable "image_version" {
  type        = string
  description = "Marketplace image version (default: latest)"
  default     = "latest"
}

variable "storage_account_name" {
  type        = string
  description = "Storage account (where artifacts are stored)"
}

variable "storage_container_name" {
  type        = string
  description = "Container name"
}

variable "storage_account_key" {
  type        = string
  description = "Optional storage account key (if using key)"
  default     = ""
  sensitive   = true
}

variable "storage_sas" {
  type        = string
  description = "Optional SAS token (preferred)"
  default     = ""
  sensitive   = true
}

variable "blob_prefix" {
  type        = string
  description = "Optional prefix/path under the container to download"
  default     = ""
}

variable "installscripts_repo_url" {
  type        = string
  description = "URL for InstallScripts repo to clone"
}

variable "adminscripts_repo_url" {
  type        = string
  description = "URL for AdminScripts repo to clone"
}

variable "github_pat" {
  type        = string
  description = "Optional GitHub PAT (required for private repos)"
  default     = ""
  sensitive   = true
}

variable "git_branch" {
  type        = string
  description = "Branch to checkout (default: main)"
  default     = "main"
}

variable "bootstrap_script_url" {
  type        = string
  description = "Public URL to bootstrap.ps1 (e.g., raw GitHub or blob SAS). If empty, manual run required."
  default     = ""
}

variable "bootstrap_command" {
  type        = string
  description = "Inline command to run on the VM (used for quick testing). If set, this command will be executed by the Custom Script Extension."
  default     = ""
  sensitive   = true
}

variable "use_cli" {
  type        = bool
  description = "If true, az CLI auth is used by provider"
  default     = true
}
