const fields = [
  { key: "subscription_id", type: "string" },
  { key: "location", type: "string" },
  { key: "resource_group_name", type: "string" },
  { key: "vnet_id", type: "string" },
  { key: "vnet_name", type: "string" },
  { key: "subnet_name", type: "string" },
  { key: "create_vnet", type: "bool" },
  { key: "tags_json", type: "string" },
  { key: "vm_name", type: "string" },
  { key: "vm_size", type: "string" },
  { key: "admin_username", type: "string" },
  { key: "admin_password", type: "string" },
  { key: "public_ip_enabled", type: "bool" },
  { key: "allow_rdp_cidrs", type: "string" },
  { key: "image_publisher", type: "string" },
  { key: "image_offer", type: "string" },
  { key: "image_sku", type: "string" },
  { key: "image_version", type: "string" },
  { key: "storage_account_name", type: "string" },
  { key: "storage_container_name", type: "string" },
  { key: "storage_account_key", type: "string" },
  { key: "storage_sas", type: "string" },
  { key: "blob_prefix", type: "string" },
  { key: "installscripts_repo_url", type: "string" },
  { key: "adminscripts_repo_url", type: "string" },
  { key: "github_pat", type: "string" },
  { key: "git_branch", type: "string" },
  { key: "bootstrap_script_url", type: "string" },
  { key: "bootstrap_command", type: "heredoc" },
  { key: "use_cli", type: "bool" }
];

const sensitiveKeys = new Set([
  "admin_password",
  "storage_account_key",
  "storage_sas",
  "github_pat"
]);

module.exports = {
  fields,
  sensitiveKeys
};
