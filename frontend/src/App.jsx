import { useEffect, useMemo, useState } from "react";
import { panelFromHash, hashFromPanel, panelLabels } from "./utils/routes.js";
import { isValidSubnetId, isValidVnetId } from "./utils/validators.js";
import {
  clearSettings,
  changePassword,
  createUser,
  deleteConfig,
  deleteVm,
  deleteUser,
  getDefaults,
  getMe,
  getSavedConfigs,
  getSettings,
  getVms,
  listUsers,
  login,
  logout,
  resetUserPassword,
  runImageFlow,
  saveConfig,
  saveSettings,
  startVm,
  stopVm,
  updateUserRole,
  updateConfig,
  validateSettings
} from "./api/index.js";
import Header from "./components/Header.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ImageFactory from "./pages/ImageFactory.jsx";
import Login from "./pages/Login.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";
import VmInventory from "./pages/VmInventory.jsx";
import SavedConfigs from "./pages/SavedConfigs.jsx";
import Settings from "./pages/Settings.jsx";
import Users from "./pages/Users.jsx";

const emptyForm = {
  subscription_id: "",
  location: "",
  resource_group_name: "",
  vnet_id: "",
  vnet_name: "",
  subnet_name: "",
  create_vnet: "false",
  tags_json: "{}",
  vm_name: "",
  vm_size: "",
  admin_username: "",
  admin_password: "",
  public_ip_enabled: "false",
  allow_rdp_cidrs: "0.0.0.0/0",
  image_publisher: "",
  image_offer: "",
  image_sku: "",
  image_version: "",
  storage_account_name: "",
  storage_container_name: "",
  blob_prefix: "",
  installscripts_repo_url: "",
  adminscripts_repo_url: "",
  git_branch: "main",
  bootstrap_script_url: "",
  bootstrap_command: "",
  use_cli: "true"
};

