export default function SavedConfigs({
  isActive,
  configs,
  configStatus,
  selectedConfigName,
  onSelectConfig,
  onLoad,
  onDelete
}) {
  return (
    <section id="saved-configs-panel" className={`panel ${isActive ? "active" : ""}`}>
      <div className="card">
        <h2>Saved Config Library</h2>
        <p>Store reusable configurations and load them into Image Factory.</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="actions">
            <button type="button" className="ghost" onClick={onLoad}>Load Selected</button>
            <button type="button" className="ghost danger" onClick={onDelete}>Delete Selected</button>
          </div>
          <span className="pill" aria-live="polite">{configStatus}</span>
        </div>

        {configs.length === 0 ? (
          <div className="empty-state">No saved configs.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Select</th>
                  <th>Name</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {configs.map((config) => {
                  const updated = config.updatedAt ? new Date(config.updatedAt).toLocaleString() : "unknown";
                  return (
                    <tr key={config.name}>
                      <td>
                        <input
                          type="radio"
                          name="config-select"
                          checked={selectedConfigName === config.name}
                          onChange={() => onSelectConfig(config.name)}
                        />
                      </td>
                      <td>{config.name}</td>
                      <td>{updated}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
