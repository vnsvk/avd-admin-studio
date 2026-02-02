provider "azurerm" {
  features {}
  use_cli         = var.use_cli
  subscription_id = var.subscription_id
}

locals {
  tags = jsondecode(var.tags_json)

  vm_extension_protected = merge(
    var.storage_account_key != "" ? { storageAccountKey = var.storage_account_key } : {},
    var.storage_sas != "" ? { storageSas = var.storage_sas } : {},
    var.github_pat != "" ? { githubPat = var.github_pat } : {}
  )

  vnet_id_trim        = trimspace(var.vnet_id)
  vnet_id_is_subnet   = can(regex("^/subscriptions/[^/]+/resourceGroups/[^/]+/providers/Microsoft\\.Network/virtualNetworks/[^/]+/subnets/[^/]+$", local.vnet_id_trim))
  vnet_id_is_vnet     = can(regex("^/subscriptions/[^/]+/resourceGroups/[^/]+/providers/Microsoft\\.Network/virtualNetworks/[^/]+$", local.vnet_id_trim))
  subnet_id_from_vnet = local.vnet_id_is_vnet ? "${local.vnet_id_trim}/subnets/${var.subnet_name}" : ""
  effective_subnet_id = local.vnet_id_is_subnet ? local.vnet_id_trim : local.subnet_id_from_vnet
}

data "azurerm_resource_group" "target" {
  name = var.resource_group_name
}

# Resolve subnet id either from provided raw id, or from vnet/subnet names
data "azurerm_subnet" "target" {
  count                = local.effective_subnet_id == "" && !var.create_vnet ? 1 : 0
  name                 = var.subnet_name
  virtual_network_name = var.vnet_name
  resource_group_name  = var.resource_group_name
}

# Optionally create a VNet and subnet in the target region (useful when deploying into a different region)
resource "azurerm_virtual_network" "auto" {
  count               = var.create_vnet && var.vnet_id == "" ? 1 : 0
  name                = var.vnet_name != "" ? var.vnet_name : "${var.resource_group_name}-vnet"
  location            = var.location
  resource_group_name = var.resource_group_name
  address_space       = [var.vnet_address_space]
}

resource "azurerm_subnet" "auto" {
  count                = var.create_vnet && var.vnet_id == "" ? 1 : 0
  name                 = var.subnet_name != "" ? var.subnet_name : "subnet1"
  resource_group_name  = var.resource_group_name
  virtual_network_name = azurerm_virtual_network.auto[0].name
  address_prefixes     = [var.subnet_prefix]
}

# Public IP (optional)
resource "azurerm_public_ip" "vm_public_ip" {
  count               = var.public_ip_enabled ? 1 : 0
  name                = "${var.vm_name}-pip"
  location            = var.location
  resource_group_name = var.resource_group_name
  allocation_method   = "Static"
  sku                 = "Standard"
}

# NSG for RDP only if public ip enabled and cidrs provided
resource "azurerm_network_security_group" "rdp_nsg" {
  count               = (var.public_ip_enabled && var.allow_rdp_cidrs != "") ? 1 : 0
  name                = "${var.vm_name}-nsg"
  location            = var.location
  resource_group_name = var.resource_group_name

  security_rule {
    name                       = "Allow-RDP"
    priority                   = 1000
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "3389"
    source_address_prefixes    = split(",", var.allow_rdp_cidrs)
    destination_address_prefix = "*"
  }
}

resource "azurerm_network_interface" "vm_nic" {
  name                = "${var.vm_name}-nic"
  location            = var.location
  resource_group_name = var.resource_group_name

  ip_configuration {
    name                          = "ipconfig"
    subnet_id                     = local.effective_subnet_id != "" ? local.effective_subnet_id : (var.create_vnet ? azurerm_subnet.auto[0].id : data.azurerm_subnet.target[0].id)
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = var.public_ip_enabled ? element(azurerm_public_ip.vm_public_ip.*.id, 0) : null
  }

  tags = local.tags
}

# Attach NSG to NIC if created
resource "azurerm_network_interface_security_group_association" "nic_nsg_assoc" {
  count                     = length(azurerm_network_security_group.rdp_nsg.*.id) > 0 ? 1 : 0
  network_interface_id      = azurerm_network_interface.vm_nic.id
  network_security_group_id = azurerm_network_security_group.rdp_nsg[0].id
}

resource "azurerm_windows_virtual_machine" "vm" {
  name                  = var.vm_name
  location              = var.location
  resource_group_name   = var.resource_group_name
  size                  = var.vm_size
  admin_username        = var.admin_username
  admin_password        = var.admin_password
  network_interface_ids = [azurerm_network_interface.vm_nic.id]

  source_image_reference {
    publisher = var.image_publisher
    offer     = var.image_offer
    sku       = var.image_sku
    version   = var.image_version
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "Standard_LRS"
  }

  tags = local.tags
}

# Custom Script Extension - downloads bootstrap via fileUris then executes
resource "azurerm_virtual_machine_extension" "bootstrap" {
  count                = (var.bootstrap_script_url != "" || var.bootstrap_command != "") ? 1 : 0
  name                 = "BootstrapScript"
  virtual_machine_id   = azurerm_windows_virtual_machine.vm.id
  publisher            = "Microsoft.Compute"
  type                 = "CustomScriptExtension"
  type_handler_version = "1.10"

  settings = jsonencode({
    fileUris = var.bootstrap_script_url != "" ? [var.bootstrap_script_url] : []
  })

  # Sensitive data should go into protected_settings (only include keys that are present)
  protected_settings = length(keys(merge(
    local.vm_extension_protected,
    var.bootstrap_command != "" ? { commandToExecute = var.bootstrap_command } : (
      var.bootstrap_script_url != "" ? { commandToExecute = "powershell -NoProfile -ExecutionPolicy Bypass -File bootstrap.ps1 -EnvFile C:\\ImageAutomation\\.env" } : {}
    )
  ))) > 0 ? jsonencode(merge(
    local.vm_extension_protected,
    var.bootstrap_command != "" ? { commandToExecute = var.bootstrap_command } : (
      var.bootstrap_script_url != "" ? { commandToExecute = "powershell -NoProfile -ExecutionPolicy Bypass -File bootstrap.ps1 -EnvFile C:\\ImageAutomation\\.env" } : {}
    )
  )) : null

  depends_on = [azurerm_windows_virtual_machine.vm]
}
