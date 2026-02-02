export default function ImageFactory({
  isActive,
  formValues,
  onFieldChange,
  includeSecrets,
  onIncludeSecrets,
  configName,
  onConfigName,
  status,
  log,
  onRun,
  onSaveConfig,
  onUpdateConfig,
  onLoadLastRun,
  configStatus,
  showUpdate
}) {
  return (
    <section id="vm-image-panel" className={`panel ${isActive ? "active" : ""}`}>
      <div className="card">
        <h2>Image Factory</h2>
        <p>Launch a new VM image build. Save configurations for faster repeat runs.</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="actions">
            {!showUpdate && (
              <button type="button" onClick={onSaveConfig}>Save New</button>
            )}
            {showUpdate && (
              <button type="button" className="ghost" onClick={onUpdateConfig}>Update Selected</button>
            )}
            <button type="button" className="ghost" onClick={onLoadLastRun}>Load Last Run</button>
          </div>
          <span className="pill" aria-live="polite">{configStatus}</span>
        </div>

        <div className="field-grid">
          <div>
            <label htmlFor="config_name">Config Name</label>
            <input
              id="config_name"
              name="config_name"
              type="text"
              value={configName}
              onChange={(e) => onConfigName(e.target.value)}
              placeholder="e.g. eastus2-standard"
            />
          </div>
          <div>
            <label htmlFor="include_secrets">Include Secrets</label>
            <select
              id="include_secrets"
              name="include_secrets"
              value={includeSecrets}
              onChange={(e) => onIncludeSecrets(e.target.value)}
            >
              <option value="false">false</option>
              <option value="true">true</option>
            </select>
          </div>
        </div>

        <form id="run-form" onSubmit={onRun}>
          <div className="field-grid">
            <div>
              <label htmlFor="subscription_id">Subscription ID</label>
              <input
                id="subscription_id"
                name="subscription_id"
                type="text"
                required
                value={formValues.subscription_id}
                onChange={(e) => onFieldChange("subscription_id", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                type="text"
                required
                value={formValues.location}
                onChange={(e) => onFieldChange("location", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="resource_group_name">Resource Group Name</label>
              <input
                id="resource_group_name"
                name="resource_group_name"
                type="text"
                required
                value={formValues.resource_group_name}
                onChange={(e) => onFieldChange("resource_group_name", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="vnet_id">VNet/Subnet ID</label>
              <input
                id="vnet_id"
                name="vnet_id"
                type="text"
                placeholder="Optional"
                value={formValues.vnet_id}
                onChange={(e) => onFieldChange("vnet_id", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="vnet_name">VNet Name</label>
              <input
                id="vnet_name"
                name="vnet_name"
                type="text"
                placeholder="Optional"
                value={formValues.vnet_name}
                onChange={(e) => onFieldChange("vnet_name", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="subnet_name">Subnet Name</label>
              <input
                id="subnet_name"
                name="subnet_name"
                type="text"
                placeholder="Optional"
                value={formValues.subnet_name}
                onChange={(e) => onFieldChange("subnet_name", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="create_vnet">Create VNet</label>
              <select
                id="create_vnet"
                name="create_vnet"
                value={formValues.create_vnet}
                onChange={(e) => onFieldChange("create_vnet", e.target.value)}
              >
                <option value="false">false</option>
                <option value="true">true</option>
              </select>
            </div>

            <div>
              <label htmlFor="tags_json">Tags JSON</label>
              <input
                id="tags_json"
                name="tags_json"
                type="text"
                placeholder="{}"
                value={formValues.tags_json}
                onChange={(e) => onFieldChange("tags_json", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="vm_name">VM Name</label>
              <input
                id="vm_name"
                name="vm_name"
                type="text"
                required
                value={formValues.vm_name}
                onChange={(e) => onFieldChange("vm_name", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="vm_size">VM Size</label>
              <input
                id="vm_size"
                name="vm_size"
                type="text"
                required
                value={formValues.vm_size}
                onChange={(e) => onFieldChange("vm_size", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="admin_username">Admin Username</label>
              <input
                id="admin_username"
                name="admin_username"
                type="text"
                required
                value={formValues.admin_username}
                onChange={(e) => onFieldChange("admin_username", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="admin_password">Admin Password</label>
              <input
                id="admin_password"
                name="admin_password"
                type="password"
                required
                value={formValues.admin_password}
                onChange={(e) => onFieldChange("admin_password", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="public_ip_enabled">Public IP Enabled</label>
              <select
                id="public_ip_enabled"
                name="public_ip_enabled"
                value={formValues.public_ip_enabled}
                onChange={(e) => onFieldChange("public_ip_enabled", e.target.value)}
              >
                <option value="false">false</option>
                <option value="true">true</option>
              </select>
            </div>

            <div>
              <label htmlFor="allow_rdp_cidrs">Allow RDP CIDRs</label>
              <input
                id="allow_rdp_cidrs"
                name="allow_rdp_cidrs"
                type="text"
                placeholder="0.0.0.0/0"
                value={formValues.allow_rdp_cidrs}
                onChange={(e) => onFieldChange("allow_rdp_cidrs", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="image_publisher">Image Publisher</label>
              <input
                id="image_publisher"
                name="image_publisher"
                type="text"
                required
                value={formValues.image_publisher}
                onChange={(e) => onFieldChange("image_publisher", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="image_offer">Image Offer</label>
              <input
                id="image_offer"
                name="image_offer"
                type="text"
                required
                value={formValues.image_offer}
                onChange={(e) => onFieldChange("image_offer", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="image_sku">Image SKU</label>
              <input
                id="image_sku"
                name="image_sku"
                type="text"
                required
                value={formValues.image_sku}
                onChange={(e) => onFieldChange("image_sku", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="image_version">Image Version</label>
              <input
                id="image_version"
                name="image_version"
                type="text"
                required
                value={formValues.image_version}
                onChange={(e) => onFieldChange("image_version", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="storage_account_name">Storage Account Name</label>
              <input
                id="storage_account_name"
                name="storage_account_name"
                type="text"
                placeholder="Optional (defaults to Settings)"
                value={formValues.storage_account_name}
                onChange={(e) => onFieldChange("storage_account_name", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="storage_container_name">Storage Container Name</label>
              <input
                id="storage_container_name"
                name="storage_container_name"
                type="text"
                required
                value={formValues.storage_container_name}
                onChange={(e) => onFieldChange("storage_container_name", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="blob_prefix">Blob Prefix</label>
              <input
                id="blob_prefix"
                name="blob_prefix"
                type="text"
                placeholder="Optional"
                value={formValues.blob_prefix}
                onChange={(e) => onFieldChange("blob_prefix", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="installscripts_repo_url">InstallScripts Repo URL</label>
              <input
                id="installscripts_repo_url"
                name="installscripts_repo_url"
                type="text"
                required
                value={formValues.installscripts_repo_url}
                onChange={(e) => onFieldChange("installscripts_repo_url", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="adminscripts_repo_url">AdminScripts Repo URL</label>
              <input
                id="adminscripts_repo_url"
                name="adminscripts_repo_url"
                type="text"
                required
                value={formValues.adminscripts_repo_url}
                onChange={(e) => onFieldChange("adminscripts_repo_url", e.target.value)}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <span className="hint">Uses GitHub PAT from Settings for private repos.</span>
            </div>
            <div>
              <label htmlFor="git_branch">Git Branch</label>
              <input
                id="git_branch"
                name="git_branch"
                type="text"
                required
                value={formValues.git_branch}
                onChange={(e) => onFieldChange("git_branch", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="bootstrap_script_url">Bootstrap Script URL</label>
              <input
                id="bootstrap_script_url"
                name="bootstrap_script_url"
                type="text"
                placeholder="Optional"
                value={formValues.bootstrap_script_url}
                onChange={(e) => onFieldChange("bootstrap_script_url", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="use_cli">Use Azure CLI Auth</label>
              <select
                id="use_cli"
                name="use_cli"
                value={formValues.use_cli}
                onChange={(e) => onFieldChange("use_cli", e.target.value)}
              >
                <option value="true">true</option>
                <option value="false">false</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="bootstrap_command">Bootstrap Command</label>
            <textarea
              id="bootstrap_command"
              name="bootstrap_command"
              placeholder="Optional: multi-line command"
              value={formValues.bootstrap_command}
              onChange={(e) => onFieldChange("bootstrap_command", e.target.value)}
            />
          </div>

          <div className="actions">
            <button id="run-btn" type="submit">Run VM Image Flow</button>
            <span className="pill" aria-live="polite">{status}</span>
          </div>
        </form>

        <pre className="log">{log}</pre>
      </div>
    </section>
  );
}
