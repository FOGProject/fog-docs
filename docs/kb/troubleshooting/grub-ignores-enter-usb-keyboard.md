---
title: GRUB Ignores the Enter Key of a USB Keyboard on a BIOS Host
aliases:
    - Enter does not work in GRUB after the FOG menu
    - USB keyboard Enter ignored in GRUB
description: Why the Enter key of a USB keyboard does nothing in the GRUB menu after the FOG menu on a BIOS (legacy) host, the fix, and a workaround
context_id: grub-ignores-enter-usb-keyboard
tags:
    - troubleshooting
    - ipxe
    - bios
    - linux
---

# GRUB Ignores the Enter Key of a USB Keyboard on a BIOS Host

>[!info] Fixed on `dev-branch` (FOGProject/fog-ipxe#21)
>The fix is in the iPXE files of fog-ipxe `v2.0.0-fog.14`. The FOG installer
>copies them to the TFTP server.

## Symptom

A BIOS (legacy) host loads an `ipxe` file, such as `ipxe.kkpxe`, shows the FOG
menu, and then boots Linux from its hard disk. In the GRUB menu, the arrow keys
of a USB keyboard work, but Enter does nothing. The Insert and F1 to F4 keys do
not work either.

UEFI hosts do not have this problem.

## Cause

The `ipxe` files have their own USB driver. With the `SANBOOT` exit type, iPXE
stays in memory and passes the keys of a USB keyboard on to GRUB. It passed Enter
with a wrong key code, and GRUB ignored it.

## Fix

Update to a FOG version that has the fix. If you use iPXE files that you built
yourself, build them again from fog-ipxe `v2.0.0-fog.14` or later.

>[!note]
>The fix is tested in virtual machines, not on physical computers. If Enter is
>still ignored, report the host model on the
>[issue](https://github.com/FOGProject/fog-ipxe/issues/21).

## Workaround

Use the boot file `undionly.kkpxe` for the host. It has no USB driver, so the
BIOS handles the keyboard.
