---
title: FOS Cannot Tell Which Disk Is for Which Disk of the Image
aliases:
    - FOS cannot tell which disk is for which disk of the image
    - A disk of this computer is too small for its disk of the image
    - The Host Primary Disk field of the host names a disk that this computer does not have
    - This computer has fewer disks than the image
    - No disk of this computer has partitions, so an All Disks image would be empty
description: What each message of an All Disks deploy or capture means, why a deploy that worked before can stop now, and how to name the disks in Host Primary Disk
context_id: all-disks-which-disk
tags:
    - troubleshooting
    - imaging
    - deploy
    - capture
    - fos
---

# FOS Cannot Tell Which Disk Is for Which Disk of the Image

>[!info] This page describes FOS Latest from 2026-12-27
>A FOS older than 2026-12-27 does not have these messages.

This page is about the image type *Multiple Partition Image - All Disks (Not
Resizable)*, for Windows and for Linux.

The rules on this page were tested in virtual machines. They were not tested on
real computers yet. The [release notes of FOS 2026-12-27](https://github.com/FOGProject/fos/releases/tag/20261227-070600)
list all changes of that release.

## Symptom

A deploy stops. The message lists the disks of the image and of the computer:

```text
FOS cannot tell which disk is for which disk of the image Lab. No change was made to any disk.
   Image: disk 1 238.5G (no match), disk 2 476.9G (no match)
   /dev/sda (465.8G, Samsung SSD 860 EVO 500GB): no match
   /dev/sdb (931.5G, ST1000DM010-2EP102): no match
   /dev/sdc (1.8T, WDC WD20EZBX-00AYRA0): no match
   Disconnect the disks that are not in the image. Or name the right disks in order, with commas, in the Host Primary Disk field of the host.
```

![[all-disks-no-match.png|The FOS error: no disk of this computer matches a disk of the image]]

**FOS erased nothing.** The disks are as they were.

## Cause

One of these is true:

- **The computer has more internal disks than the image**, and the sizes do not
  tell which disks are the right ones. FOS could erase a disk with your data.
- **A USB disk has the exact size of a disk of the image**, and an internal disk of
  another size would take its place. The list then says
  `USB or removable, the same size as disk 2`.

For the rules, see
[[kb/how-tos/capture-linux#all-disks-how-fos-chooses-the-disks|How FOS chooses the disks]].

## Fix

Do one of these:

- **Name the disks by serial number.** Open the host. On the **General** tab, set
  **Host Primary Disk** to the serial numbers of the disks for the image. Use the
  order of the image, with commas between them: `S3Z8NB0K123456,ZN1A2B3C`. Click
  **Update**, and deploy again. A USB disk that you name counts too.
- **Disconnect the disks that are not in the image.** Shut the computer down first.
  Then deploy again.

To find the serial numbers:

- Linux: `lsblk -d -o NAME,SIZE,MODEL,SERIAL,TRAN`
- Windows, in PowerShell: `Get-Disk | Select-Object Number, FriendlyName, SerialNumber, Size`

## Other messages that stop a deploy

FOS shows each of these before it erases anything.

### A disk is too small

```text
A disk of this computer is too small for its disk of the image Lab. No change was made to any disk.
   Image: disk 1 476.9G (/dev/sda), disk 2 931.5G (/dev/sdb)
   /dev/sda (465.8G, Samsung SSD 860 EVO 500GB): too small for disk 1
   /dev/sdb (1.8T, WDC WD20EZBX-00AYRA0): for disk 2
   Connect a larger disk. Or name the right disks in order, with commas, in the Host Primary Disk field of the host.
```

**Cause:** the partitions of the image do not fit on the disk. An All Disks image
does not resize.

**What to do:** use a larger disk. If FOS chose the wrong disk, name the right disks
in **Host Primary Disk**.

### Host Primary Disk names a disk that is not there

```text
The Host Primary Disk field of the host names S3Z8NB0K123456, but this computer has no such disk. It has more disks than the image Lab, so FOS could erase a disk that is not in the image. No change was made to any disk. Correct the field, or empty it.
```

**Cause:** the disk was replaced, or the name has a typing error. Without that name,
the next name would move up by one place, and FOS could write to the wrong disk. A
USB disk that the field names counts as a disk of the computer here.

**What to do:** correct the field.

### A disk changed or disappeared

```text
The disk /dev/nvme0n1 changed or disappeared before the deploy: expected S3Z8NB0K123456
   No change was made to any disk. Deploy again.
```

**Cause:** FOS checks the disks again just before the first write. One of them is
not the same disk any more, or it does not answer.

**What to do:** deploy again. If the message comes back, check the disk and its
cable.

### Files of the image are missing

| Message | What to do |
|---|---|
| `The image Lab has no files of a disk in <folder>. No change was made to any disk.` | Check the image folder on the storage node. Capture the image again |
| `The image Lab has no file with any partition of disk 2. No change was made to any disk. Capture the image again.` | Capture the image again |
| `The image Lab has no file with partition 3 for the disks of this computer. No change was made to any disk.` | The image is set to deploy one partition, and no disk of the image has it. Choose another partition for the image |

### The sector size is different

`Sector size mismatch` now stops the deploy before the first disk is erased, also
when only the second disk is the reason. See
[[sector-size-mismatch|Deploy Refused — Sector Size Mismatch]].

## Warnings: the deploy goes on

These warnings are on the screen and in the task log.

**The computer has fewer disks than the image.** FOS deploys the first disks of the
image:

```text
This computer has fewer disks than the image Lab. Not deployed: disk 2 (931.5G).
```

When a USB disk is connected, the warning also has this text. FOS did not write to
that disk:

```text
FOS does not write to a USB or removable disk by itself: /dev/sdd (931.5G, Elements 25A3). To deploy to it, name the disks in the Host Primary Disk field of the host, in the order of the image and with commas between them.
```

**A name in Host Primary Disk is for no disk**, and the computer has no more disks
than the image. Or two names are for the same disk. A capture can show this warning
too:

```text
The Host Primary Disk field of the host names S3Z8NB0K123456, but this computer has no such disk, or another name in the field is for the same disk. FOS does not use that name.
```

Correct the field. Check that each disk got the right disk of the image. The deploy
can still stop after this warning, for another reason on this page.

## Messages at a capture

**A disk without partitions is left out.** The capture goes on:

```text
/dev/sdb (931.5G, ST1000DM010-2EP102) has no partitions, so it is not in the image.
```

Such a disk can still have data, for example a whole-disk LVM disk. Back it up in
another way. See
[[kb/how-tos/capture-linux#all-disks-a-disk-without-partitions|A disk without partitions]].

**No disk has partitions.** The capture stops:

```text
No disk of this computer has partitions, so an All Disks image would be empty. FOS stored nothing. To capture one disk as it is, use an image of the type Raw Image.
```

## What worked before, and what happens now

These deploys ended without an error before:

| Deploy | Now |
|---|---|
| The image has a disk that is a USB disk on this computer, and no name is set | FOS stops when an internal disk of another size would take its place. Name the disks in **Host Primary Disk** |
| A USB disk was needed to reach the number of disks. FOS wrote to it | FOS leaves the USB disk alone and shows a warning. Name the disks to use it |
| MBR image, smaller disk, and a partition starts behind the end of the disk. FOS left that partition out | FOS stops |
| Windows XP to 8.1, only **Partition Table and MBR only**, and more disks than the image. The extra disk lost its partition table | FOS stops |
| Windows XP to 8.1, only **Partition Table and MBR only**, and the image folder is empty. FOS wrote its default MBR | FOS stops |
| **Host Primary Disk** names only some of the disks, or the image has two disks of the same size | The exact sizes decide first, then the order. Two disks can change places |

These deploys failed before too, but some disks were erased by then. Now FOS stops
first:

- The computer has more internal disks than the image, and the sizes do not decide.
- The same, and a name in **Host Primary Disk** is for no disk.
- A disk is too small for its disk of the image (GPT).
- A file of the image is missing.
- The second disk or a later one has another sector size.

>[!danger] One risk stays
>With more disks than the image, a data disk of exactly the same size as a disk of
>the image can still be chosen. Name the disks by serial number, or disconnect the
>data disk.

## See also

- [Image Management](https://docs.fogproject.org/en/latest/management/web/images/)
- [[capture-linux|Capture and Deploy a Linux Computer]]
