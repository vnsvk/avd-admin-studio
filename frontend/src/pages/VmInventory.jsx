import { useState } from "react";

export default function VmInventory({
  isActive,
  vmList,
  vmStatus,
  onRefresh,
  onCreateNew,
  onDeleteSelected,
  onUpdateSelected
}) {
  const [inventorySubscriptionId, setInventorySubscriptionId] = useState("");
  const [inventoryResourceGroup, setInventoryResourceGroup] = useState("");
  const [selectedNames, setSelectedNames] = useState([]);

  function toggleSelection(name) {
    setSelectedNames((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  }

  function handleRefresh() {
    setSelectedNames([]);
    onRefresh(inventorySubscriptionId.trim(), inventoryResourceGroup.trim());
  }

  return (
    <section id="vm-inventory-panel" className={`panel ${isActive ? "active" : ""}`}>
      <div className="card">
        <h2>VM Inventory</h2>
        <p>Refresh running VMs and manage power state or delete VMs.</p>
      </div>

      <div className="card">
        <div className="field-grid">
          <div>
            <label htmlFor="inventory_subscription_id">Subscription ID</label>
            <input
              id="inventory_subscription_id"
              name="inventory_subscription_id"
              type="text"
              placeholder="Use Image Factory value if empty"
              value={inventorySubscriptionId}
              onChange={(e) => setInventorySubscriptionId(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="inventory_resource_group">Resource Group</label>
            <input
              id="inventory_resource_group"
              name="inventory_resource_group"
              type="text"
              placeholder="Optional (use Image Factory if empty)"
              value={inventoryResourceGroup}
              onChange={(e) => setInventoryResourceGroup(e.target.value)}
            />
          </div>
        </div>

        <div className="toolbar">
          <div className="actions">
            <button type="button" className="ghost" onClick={onCreateNew}>Create New</button>
            <button type="button" onClick={handleRefresh}>Refresh Running VMs</button>
            <button
              type="button"
              className="ghost"
              onClick={() => onUpdateSelected("start", selectedNames, inventorySubscriptionId.trim(), inventoryResourceGroup.trim())}
            >
              Start Selected
            </button>
            <button
              type="button"
              className="ghost"
              onClick={() => onUpdateSelected("stop", selectedNames, inventorySubscriptionId.trim(), inventoryResourceGroup.trim())}
            >
              Stop Selected
            </button>
            <button
              type="button"
              className="danger"
              onClick={() => onDeleteSelected(selectedNames, inventorySubscriptionId.trim(), inventoryResourceGroup.trim())}
            >
              Delete Selected
            </button>
          </div>
          <span className="pill" aria-live="polite">{vmStatus}</span>
        </div>

        <div className="hint-row">
          <span className="hint">Deletes run via Azure CLI and do not update Terraform state.</span>
          <span className="hint">Resource Group is optional; list all running VMs if empty.</span>
        </div>

        {vmList.length === 0 ? (
          <div className="empty-state">No data loaded.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Select</th>
                  <th>Name</th>
                  <th>Resource Group</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {vmList.map((vm) => (
                  <tr key={`${vm.name}-${vm.resourceGroup}`}
                      >
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedNames.includes(vm.name)}
                        onChange={() => toggleSelection(vm.name)}
                      />
                    </td>
                    <td>{vm.name || ""}</td>
                    <td>{vm.resourceGroup || ""}</td>
                    <td>{vm.location || ""}</td>
                    <td><span className="pill">{vm.powerState || "unknown"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
