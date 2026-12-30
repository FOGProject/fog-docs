---
title: Disk Surface Test, Test Disk or File Recovery Uses Only One Disk
aliases:
    - Disk Surface Test checks only one disk
    - Test Disk uses only the first disk
    - File Recovery sees only one disk
    - Surface test skips the second drive
description: Why Disk Surface Test, Test Disk and File Recovery worked on only one disk of a host with several, what FOS does now, and how to check another disk on an older FOS
context_id: check-tasks-use-only-one-disk
tags:
    - troubleshooting
    - tasks
    - fos
---

# Disk Surface Test, Test Disk or File Recovery Uses Only One Disk

>[!info] FOS Latest 20261203-135316 and later
>The fix is in FOS. A FOG server gets it when it uses the FOS kernel and init from the **Latest** release of 2026-12-03 or later. The **Kernel Update** and **Initrd Update** tabs on **Imaging → Boot → Kernels & Inits** install it (**FOG Configuration → Kernel Update** in FOG 1.8.0 and earlier).

## Symptom

A host has two or more disks. You run **Disk Surface Test**, **Test Disk** or
**File Recovery** on it. The task works on one disk only. The other disks are
not checked and not shown.

## Cause

The three tasks asked FOS for every disk. The function that answered ignored
that request and returned only the disk that imaging uses. This was so from
2016.

## What happens now

- When the host's **Host Primary Disk** field names one or more disks, the
  tasks use those disks, in that order.
- When the field is empty, the tasks use every disk in the host.
- On a host with software RAID, Disk Surface Test checks the member disks.
  Test Disk and File Recovery use the RAID array, because the partitions are
  on the array.

With FOS Latest 20261230-091327 or later, Disk Surface Test goes on to the next disk by
itself. An older FOS waits for **Enter** after each disk. See
[[task-waits-for-enter|A Task Waits for Enter Before It Restarts]].

## Workaround for older versions

1. Open the host. On the **General** tab, set **Host Primary Disk** to the
   disk you want to check, for example `/dev/sdb`. Click **Update**.
2. Run the task.
3. Clear **Host Primary Disk** again, or set it back to its old value, before
   the next deploy or capture. Imaging uses this field too.

## See also

- [[management/web/tasks#Disk Surface Test|Disk Surface Test]] — which disks
  the check tasks use.
