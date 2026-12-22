---
title: WIM Deploy Finds the Disk Too Small for the Image
aliases:
    - The disk is too small for this image
description: Why the WinPE script stops a WIM deploy before it changes the disk, because the disk cannot hold the image
context_id: wim-deploy-disk-too-small
tags:
    - troubleshooting
    - windows
    - images
    - winpe
---

# WIM Deploy Finds the Disk Too Small for the Image

## Symptom

The WinPE script stops a deploy. The message is:

```
The disk is too small for this image: it has <N> bytes and the image needs <M>. The disk was not changed.
```

The message shows on the WinPE screen and in the task log. The script opens a
command prompt. The full log is `X:\fogwinpe.log`.

This message is in FOG 1.9 and later.

## Cause

The target disk is smaller than the space that the deploy needs. The need is
the sum of these parts:

- the system partitions: 276 MiB on UEFI (260 MiB EFI and 16 MiB MSR), or 100 MiB on BIOS;
- the applied size of the image;
- the staging partition, which is the size of `image.wim` plus 1 GiB;
- 1 GiB for alignment.

The script makes this check before it cleans the disk, so the disk keeps its
data.

## Fix

- Check that the script picked the disk that you expect. Set the
  **Host Primary Disk** of the host to the serial or the WWN of the larger disk.
- Use a larger disk.
- Capture the image from a source with a smaller Windows volume.
