---
title: 'Legacy BIOS iPXE Client Fails with "params: command not found"'
aliases:
    - 'Legacy BIOS iPXE Client Fails with "params: command not found"'
description: 'A legacy BIOS client with a stock iPXE ROM on FOG-hosted Kea, ISC DHCP or dnsmasq gets default.ipxe, fails with "params - command not found", and falls back to its local disk'
context_id: bios-ipxe-gets-default-ipxe-params-not-found
tags:
    - 1_6-changes
    - troubleshooting
    - dhcp
    - ipxe
---

# Legacy BIOS iPXE Client Fails with "params: command not found"

>[!info] Applies to FOG 1.6 and later

## Symptom

A legacy BIOS client does not reach the FOG menu. The client uses an iPXE ROM that FOG did not build, for example the built-in ROM of QEMU or Fedora. The FOG server hosts DHCP with Kea, ISC DHCP or dnsmasq.

iPXE downloads `default.ipxe`. The script fails with a message that the `params` command is not found. Then the client falls back to its local disk or starts iPXE again.

## Cause

The FOG DHCP configuration sent `default.ipxe` to every client that identifies as iPXE. A stock BIOS iPXE ROM has no `params` command, so `default.ipxe` fails.

## Fixed in

On `dev-branch` now; in stable with the next release.

The DHCP configuration no longer sends `default.ipxe` to a legacy BIOS iPXE client. That client gets the BIOS boot file, which loads the FOG iPXE build. UEFI iPXE clients still get `default.ipxe`.

## Workaround for older versions

Run the installer again on `dev-branch`. The installer writes the new DHCP configuration.

To edit the class by hand instead, change the iPXE class so that it skips legacy BIOS clients (architecture `00000`). Then restart the DHCP service.

Kea: in `/etc/kea/kea-dhcp4.conf`, set the `test` of the `ipxe` class to this line. Keep the `FOG-Legacy-BIOS` class as it is.

```
"test": "substring(option[77].hex,0,4) == 'iPXE' and not (substring(option[60].hex,0,20) == 'PXEClient:Arch:00000')",
```

ISC DHCP: in the iPXE class, change the `match if` line to this line. In the legacy BIOS class, change the `match if` line to `match if substring(option vendor-class-identifier, 0, 20) = "PXEClient:Arch:00000";`.

```
match if exists user-class and option user-class = "iPXE" and (not exists vendor-class-identifier or substring(option vendor-class-identifier, 0, 20) != "PXEClient:Arch:00000");
```

dnsmasq: change the two `dhcp-boot` lines to these lines. Replace `<bios_boot_file>` with the BIOS boot file in your configuration, and `<fog_server_IP>` with the IP address of the FOG server.

```
dhcp-boot=tag:fog-ipxe,tag:!fog-bios,default.ipxe,,<fog_server_IP>
dhcp-boot=tag:fog-bios,<bios_boot_file>,,<fog_server_IP>
```
