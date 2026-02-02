const subnetPattern = /^\/subscriptions\/[^/]+\/resourceGroups\/[^/]+\/providers\/Microsoft\.Network\/virtualNetworks\/[^/]+\/subnets\/[^/]+$/i;
const vnetPattern = /^\/subscriptions\/[^/]+\/resourceGroups\/[^/]+\/providers\/Microsoft\.Network\/virtualNetworks\/[^/]+$/i;

export function isValidSubnetId(value) {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return subnetPattern.test(trimmed);
}

export function isValidVnetId(value) {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return vnetPattern.test(trimmed);
}
