---
title: Black Screen After init.xz at a Network Boot
aliases:
    - Network boot stops after init.xz
    - FOS does not start on a USB network adapter
    - Black screen with snponly.efi
description: Why a UEFI computer stops after init.xz at a network boot, and how to load ipxe.efi for its hardware model or with DHCP
context_id: black-screen-after-init-xz
tags:
    - troubleshooting
    - boot
    - ipxe
---

# Black Screen After init.xz at a Network Boot

## Symptom

A UEFI computer shows the FOG boot menu. After you start a task, it loads the
kernel and the init:

```
bzImage... ok
init.xz... ok
```

Then the screen stays as it is, or goes black. FOS does not start, and the task
stays in FOG.

Users reported this for these computers:

- Lenovo V14-IIL (82C4), with USB network adapters that have the Realtek RTL8153
  chip
- Framework Laptop 16, with a Realtek network adapter

## Cause

The boot file `snponly.efi` uses the network driver in the firmware of the
computer. On some computers this driver hangs when iPXE starts the kernel. FOS
has not started at that moment, so FOG gets no message.

In FOG 1.9 and later, **Active Tasks** says so after 5 minutes: `FOS has not
reported back`. See [[management/web/tasks#A task whose computer never reported back|A task whose computer never reported back]].

The boot file `ipxe.efi` has network drivers of its own and does not use that
driver.

## Fix in FOG 1.9 and later

You can set this for one hardware model. You do not change DHCP.

1. Go to **Hardware Models** and open the model of the computer. If it has no
   model yet, make one with a [rule](https://docs.fogproject.org/en/latest/management/web/hardware-models/#rules).
2. On the **General** tab, check **Use the network driver of iPXE**.
3. Click **Update**.
4. Boot the computer from the network again.

The screen shows `Loading ipxe.efi for this hardware model...` before the menu.
See [Use the network driver of iPXE](https://docs.fogproject.org/en/latest/management/web/hardware-models/#use-the-network-driver-of-ipxe).

## Fix with DHCP, in every version

Change the boot file name in DHCP (option 67) from the `snponly` name to the
`ipxe` name in the same folder. You can do this for one computer with a DHCP
reservation.

| Boot file now | Change it to |
| --- | --- |
| `snponly.efi` | `ipxe.efi` |
| `secureboot/snponly-shimx64.efi` | `secureboot/ipxe-shimx64.efi` |
| `secureboot-local/snponly-shimx64.efi` | `secureboot-local/ipxe-shimx64.efi` |

If FOG runs your DHCP server, and all computers can use `ipxe.efi`, run the
installer with `--uefi-bootfile ipxe` instead. The installer writes the DHCP
configuration again at each update.

## If it still stops

Then the cause is a different one. Write the name of the computer, the network
adapter and the last lines on the screen in the
[forum](https://forums.fogproject.org/).
