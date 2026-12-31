---
title: New Surface Restarts After "NBP file downloaded successfully"
aliases:
    - Surface restarts after NBP file downloaded successfully
    - Surface Pro 12th Edition does not PXE boot
    - Patina firmware refuses iPXE
description: Why a new Intel Surface restarts right after it downloads the FOG boot file, and how to get a boot file that its firmware accepts
context_id: surface-restarts-after-nbp-download
tags:
    - troubleshooting
    - pxe
    - ipxe
    - surface
---

# New Surface Restarts After "NBP file downloaded successfully"

>[!info] Workaround in iPXE v2.0.0-fog.16
>`dev-branch` installs it now. It comes to stable with the next release.

## Symptom

A new Intel Surface, such as the **Surface Pro for Business 13in, 12th Edition**, downloads
the boot file and restarts at once. This is the last line on the screen:

```
NBP file downloaded successfully.
```

No iPXE text shows. The same happens when you start FOG's iPXE from a USB stick.
Other computers start from the same files.

## Cause

This is a fault in the firmware of the computer, not in FOG. These Surface devices use
Patina, Microsoft's new firmware core. Some versions of it refuse a valid EFI file when
the debug information of the file is in the file header. iPXE v2.0.0 puts it there. So
the firmware refuses the file before iPXE starts.

Patina has [a fix](https://github.com/OpenDevicePartnership/patina/issues/1761), but each
computer needs a firmware update that contains it.

FOG's iPXE files now have the debug information in another place, which this firmware
accepts. A user confirmed on a Surface Pro for Business 13in, 12th Edition that it now
starts from a USB stick and over PXE, with Secure Boot off.

## What to do

- Turn off Secure Boot on the Surface.
- Update the FOG server to `dev-branch`.
- Set the boot file for the Surface to `snponly.efi`, not a file from `secureboot/`. See
  [[dhcp-server-settings|DHCP server settings]].
- Install the newest Surface firmware from Windows Update when one is available.

## Secure Boot

The workaround does not cover the files in `secureboot/`. FOG cannot change them, because
iPXE and Microsoft signed them. The signed iPXE files are still v2.0.0, so this firmware
can refuse them too.

## See also

- [[local-esp-boot|Boot FOG from a local EFI System Partition]] — start FOG from a USB stick
- [[hardware|Supported Hardware]]
