const { buildAzureEnv, loginWithServicePrincipal } = require("./settingsService");
const { runCommand } = require("../utils/command");

async function listRunningVms(subscriptionId, resourceGroup) {
  if (!subscriptionId) {
    throw new Error("subscriptionId is required.");
  }

  const args = ["vm", "list", "-d"];
  if (resourceGroup) {
    args.push("-g", resourceGroup);
  }
  args.push(
    "--subscription",
    subscriptionId,
    "-o",
    "json"
  );
  const env = await buildAzureEnv({ ARM_SUBSCRIPTION_ID: subscriptionId });
  await loginWithServicePrincipal();
  const output = await runCommand("az", args, env);
  return JSON.parse(output || "[]");
}

async function deleteVm(subscriptionId, resourceGroup, name) {
  if (!resourceGroup || !subscriptionId || !name) {
    throw new Error("subscriptionId, resourceGroup, and name are required.");
  }

  const args = [
    "vm",
    "delete",
    "--yes",
    "--no-wait",
    "-g",
    resourceGroup,
    "-n",
    name,
    "--subscription",
    subscriptionId
  ];
  const env = await buildAzureEnv({ ARM_SUBSCRIPTION_ID: subscriptionId });
  await loginWithServicePrincipal();
  await runCommand("az", args, env);
}

async function startVm(subscriptionId, resourceGroup, name) {
  if (!resourceGroup || !subscriptionId || !name) {
    throw new Error("subscriptionId, resourceGroup, and name are required.");
  }

  const args = [
    "vm",
    "start",
    "-g",
    resourceGroup,
    "-n",
    name,
    "--subscription",
    subscriptionId
  ];
  const env = await buildAzureEnv({ ARM_SUBSCRIPTION_ID: subscriptionId });
  await loginWithServicePrincipal();
  await runCommand("az", args, env);
}

async function stopVm(subscriptionId, resourceGroup, name) {
  if (!resourceGroup || !subscriptionId || !name) {
    throw new Error("subscriptionId, resourceGroup, and name are required.");
  }

  const args = [
    "vm",
    "deallocate",
    "-g",
    resourceGroup,
    "-n",
    name,
    "--subscription",
    subscriptionId
  ];
  const env = await buildAzureEnv({ ARM_SUBSCRIPTION_ID: subscriptionId });
  await loginWithServicePrincipal();
  await runCommand("az", args, env);
}

module.exports = {
  listRunningVms,
  deleteVm,
  startVm,
  stopVm
};
