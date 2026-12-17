---
title: FOS finds no disk on an Intel machine in RAID mode
aliases:
    - FOS finds no disk on an Intel machine in RAID mode
    - "Could not determine a suitable disk automatically"
    - "Found 1 remapped NVMe devices"
    - "Switch your BIOS from RAID to AHCI mode to use them"
    - Dell Precision 3640 no disk
description: FOS stops with "Could not determine a suitable disk automatically" on a 10th-gen or older Intel machine whose BIOS storage mode is RAID On, because the chipset hides the NVMe SSD
context_id: no-disk-intel-raid-mode
tags:
    - troubleshooting
    - fos
    - raid
    - nvme
---

# FOS finds no disk on an Intel machine in RAID mode

A capture, deploy, or registration stops before it starts. The machine has
an NVMe SSD, and the BIOS storage mode is **RAID On**.

>[!info] Fixed in FOS kernels built after 2026-12-01
>On **Imaging > Boot > Kernels & Inits** (**FOG Configuration > Kernel Update** in FOG 1.8.0 and earlier), install the latest kernel and init.

## Symptom

The FOS console shows this error:

```
Could not determine a suitable disk automatically.
```

The kernel log (`dmesg` in a debug task) shows these lines:

```
ahci 0000:00:17.0: Found 1 remapped NVMe devices.
ahci 0000:00:17.0: Switch your BIOS from RAID to AHCI mode to use them.
```

A newer init adds two lines to the error. They name the controller and tell
you to set the BIOS to AHCI:

```
   The Intel storage controller (0000:00:17.0) is in RAID mode, which can hide the disks behind it.
   Set the BIOS storage mode (on Dell: SATA Operation) to AHCI, then boot again.
```

## Cause

On Intel chipsets before 11th gen, "RAID On" hides each NVMe SSD inside the
SATA controller. An example is the Dell Precision 3640. The standard Linux
kernel cannot see a hidden SSD, so FOS finds no disk. 11th-gen and later
chipsets use Intel VMD instead, and FOS sees their SSDs.

## Fix

Install the latest FOS kernel and init. The kernel includes a driver that
shows the hidden SSD as a normal NVMe disk. See
[[raid-imaging#Remapped NVMe on 10th-gen and older chipsets|RAID and Imaging]].

## Workaround for older kernels

Set the BIOS storage mode to AHCI. On a Dell, this setting is **System
Configuration > SATA Operation**.

A Windows install that already exists in RAID mode needs a change before
it boots in AHCI. Start Windows in Safe Mode once after you change the
setting. Or deploy an image that was captured in AHCI mode.
