---
title: Deploy Stops — The Disk Is Too Small for the Image
aliases:
    - The disk is too small for the image
    - These will not exist on it
    - These may not exist on it
    - Could not make a partition table with smaller LVM partitions
description: What FOS checks before a deploy erases a disk, why a disk of exactly the size in the message can still be too small for Windows, and what a warning about missing partitions means
context_id: deploy-disk-too-small
tags:
    - troubleshooting
    - deploy
    - fos
---

# Deploy Stops — The Disk Is Too Small for the Image

>[!info] This page describes FOS Latest from 20261227-160151
>A FOS older than 20261227-160151 does not have this check. A deploy to a disk that
>is too small erased the disk first and failed after that.

It applies to the image types **Single Disk - Resizable** and **Multiple Partition
Image - Single Disk**. For **All Disks**, see
[[all-disks-which-disk|FOS Cannot Tell Which Disk Is for Which Disk of the Image]].
For a WIM image, see
[WIM Deploy Finds the Disk Too Small for the Image](https://docs.fogproject.org/en/latest/kb/troubleshooting/wim-deploy-disk-too-small/).

## The deploy stops

```
The disk /dev/sda is too small for the image. It has 6144 MiB, and the image needs at least 21893 MiB. The operating system needs free space on top of that to start. Use a larger disk. No disk was erased.
```

![[deploy-disk-too-small.png|FOS error screen: the disk /dev/sda is too small for the image, it has 6144 MiB and the image needs 21893 MiB, no disk was erased]]
*The stop on a disk of 6 GiB. This picture is from a test build, without the words "at least" and the sentence about free space.*

**Cause:** the partitions of the image do not fit on this disk. The old data on
the disk is still there.

**Fix:** use a larger disk.

>[!warning] Do not use a disk of exactly the size in the message
>It is the smallest disk that the files fit on, not a size that Windows can work
>with. Windows makes its page file and its hibernation file again at the first
>start, and they need some GB. In a test, a deploy to a disk of exactly that size
>completed, but Windows did not start.

A resizable image of a Linux with LVM can need more than the size of its files:

- XFS and btrfs volumes keep their full size.
- A partition behind the LVM partition keeps its place on the disk.
- An LVM inside an encrypted partition (LUKS) keeps its full size.
- A FOS older than 20261227-171200 cannot put an LVM on a disk with a GPT partition table on a
  smaller disk, also when its files would fit. Update FOS. You do not have to capture
  again.

### Could not make a partition table with smaller LVM partitions

```
Could not make a partition table with smaller LVM partitions for the disk /dev/sda. No disk was erased.
```

**Cause:** FOS makes a smaller copy of the partition table of the image for this disk,
and that failed. The file `d1.mbr` of the image can be damaged.

**Fix:** use a disk of the size of the source disk or larger, or capture the image
again.

## The disk is only just large enough for Windows

```
Warning: The disk /dev/sda is only just large enough for the image Lab. Windows needs about 4096 MiB of free space for its page file and its hibernation file, and may not start. Use a larger disk if it does not.
```

**Cause:** the files of the resizable image fit on the disk, but little space is
left. The number is half of the memory of the computer. Windows makes its page
file and its hibernation file again at the first start. A disk of at least the size
of the source disk gets no warning.

**Fix:** the deploy goes on. When Windows does not start, use a larger disk. An
image with hibernation off (`powercfg /h off` before the capture) needs less
space.

A FOS without this check shows no warning. The check is in FOS
`20261228-131635` or newer.

## The deploy goes on with a warning

This is about an image of the type **Multiple Partition Image - Single Disk** from
a disk with an MBR partition table:

```
Warning: The disk /dev/sda is too small for all partitions of the image Lab. These will not exist on it: partition 3.
```

![[deploy-partition-will-not-exist.png|FOS screen: warning that the disk is too small for all partitions of the image, and that partition 3 will not exist on it]]
*The deploy goes on without partition 3.*

| Text | Meaning |
|---|---|
| `These will not exist on it` | The partition starts behind the end of the disk. It and its files are not on the computer after the deploy |
| `These may not exist on it` | A logical partition (number 6 and higher). It exists only when the disk still has the partition records of an older install |

When none of the partitions that the image has files for would exist, the deploy
stops, and no disk is erased.

**Fix:** use a disk of the size of the source disk or larger. For a smaller disk,
capture again with **Single Disk - Resizable**.

The warning is also in the log of the task.
