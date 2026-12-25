---
title: WIM Capture Needs More Free Space on the Windows Volume
aliases:
    - The Windows volume has bytes free; the capture needs
    - The Windows volume has GiB free, and the capture needs
description: Why the WinPE script stops a WIM capture when the Windows volume lacks free space for the image file
context_id: wim-capture-not-enough-free-space
tags:
    - troubleshooting
    - windows
    - images
    - winpe
---

# WIM Capture Needs More Free Space on the Windows Volume

## Symptom

The WinPE script stops a capture. The message is:

```
The Windows volume has <F> GiB free, and the capture needs <N> GiB (70 % of the <U> GiB used) for a temporary copy. Free some space in Windows and capture again, or use an image with the Partclone engine, which needs no local copy.
```

The message shows on the WinPE screen and in the task log. The script opens a
command prompt. The full log is `X:\fogwinpe.log`.

This message is in FOG 1.9 and later.

## Cause

DISM writes `image.wim` to the Windows volume first, and then the script
uploads it. The volume needs free space of 70 % of its used bytes for this file.
The volume has less. The script stops before it writes anything to the disk.

## Fix

Free some space and capture again, or capture with Partclone.

### Free some space

- Start Windows on the source computer. Delete files or move them to another
  disk, until the free space is larger than the number in the message.
- Empty the Recycle Bin. Run Disk Cleanup.
- Shut Windows down with `shutdown /s /t 0`.
- Start the capture again.

### Capture with Partclone

Partclone sends the used blocks of the disk straight to the storage node. It
needs no room for a copy on the source computer. Create an image with the
**Imaging Engine** Partclone, assign it to the host, and start a **Capture**
task. That task starts FOS, not WinPE.
