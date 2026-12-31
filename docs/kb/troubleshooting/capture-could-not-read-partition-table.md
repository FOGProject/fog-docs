---
title: Capture Stops — Could Not Read the Partition Table
aliases:
    - Could not read the partition table
    - Capture a disk with an Apple partition map
description: Why a capture stops when FOS cannot read the partition table of a disk, and how to capture that disk
context_id: capture-could-not-read-partition-table
tags:
    - troubleshooting
    - capture
    - disks
    - fos
---

# Capture Stops — Could Not Read the Partition Table

>[!info] This page describes FOS `20261228-164754` or newer
>An older FOS does not stop here. The image gets an empty partition table, and
>nothing says so.

## Symptom

A capture stops with this message:

```text
Could not read the partition table of /dev/sda. Check this disk, or capture with the Raw image type.
```

## Cause

The disk has partitions, but FOS cannot read its partition table. An image without
the table does not deploy. There are two common reasons:

- The disk uses a type of table that FOS does not support, for example an Apple
  partition map.
- The disk has a read error.

## Fix

- **A table that FOS does not support:** use an image with the
  [image type](https://docs.fogproject.org/en/latest/management/web/images/) **Raw**, and capture that disk alone. Raw
  copies the whole disk, so it needs more time and space.
- **A disk with a read error:** check the disk, and replace it if necessary. Then
  start the capture again.

## See also

- [[capture-could-not-save-partition-table|Capture Stops — Could Not Save the Partition Table or the Boot Loader]]
