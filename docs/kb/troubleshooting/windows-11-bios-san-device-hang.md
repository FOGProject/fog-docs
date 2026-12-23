---
title: Windows 11 Hangs at Booting from SAN Device 0x80 on a BIOS Host
aliases:
    - Booting from SAN device 0x80
    - Windows 11 does not boot from the FOG menu on BIOS
    - SANBOOT hangs on Windows 11
description: Why a BIOS (legacy) host with a current Windows 11 disk hangs at "Booting from SAN device 0x80" after the FOG menu, the fix, and a workaround
context_id: windows-11-bios-san-device-hang
tags:
    - troubleshooting
    - ipxe
    - bios
    - windows
---

# Windows 11 Hangs at Booting from SAN Device 0x80 on a BIOS Host

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#3345)
>The fix is in the iPXE files of fog-ipxe `v2.0.0-fog.13`. The FOG installer
>copies them to the TFTP server.

## Symptom

A BIOS (legacy) host boots from the network, shows the FOG menu, and then boots
from its hard disk. The screen stops at this line, and Windows does not start:

```
Booting from SAN device 0x80
```

The same disk starts Windows when the host boots from the disk directly. UEFI
hosts do not have this problem.

## Cause

The `SANBOOT` exit type starts the disk while iPXE stays in low memory. The
Windows boot loader, `bootmgr`, also loads into low memory, and it does not
check whether the space is free. The `bootmgr` of a current Windows 11 is large
enough to overwrite iPXE. The host then runs damaged code and hangs.

## Fix

Update to a FOG version that has the fix. iPXE then notices that the boot loader
is about to overwrite it, and it leaves memory first.

If you use iPXE files that you built yourself, build them again from fog-ipxe
`v2.0.0-fog.13` or later.

>[!note]
>The fix is tested in virtual machines, not on physical computers. If a host
>still hangs with it, use the workaround and report the host model and its
>network card on the
>[issue](https://github.com/FOGProject/fogproject/issues/3345).

## Workaround

1. On the host's **General** tab, set **Host BIOS Exit Type** to `EXIT`.
2. In the BIOS setup of the computer, put the hard disk after the network card in
   the boot order.

With `EXIT`, iPXE leaves memory and the BIOS starts the next boot device.
