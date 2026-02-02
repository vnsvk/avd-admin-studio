export default function Settings({
  isActive,
  settings,
  onChange,
  onSave,
  onClear,
  onValidate,
  status,
  hasStoredClientSecret,
  hasStoredGithubPat
}) {
  function updateField(key, value) {
    onChange((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <section id="settings-panel" className={`panel ${isActive ? "active" : ""}`}>
      <div className="card">
        <h2>Settings</h2>
        <p>Store Client ID and Client Secret for infrastructure actions.</p>
      </div>

      <div className="card">
        <div className="field-grid">
          <div>
            <label htmlFor="client_id">Client ID</label>
            <input
              id="client_id"
              name="client_id"
              type="text"
              placeholder="App registration client ID"
              value={settings.clientId}
              onChange={(e) => updateField("clientId", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="client_secret">Client Secret</label>
            <input
              id="client_secret"
              name="client_secret"
              type="password"
              placeholder={hasStoredClientSecret ? "Stored locally" : "Enter secret"}
              value={settings.clientSecret}
              onChange={(e) => updateField("clientSecret", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="tenant_id">Tenant ID</label>
            <input
              id="tenant_id"
              name="tenant_id"
              type="text"
              placeholder="Azure tenant ID"
              value={settings.tenantId}
              onChange={(e) => updateField("tenantId", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="settings_subscription_id">Default Subscription ID</label>
            <input
              id="settings_subscription_id"
              name="settings_subscription_id"
              type="text"
              placeholder="Optional"
              value={settings.subscriptionId}
              onChange={(e) => updateField("subscriptionId", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="settings_github_pat">GitHub PAT</label>
            <input
              id="settings_github_pat"
              name="settings_github_pat"
              type="password"
              placeholder={hasStoredGithubPat ? "Stored locally" : "Optional"}
              value={settings.githubPat}
              onChange={(e) => updateField("githubPat", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="settings_storage_account_name">Storage Account Name</label>
            <input
              id="settings_storage_account_name"
              name="settings_storage_account_name"
              type="text"
              placeholder="For state + backups"
              value={settings.storageAccountName}
              onChange={(e) => updateField("storageAccountName", e.target.value)}
            />
          </div>
        </div>

        <div className="toolbar">
          <div className="actions">
            <button type="button" onClick={onSave}>Save Settings</button>
            <button type="button" className="ghost" onClick={onValidate}>Validate</button>
            <button type="button" className="ghost danger" onClick={onClear}>Clear</button>
          </div>
          <span className="pill" aria-live="polite">{status}</span>
        </div>
      </div>
    </section>
  );
}
