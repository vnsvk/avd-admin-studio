output "vm_name" {
  value = azurerm_windows_virtual_machine.vm.name
}

output "private_ip" {
  value = azurerm_network_interface.vm_nic.ip_configuration[0].private_ip_address
}

output "public_ip" {
  value = var.public_ip_enabled ? element(azurerm_public_ip.vm_public_ip.*.ip_address, 0) : ""
}