export default function App() {
  const [activePanel, setActivePanel] = useState(panelFromHash(window.location.hash));
  const [pageTitle, setPageTitle] = useState(panelLabels[activePanel]);
  const [globalStatus, setGlobalStatus] = useState("");
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authStatus, setAuthStatus] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");

  const [formValues, setFormValues] = useState({ ...emptyForm });
  const [includeSecrets, setIncludeSecrets] = useState("false");
  const [configName, setConfigName] = useState("");
  const [status, setStatus] = useState("");
  const [log, setLog] = useState("Ready.\n");

  const [configs, setConfigs] = useState([]);
  const [configStatus, setConfigStatus] = useState("");
  const [selectedConfigName, setSelectedConfigName] = useState("");
  const [loadedConfigName, setLoadedConfigName] = useState("");

  const [vmList, setVmList] = useState([]);
  const [vmStatus, setVmStatus] = useState("");

  const [dashVmStatus, setDashVmStatus] = useState("No data yet");

  const [settings, setSettings] = useState({
    clientId: "",
    clientSecret: "",
    tenantId: "",
    subscriptionId: "",
    githubPat: "",
    storageAccountName: ""
  });
  const [settingsStatus, setSettingsStatus] = useState("");
  const [hasStoredClientSecret, setHasStoredClientSecret] = useState(false);
  const [hasStoredGithubPat, setHasStoredGithubPat] = useState(false);

  const [users, setUsers] = useState([]);
  const [usersStatus, setUsersStatus] = useState("");

  const updateConfigActions = useMemo(() => {
    return Boolean(configName && loadedConfigName && configName.trim() === loadedConfigName);
  }, [configName, loadedConfigName]);

  useEffect(() => {
    const onHashChange = () => {
      const panel = panelFromHash(window.location.hash);
      setActivePanel(panel);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    setPageTitle(panelLabels[activePanel] || "AVD Admin Studio");
    const route = hashFromPanel(activePanel);
    if (window.location.hash !== `#${route}`) {
      window.history.replaceState(null, "", `#${route}`);
    }
    if (activePanel === "users-panel" && authUser && authUser.role !== "admin") {
      setActivePanel("dashboard-panel");
      return;
    }
    if (window.innerWidth < 980) {
      const el = document.getElementById(activePanel);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    if (activePanel === "saved-configs-panel") {
      loadConfigs();
    }
    setGlobalStatus("");
  }, [activePanel]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getMe();
        setAuthUser(data.user);
      } catch (_err) {
        setAuthUser(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!authUser || authUser.mustChangePassword) return;
    loadSettings();
    loadConfigs();
  }, [authUser]);

  function updateFormField(key, value) {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  }

  function appendLog(text) {
    setLog((prev) => prev + text);
  }

  async function loadDefaults(overwrite = false) {
    try {
      const data = await getDefaults();
      const values = data.values || {};
      setFormValues((prev) => {
        const next = { ...prev };
        Object.entries(values).forEach(([key, value]) => {
          if (key in next && (overwrite || next[key] === "")) {
            next[key] = value;
          }
        });
        return next;
      });
    } catch (err) {
      console.error(err);
    }
  }

  async function loadConfigs() {
    try {
      const data = await getSavedConfigs();
      setConfigs(data.configs || []);
    } catch (err) {
      setConfigStatus(err.message || "Failed to load configs.");
    }
  }

  async function loadSettings() {
    try {
      const data = await getSettings();
      setSettings((prev) => ({
        ...prev,
        clientId: data.clientId || "",
        tenantId: data.tenantId || "",
        subscriptionId: data.subscriptionId || "",
        githubPat: "",
        storageAccountName: data.storageAccountName || ""
      }));
      setHasStoredClientSecret(Boolean(data.hasSecret));
      setHasStoredGithubPat(Boolean(data.hasGithubPat));
      setSettingsStatus(data.hasSecret ? "Loaded (secret stored)." : "Loaded.");
    } catch (err) {
      setSettingsStatus(err.message || "Failed to load settings.");
    }
  }

  async function handleLogin(username, password) {
    setAuthStatus("Signing in...");
    try {
      const data = await login({ username, password });
      setAuthUser(data.user);
      setAuthStatus("");
    } catch (err) {
      setAuthStatus(err.message || "Login failed.");
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (_err) {
      // ignore
    }
    setAuthUser(null);
  }

  async function handleChangePassword(currentPassword, newPassword) {
    setPasswordStatus("Updating...");
    try {
      await changePassword({ currentPassword, newPassword });
      setPasswordStatus("Updated.");
      setAuthUser((prev) => (prev ? { ...prev, mustChangePassword: false } : prev));
    } catch (err) {
      setPasswordStatus(err.message || "Update failed.");
    }
  }

  async function handleSaveSettings() {
    const payload = {
      clientId: settings.clientId.trim(),
      clientSecret: settings.clientSecret,
      tenantId: settings.tenantId.trim(),
      subscriptionId: settings.subscriptionId.trim(),
      githubPat: settings.githubPat,
      storageAccountName: settings.storageAccountName.trim()
    };

    if (!payload.clientId) {
      setSettingsStatus("Client ID is required.");
      return;
    }

    if (!payload.clientSecret && !hasStoredClientSecret) {
      setSettingsStatus("Client Secret is required.");
      return;
    }

    try {
      await saveSettings(payload);
      setSettingsStatus("Saved.");
      setSettings((prev) => ({
        ...prev,
        clientSecret: "",
        githubPat: ""
      }));
      setHasStoredClientSecret(true);
      if (payload.githubPat) setHasStoredGithubPat(true);
    } catch (err) {
      setSettingsStatus(err.message || "Failed to save settings.");
    }
  }

  async function handleClearSettings() {
    try {
      await clearSettings();
      setSettings({
        clientId: "",
        clientSecret: "",
        tenantId: "",
        subscriptionId: "",
        githubPat: "",
        storageAccountName: ""
      });
      setSettingsStatus("Cleared.");
      setHasStoredClientSecret(false);
      setHasStoredGithubPat(false);
    } catch (err) {
      setSettingsStatus(err.message || "Failed to clear settings.");
    }
  }

  async function handleValidateSettings() {
    setSettingsStatus("Validating...");
    try {
      const data = await validateSettings();
      const subLabel = data.subscriptionId ? ` | Sub: ${data.subscriptionId}` : "";
      setSettingsStatus(`Validated${subLabel}.`);
    } catch (err) {
      setSettingsStatus(err.message || "Validation failed.");
    }
  }

  async function handleRun(event) {
    event.preventDefault();
    setStatus("Running...");
    setLog("");

    const payload = { ...formValues };
    const hasVnetId = payload.vnet_id && payload.vnet_id.trim() !== "";

    if (hasVnetId && !isValidSubnetId(payload.vnet_id) && !isValidVnetId(payload.vnet_id)) {
      appendLog("Invalid VNet/Subnet ID. Use a full subnet ID or full VNet ID, or leave it empty and provide VNet/Subnet names.\n");
      setStatus("Invalid input.");
      return;
    }

    if (hasVnetId && isValidVnetId(payload.vnet_id) && (!payload.subnet_name || payload.subnet_name.trim() === "")) {
      appendLog("Subnet Name is required when using a VNet ID.\n");
      setStatus("Invalid input.");
      return;
    }

    try {
      await runImageFlow(payload, appendLog);
      setStatus("Completed.");
    } catch (err) {
      appendLog(`\nError: ${err.message}\n`);
      setStatus("Failed.");
    }
  }

  async function handleLoadLastRun() {
    setStatus("Loading last run...");
    await loadDefaults(true);
    setStatus("Loaded last run defaults.");
  }

  async function handleSaveConfig(overwrite) {
    if (!configName.trim()) {
      setConfigStatus("Config name is required.");
      return;
    }

    setConfigStatus(overwrite ? "Updating..." : "Saving...");
    const payload = {
      name: configName.trim(),
      values: { ...formValues },
      includeSecrets: includeSecrets === "true",
      overwrite: Boolean(overwrite)
    };

    try {
      await saveConfig(payload);
      setSelectedConfigName(payload.name);
      setLoadedConfigName("");
      setConfigStatus("Saved.");
      loadConfigs();
    } catch (err) {
      setConfigStatus(err.message || "Failed to save config.");
    }
  }

  async function handleUpdateConfig() {
    if (!selectedConfigName) {
      setConfigStatus("Select a config to update.");
      return;
    }

    const targetName = configName.trim() || selectedConfigName;
    setConfigStatus("Updating...");

    try {
      await updateConfig(selectedConfigName, {
        name: targetName,
        values: { ...formValues },
        includeSecrets: includeSecrets === "true"
      });
      setSelectedConfigName(targetName);
      setLoadedConfigName(targetName);
      setConfigStatus("Updated.");
      loadConfigs();
    } catch (err) {
      setConfigStatus(err.message || "Failed to update config.");
    }
  }

  async function handleDeleteConfig() {
    if (!selectedConfigName) {
      setConfigStatus("Select a config to delete.");
      return;
    }

    setConfigStatus("Deleting...");
    try {
      await deleteConfig(selectedConfigName);
      setSelectedConfigName("");
      setLoadedConfigName("");
      setConfigName("");
      setConfigStatus("Deleted.");
      loadConfigs();
    } catch (err) {
      setConfigStatus(err.message || "Failed to delete config.");
    }
  }

  async function handleLoadConfig() {
    if (!selectedConfigName) {
      setConfigStatus("Select a config to load.");
      return;
    }

    setConfigStatus("Loading...");
    try {
      const selected = configs.find((item) => item.name === selectedConfigName);
      if (!selected) {
        await loadConfigs();
      }
      const target = (configs || []).find((item) => item.name === selectedConfigName);
      if (!target) {
        setConfigStatus("Config not found.");
        return;
      }
      setFormValues((prev) => {
        const next = { ...prev };
        Object.entries(target.values || {}).forEach(([key, value]) => {
          if (key in next) {
            next[key] = value;
          }
        });
        return next;
      });
      setLoadedConfigName(selectedConfigName);
      setConfigStatus("Loaded.");
      setActivePanel("vm-image-panel");
    } catch (err) {
      setConfigStatus(err.message || "Failed to load config.");
    }
  }

  async function handleRefreshVms(invSub = "", invRg = "") {
    const subscriptionId = formValues.subscription_id || "";
    const resourceGroup = formValues.resource_group_name || "";
    const resolvedSub = invSub.trim() || subscriptionId.trim();
    const resolvedRg = invRg.trim() || resourceGroup.trim();

    if (!resolvedSub) {
      setVmStatus("Subscription ID is required.");
      return;
    }

    setVmStatus("Loading...");
    try {
      const data = await getVms(resolvedSub, resolvedRg);
      setVmList(data.vms || []);
      setVmStatus(`Loaded ${(data.vms || []).length} running VM(s).`);
    } catch (err) {
      setVmStatus(err.message || "Failed to load VMs.");
    }
  }

  async function handleDeleteVms(selectedNames, invSub, invRg) {
    if (!selectedNames.length) {
      setVmStatus("Select at least one VM to delete.");
      return;
    }

    if (!invSub || !invRg) {
      setVmStatus("Subscription ID and Resource Group are required.");
      return;
    }

    setVmStatus("Deleting selected VMs...");
    try {
      for (const name of selectedNames) {
        await deleteVm(name, invSub, invRg);
      }
      setVmStatus("Delete request submitted.");
      handleRefreshVms();
    } catch (err) {
      setVmStatus(err.message || "Delete failed.");
    }
  }

  async function handleUpdateVms(action, selectedNames, invSub, invRg) {
    if (!selectedNames.length) {
      setVmStatus("Select at least one VM.");
      return;
    }

    if (!invSub || !invRg) {
      setVmStatus("Subscription ID and Resource Group are required.");
      return;
    }

    setVmStatus(action === "start" ? "Starting selected VMs..." : "Stopping selected VMs...");
    try {
      for (const name of selectedNames) {
        if (action === "start") {
          await startVm(name, invSub, invRg);
        } else {
          await stopVm(name, invSub, invRg);
        }
      }
      setVmStatus("Update request submitted.");
      handleRefreshVms();
    } catch (err) {
      setVmStatus(err.message || "Update failed.");
    }
  }

  async function loadUsers() {
    setUsersStatus("Loading...");
    try {
      const data = await listUsers();
      setUsers(data.users || []);
      setUsersStatus("");
    } catch (err) {
      setUsersStatus(err.message || "Failed to load users.");
    }
  }

  async function handleCreateUser(payload) {
    if (!payload.username || !payload.password) {
      setUsersStatus("Username and password are required.");
      return;
    }
    setUsersStatus("Creating...");
    try {
      await createUser(payload);
      setUsersStatus("Created.");
      loadUsers();
    } catch (err) {
      setUsersStatus(err.message || "Failed to create user.");
    }
  }

  async function handleDeleteUser(id) {
    setUsersStatus("Deleting...");
    try {
      await deleteUser(id);
      setUsersStatus("Deleted.");
      loadUsers();
    } catch (err) {
      setUsersStatus(err.message || "Failed to delete user.");
    }
  }

  async function handleResetPassword(id) {
    const newPassword = window.prompt("Enter a new password for this user:");
    if (!newPassword) return;
    setUsersStatus("Resetting password...");
    try {
      await resetUserPassword(id, { newPassword });
      setUsersStatus("Password reset.");
      loadUsers();
    } catch (err) {
      setUsersStatus(err.message || "Failed to reset password.");
    }
  }

  async function handleUpdateRole(id, role) {
    setUsersStatus("Updating role...");
    try {
      await updateUserRole(id, { role });
      setUsersStatus("Role updated.");
      loadUsers();
    } catch (err) {
      setUsersStatus(err.message || "Failed to update role.");
    }
  }

  function openPanel(panel) {
    setActivePanel(panel);
    setStatus("");
  }

  function handleCreateNewImage() {
    setFormValues({ ...emptyForm });
    setStatus("Fill the form to create a new VM.");
    openPanel("vm-image-panel");
  }

  if (authLoading) {
    return (
      <div className="app-shell" style={{ gridTemplateColumns: "1fr" }}>
        <section className="app-main" style={{ alignItems: "center", justifyContent: "center" }}>
          <div className="card">Loading...</div>
        </section>
      </div>
    );
  }

  if (!authUser) {
    return <Login onLogin={handleLogin} status={authStatus} />;
  }

  if (authUser.mustChangePassword) {
    return <ChangePassword onChangePassword={handleChangePassword} status={passwordStatus} />;
  }

  return (
    <div className="app-shell">
      <Sidebar activePanel={activePanel} onSelect={openPanel} isAdmin={authUser.role === "admin"} />
      <section className="app-main">
        <Header title={pageTitle} globalStatus={globalStatus} user={authUser} onLogout={handleLogout} />
        <div className="app-content">
          <Dashboard
            isActive={activePanel === "dashboard-panel"}
            vmStatus={dashVmStatus}
            onRefresh={async () => {
              setDashVmStatus("Refreshing...");
              await handleRefreshVms();
              setDashVmStatus(vmStatus || "Updated.");
            }}
            onOpenInventory={() => openPanel("vm-inventory-panel")}
            onCreateNew={() => openPanel("vm-image-panel")}
            onOpenConfigs={() => openPanel("saved-configs-panel")}
          />
          <ImageFactory
            isActive={activePanel === "vm-image-panel"}
            formValues={formValues}
            onFieldChange={updateFormField}
            includeSecrets={includeSecrets}
            onIncludeSecrets={setIncludeSecrets}
            configName={configName}
            onConfigName={setConfigName}
            status={status}
            log={log}
            onRun={handleRun}
            onSaveConfig={() => handleSaveConfig(false)}
            onUpdateConfig={handleUpdateConfig}
            onDeleteConfig={handleDeleteConfig}
            onLoadConfig={handleLoadConfig}
            onLoadLastRun={handleLoadLastRun}
            configStatus={configStatus}
            showUpdate={updateConfigActions}
          />
          <VmInventory
            isActive={activePanel === "vm-inventory-panel"}
            vmList={vmList}
            vmStatus={vmStatus}
            onRefresh={handleRefreshVms}
            onCreateNew={handleCreateNewImage}
            onDeleteSelected={handleDeleteVms}
            onUpdateSelected={handleUpdateVms}
          />
          <SavedConfigs
            isActive={activePanel === "saved-configs-panel"}
            configs={configs}
            configStatus={configStatus}
            selectedConfigName={selectedConfigName}
            onSelectConfig={(name) => {
              setSelectedConfigName(name);
              setConfigName(name);
              setConfigStatus(`Selected ${name}.`);
            }}
            onLoad={handleLoadConfig}
            onDelete={handleDeleteConfig}
          />
          <Settings
            isActive={activePanel === "settings-panel"}
            settings={settings}
            onChange={setSettings}
            onSave={handleSaveSettings}
            onClear={handleClearSettings}
            onValidate={handleValidateSettings}
            status={settingsStatus}
            hasStoredClientSecret={hasStoredClientSecret}
            hasStoredGithubPat={hasStoredGithubPat}
          />
          <Users
            isActive={activePanel === "users-panel"}
            onLoadUsers={loadUsers}
            users={users}
            status={usersStatus}
            onCreateUser={handleCreateUser}
            onDeleteUser={handleDeleteUser}
            onResetPassword={handleResetPassword}
            onUpdateRole={handleUpdateRole}
          />
        </div>
      </section>
    </div>
  );
}
