export default function Dashboard({ isActive, vmStatus, onRefresh, onOpenInventory, onCreateNew, onOpenConfigs }) {
  return (
    <section id="dashboard-panel" className={`panel ${isActive ? "active" : ""}`}>
      <div className="grid-3">
        <div className="card">
          <h2>VM Health</h2>
          <p>Quick snapshot of running VMs by subscription / RG.</p>
          <div className="toolbar">
            <div className="actions">
              <button type="button" onClick={onRefresh}>Refresh VMs</button>
              <button type="button" className="ghost" onClick={onOpenInventory}>Open Inventory</button>
            </div>
            <span className="pill">{vmStatus}</span>
          </div>
        </div>

        <div className="card">
          <h2>Recent Runs</h2>
          <p>Execution output will appear in Image Factory logs.</p>
          <div className="hint-row">
            <span className="hint">Streamed output</span>
            <span className="hint">Status badges</span>
            <span className="hint">Safe defaults</span>
          </div>
        </div>

        <div className="card">
          <h2>Quick Actions</h2>
          <p>Jump to common tasks in one click.</p>
          <div className="actions" style={{ marginTop: "12px" }}>
            <button type="button" onClick={onCreateNew}>Create New Image</button>
            <button type="button" className="ghost" onClick={onOpenConfigs}>Open Configs</button>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: "16px" }}>
        <h2>Activity & Notes</h2>
        <p>Use modules on the left. This area can become audit logs later.</p>
        <div className="hint-row" style={{ marginTop: "12px" }}>
          <span className="hint">Tip: Save configs for repeatable image builds.</span>
          <span className="hint">Tip: Inventory actions run via Azure CLI.</span>
        </div>
      </div>
    </section>
  );
}
