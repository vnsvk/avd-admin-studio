const routes = {
  "dashboard": "dashboard-panel",
  "vminventory": "vm-inventory-panel",
  "vmimage": "vm-image-panel",
  "savedconfig": "saved-configs-panel",
  "settings": "settings-panel",
  "users": "users-panel"
};

export const panelLabels = {
  "dashboard-panel": "Dashboard",
  "vm-inventory-panel": "VM Inventory",
  "vm-image-panel": "Image Factory",
  "saved-configs-panel": "Saved Configs",
  "settings-panel": "Settings",
  "users-panel": "Users"
};

export const panelRoutes = {
  "dashboard-panel": "/dashboard",
  "vm-inventory-panel": "/vminventory",
  "vm-image-panel": "/vmimage",
  "saved-configs-panel": "/savedconfig",
  "settings-panel": "/settings",
  "users-panel": "/users"
};

export function panelFromHash(hash) {
  const route = (hash || "").replace("#", "").toLowerCase() || "/dashboard";
  return routes[route.replace("/", "")] || "dashboard-panel";
}

export function hashFromPanel(panel) {
  return panelRoutes[panel] || "/dashboard";
}
