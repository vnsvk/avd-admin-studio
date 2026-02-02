const navItems = [
  { id: "dashboard-panel", label: "Dashboard", sub: "Overview" },
  { id: "vm-inventory-panel", label: "VM Inventory", sub: "Start/Stop/Delete" },
  { id: "vm-image-panel", label: "Image Factory", sub: "Build VM Images" },
  { id: "saved-configs-panel", label: "Saved Configs", sub: "Library" }
];

export default function Sidebar({ activePanel, onSelect, isAdmin }) {
  const modules = isAdmin
    ? [...navItems, { id: "users-panel", label: "Users", sub: "Access Control" }]
    : navItems;

  return (
    <aside className="app-nav">
      <div className="brand">
        <div>
          <strong>AVD Admin Studio</strong>
        </div>
      </div>

      <div className="nav-section">
        <h4>Modules</h4>
        {modules.map((item) => (
          <button
            key={item.id}
            className={`nav-item service-btn ${activePanel === item.id ? "active" : ""}`}
            type="button"
            onClick={() => onSelect(item.id)}
          >
            {item.label} <small>{item.sub}</small>
          </button>
        ))}
      </div>

      <div className="nav-footer">
        <button
          className={`nav-item ghost service-btn ${activePanel === "settings-panel" ? "active" : ""}`}
          type="button"
          onClick={() => onSelect("settings-panel")}
        >
          Settings <small>Credentials</small>
        </button>
      </div>
    </aside>
  );
}
