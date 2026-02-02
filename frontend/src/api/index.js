async function request(path, options = {}) {
  const res = await fetch(path, options);
  let payload = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await res.json();
  } else {
    payload = await res.text();
  }
  if (!res.ok) {
    const error = payload && payload.error ? payload.error : "Request failed.";
    throw new Error(error);
  }
  return payload;
}

export function getDefaults() {
  return request("/config");
}

export function getSavedConfigs() {
  return request("/saved-configs");
}

export function saveConfig(body) {
  return request("/saved-configs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export function updateConfig(name, body) {
  return request(`/saved-configs/${encodeURIComponent(name)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export function deleteConfig(name) {
  return request(`/saved-configs/${encodeURIComponent(name)}`, {
    method: "DELETE"
  });
}

export function getSettings() {
  return request("/settings/azure-credentials");
}

export function saveSettings(body) {
  return request("/settings/azure-credentials", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export function clearSettings() {
  return request("/settings/azure-credentials", { method: "DELETE" });
}

export function validateSettings() {
  return request("/settings/azure-credentials/validate", { method: "POST" });
}

export function login(body) {
  return request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export function logout() {
  return request("/auth/logout", { method: "POST" });
}

export function getMe() {
  return request("/auth/me");
}

export function changePassword(body) {
  return request("/auth/change-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export function listUsers() {
  return request("/users");
}

export function createUser(body) {
  return request("/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export function deleteUser(id) {
  return request(`/users/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function resetUserPassword(id, body) {
  return request(`/users/${encodeURIComponent(id)}/password`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export function updateUserRole(id, body) {
  return request(`/users/${encodeURIComponent(id)}/role`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export function getVms(subscriptionId, resourceGroup) {
  const qs = new URLSearchParams({ subscriptionId, resourceGroup });
  return request(`/vms?${qs.toString()}`);
}

export function deleteVm(name, subscriptionId, resourceGroup) {
  const qs = new URLSearchParams({ subscriptionId, resourceGroup });
  return request(`/vms/${encodeURIComponent(name)}?${qs.toString()}`, {
    method: "DELETE"
  });
}

export function startVm(name, subscriptionId, resourceGroup) {
  const qs = new URLSearchParams({ subscriptionId, resourceGroup });
  return request(`/vms/${encodeURIComponent(name)}/start?${qs.toString()}`, {
    method: "POST"
  });
}

export function stopVm(name, subscriptionId, resourceGroup) {
  const qs = new URLSearchParams({ subscriptionId, resourceGroup });
  return request(`/vms/${encodeURIComponent(name)}/stop?${qs.toString()}`, {
    method: "POST"
  });
}

export async function runImageFlow(body, onChunk) {
  const res = await fetch("/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!res.body) {
    const text = await res.text();
    if (!res.ok) {
      throw new Error(text || "Run failed.");
    }
    if (onChunk) onChunk(text);
    return { ok: res.ok };
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (onChunk) onChunk(decoder.decode(value));
  }

  if (!res.ok) {
    throw new Error("Run failed.");
  }

  return { ok: res.ok };
}
