---
title: Windows Is Not Expanded to a Larger Disk
aliases:
    - Windows partition does not expand after a deploy
    - Unallocated space after a deploy
    - d1.fixed_size_partitions lists the Windows partition
description: Why a deploy of a resizable image leaves unallocated space on a larger disk when FOS could not make Windows smaller at the capture, and how to correct the image
context_id: full-windows-partition-not-expanded
tags:
    - troubleshooting
    - imaging
    - fos
---

# Windows Is Not Expanded to a Larger Disk

>[!info] Fixed in FOS Latest 20261230-135141
>The fix changes the capture. An image that was captured before keeps the fault until you correct it (see below) or capture it again.

## Symptom

You deploy an image of the type **Single Disk - Resizable** to a larger disk.
Windows starts, but its partition keeps the size of the source disk. The rest of
the disk is unallocated.

At the capture, FOS showed this text for the partition:
`Not resizing filesystem /dev/sda4 (part too small)`

## Cause

At a capture, FOS makes the Windows partition smaller. FOS cannot do that when the
partition is nearly full, or when it has no room to move the files that are at the
end of the partition. FOS then leaves the partition as it is. It
also wrote the number of the partition into the file `d1.fixed_size_partitions`
of the image. A deploy never changes the size of a partition in that list.

## What happens now

- FOS still leaves such a partition as it is, but no longer puts it on the list. A deploy to a larger disk expands it.
- An NTFS partition below 4 GB, such as a recovery partition, keeps its size.
- With the text `ntfsresize cannot adjust its bad sector list`, the partition stays on
  the list, and a deploy does not expand it.
- The image still needs a disk that is as large as the source disk, because the
  partition was not made smaller.

## Correct an image that you have

1. Find the number of the Windows partition in the file `d1.partitions` in the
   folder of the image. It is the large partition.
2. Keep a copy of `d1.fixed_size_partitions` outside the folder of the image.
3. Remove the number of the Windows partition from `d1.fixed_size_partitions`.
   Example: `1:2:4:3` becomes `1:2:4` when Windows is partition 3.
4. Do the same on each storage node that holds the image, or let the replication
   copy the file.
5. Deploy the image to one test computer before you use it for more.

You can also free some space in Windows, and capture the image again.
