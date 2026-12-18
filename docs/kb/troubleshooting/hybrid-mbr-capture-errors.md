---
title: Capture stops - GPT-HYBRID or a failed partition table check
aliases:
    - Unexpected partition table type GPT-HYBRID
    - Partition table failed the check
description: What to do when a capture stops with "Unexpected partition table type GPT-HYBRID" or with "failed the check (sgdisk -v)"
context_id: hybrid-mbr-capture-errors
tags:
    - troubleshooting
    - imaging
    - capture
    - gpt
---

# Capture stops - GPT-HYBRID or a failed partition table check

## Symptom

An older FOS stops a capture of a hybrid MBR disk with this message:

```
Unexpected partition table type: GPT-HYBRID
```

FOS from the release that includes fos#283 stops a capture with this message when the partition table of the source disk is damaged:

```
The partition table on /dev/sda failed the check (sgdisk -v). FOS does not repair the source disk during a capture. Repair it with gdisk (GPT) or fixparts (MBR) from a debug task or another OS, or capture with the Raw image type.
```

On a disk with an MBR and leftover GPT data (GPT-MBR), you see the `sgdisk -v` message. A separate GPT-MBR message is a fallback. It names the stale GPT and the stale MBR.

## Cause

- A hybrid MBR disk is a GPT disk whose MBR also lists GPT partitions. Boot Camp Windows and isohybrid media use it. An older FOS has no support for it.
- A damaged GPT, or an MBR with leftover GPT data, fails `sgdisk -v`. An older FOS ran `fixparts` on the source disk and rewrote its table without asking. FOS no longer does this during a capture.

## Fixed in

FOS from the release that includes fos#283 (shown as Latest on the FOS releases page). FOS captures and deploys a hybrid MBR disk. See [[hybrid-mbr|Hybrid MBR disks (Boot Camp, isohybrid)]].

## Workaround

- Capture with the Raw image type.
- Or repair the partition table before the capture. Use `gdisk` for a GPT disk or `fixparts` for an MBR disk. Run it from a debug task or from another operating system.
