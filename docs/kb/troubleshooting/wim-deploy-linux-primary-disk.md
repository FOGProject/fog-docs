---
title: WIM Deploy Refuses a Linux Host Primary Disk
aliases:
    - Host Primary Disk names a Linux device
description: Why the WinPE script stops a WIM deploy when the Host Primary Disk is a Linux name such as /dev/sda
context_id: wim-deploy-linux-primary-disk
tags:
    - troubleshooting
    - windows
    - images
    - winpe
    - hosts
---

# WIM Deploy Refuses a Linux Host Primary Disk

## Symptom

The WinPE script stops a deploy. The message is:

```
Host Primary Disk names a Linux device (<spec>); set a serial or WWN for a WIM deploy.
```

The message shows on the WinPE screen and in the task log. The script opens a
command prompt. The full log is `X:\fogwinpe.log`.

This message is in FOG 1.9 and later.

## Cause

The **Host Primary Disk** of the host is a Linux name, such as `/dev/sda` or
`/dev/nvme0n1`. Windows has no such names, so the script cannot find the disk.
The script stops before it changes any disk.

## Fix

- Open the host. Set **Host Primary Disk** to the serial number or the WWN of
  the target disk.
- To find the serial or the WWN, run `Get-Disk` in PowerShell on the computer.
  The `SerialNumber` and `UniqueId` columns hold the values.
- Start the deploy again.

If you clear the field, the script uses the first internal disk.
