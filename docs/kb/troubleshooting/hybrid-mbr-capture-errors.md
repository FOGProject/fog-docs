---
title: Capture stops - GPT-HYBRID or a failed partition table check
aliases:
    - Unexpected partition table type GPT-HYBRID
    - Partition table failed the check
description: What to do when a capture stops with "Unexpected partition table type GPT-HYBRID" or with "failed the check (sgdisk -v)", and what the repair warning in the Task Log means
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

FOS from the release that includes fos#283 does not stop on a hybrid MBR disk. By default it also repairs a damaged source disk. The Task Log then shows this warning:

```
FOS repaired the partition table on /dev/sda with fixparts before the capture (sgdisk -v failed). The source disk was changed. Set captureautorepair=0 to stop the capture instead.
```

The reason in the brackets is `sgdisk -v failed`, or `MBR with leftover GPT data` for a GPT-MBR disk.

With the setting `FOG_CAPTURE_AUTO_REPAIR` off (FOG 1.9 and later), FOS does not repair the disk. It stops the capture with this message when the partition table of the source disk is damaged:

```
The partition table on /dev/sda failed the check (sgdisk -v). FOS does not repair the source disk during a capture. Repair it with gdisk (GPT) or fixparts (MBR) from a debug task or another OS, or capture with the Raw image type.
```

On a disk with an MBR and leftover GPT data (GPT-MBR), you see the `sgdisk -v` message. A separate GPT-MBR message is a fallback. It names the stale GPT and the stale MBR.

With the setting on, the capture can still stop in two cases:

- A GPT-MBR disk that is still GPT-MBR after one repair and one more check. FOS stops with the GPT-MBR message.
- A damaged GPT disk. `fixparts` exits without a change, and FOS stops with "Could not fix partition layout".

## Cause

- A hybrid MBR disk is a GPT disk whose MBR also lists GPT partitions. Boot Camp Windows and isohybrid media use it. An older FOS has no support for it.
- A damaged GPT, or an MBR with leftover GPT data, fails `sgdisk -v`. FOS runs `fixparts` on the source disk by default and rewrites its table. The Task Log warning records each repair. With `FOG_CAPTURE_AUTO_REPAIR` off, FOS stops instead.
- A healthy hybrid MBR disk passes `sgdisk -v`. FOS never repairs it.

## Fixed in

FOS from the release that includes fos#283 (shown as Latest on the FOS releases page). FOS captures and deploys a hybrid MBR disk. See [[hybrid-mbr|Hybrid MBR disks (Boot Camp, isohybrid)]].

The setting `FOG_CAPTURE_AUTO_REPAIR` is in FOG 1.9 and later. See [[#Workaround]].

## Workaround

- To stop the capture instead of repairing the disk, clear **FOG Configuration → FOG Settings → General Settings → FOG_CAPTURE_AUTO_REPAIR**. The server sends `captureautorepair=0` on capture tasks. An older FOG server sends nothing, so FOS repairs. On an older FOS the setting has no effect.
- If the capture stops, capture with the Raw image type.
- Or repair the partition table before the capture. Use `gdisk` for a GPT disk or `fixparts` for an MBR disk. Run it from a debug task or from another operating system.
