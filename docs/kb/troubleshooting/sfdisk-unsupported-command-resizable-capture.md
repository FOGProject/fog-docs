---
title: Resizable Capture Fails — sfdisk Failed to Apply the Partition Table
aliases:
    - sfdisk failed to apply the partition table
    - sfdisk line 10 unsupported command
    - Chromebook capture fails with unsupported command
    - applySfdiskPartitions unsupported command
description: >-
    A Single Disk - Resizable capture stops with "sfdisk failed to apply the partition table" and "line 10: unsupported command" on a ChromeOS disk or any GPT disk with several partition attribute bits, the cause, what happens to the source disk, and the workaround for an older FOS
context_id: sfdisk-unsupported-command-resizable-capture
tags:
    - troubleshooting
    - fos
    - capture
    - resizable
---

# Resizable Capture Fails — sfdisk Failed to Apply the Partition Table

>[!info] Fixed in FOS Latest
>The fix is in FOS (FOGProject/fos#287 and FOGProject/fos#289). A FOG server gets it when it uses the FOS kernel and init from the **Latest** release that contains those changes. The **Kernel Update** and **Initrd Update** tabs on **Imaging → Boot → Kernels & Inits** install it (**FOG Configuration → Kernel Update** in FOG 1.8.0 and earlier).

## Symptom

You capture a host with the image type **Single Disk - Resizable**. The
capture stops with these two lines:

```
sfdisk failed to apply the partition table to /dev/nvme0n1 (applySfdiskPartitions)
/dev/nvme0n1p2: line 10: unsupported command
```

The disk name and the line number can differ. This is usual on a Chromebook
disk (ChromeOS). It can also happen on any GPT disk whose partitions carry
several attribute bits, or whose partition name contains a comma.

## Cause

FOS split each partition line of the `sfdisk` dump on commas. A ChromeOS kernel
partition has `attrs="GUID:49,56"`, so the line lost its closing quote. The
partition table that FOS wrote back was not valid, and `sfdisk` refused it.

## What happens to the source disk

- The partition table is unchanged. `sfdisk` wrote nothing.
- The file system of the partition that FOS was shrinking stays shrunk. The
  partition itself keeps its old size, so the file system no longer fills it.

With the fix, a failed shrink grows the file system back by itself.

To grow the file system back on an older FOS:

1. Start a **Debug** task on the host. See
   [[management/web/tasks#Debug|Debug]].
2. At the shell, run `resize2fs` on the partition that FOS shrank. For an
   ext2, ext3 or ext4 file system, for example:

   ```
   resize2fs /dev/nvme0n1p1
   ```

   The command grows the file system to fill the partition.

## Workaround for an older FOS

For a disk that is not a Chromebook, capture with a non-resizable image type:
**Multiple Partition Image - Single Disk (Not Resizable)**. This type does not
shrink the partitions and does not rewrite the partition table. See
[Image Management](https://docs.fogproject.org/en/latest/management/web/images/) for the image types.

>[!warning] Chromebooks: use the raw image type
>For a ChromeOS or ChromeOS Flex disk, capture with **Raw Image (Sector by
>Sector, DD, Slow)**. ChromeOS keeps the verified-boot data of its root
>partitions after the end of the file system. The other image types copy only
>file system blocks, so a deployed Chromebook can fail verified boot.
>FOGProject/fos#288 tracks a raw capture of these partitions in every image
>type.
>
>A resizable capture on the ChromeOS partition layout also failed after the
>first error, with `Sector ... already used` when FOS moved a root partition.
>FOS Latest fixes that too (FOGProject/fos#289): FOS leaves a partition in place
>when a move would overlap another partition. The source disk keeps its table.
>Use the raw image type for a Chromebook until fos#288 is fixed.

## See also

- [[management/web/tasks#Debug|Debug]] — boot a host to a FOS shell.
