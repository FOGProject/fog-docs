---
title: A Capture Failed — Do Not Turn Off the PC Yet
aliases:
    - Growing the file systems that this capture shrank. Do not turn off this computer.
    - The file system is still smaller than its partition
    - Drive C is full after a failed capture
description: Why a PC must stay on after a failed resizable capture, what can happen if it loses power, and how to give a drive its full size back
context_id: capture-failed-do-not-turn-off
tags:
    - troubleshooting
    - capture
    - windows
    - linux
    - fos
---

# A Capture Failed — Do Not Turn Off the PC Yet

>[!danger] Leave the PC on until it says that it will reboot
>After a failed **Single Disk - Resizable** capture, FOS still works on the disk
>of the PC. If the PC loses power at that moment, the file system can be damaged,
>and you can lose data. Wait for `Computer will reboot in 1 minute`.

## What you see

First the error, then this line:

```
 * Growing the file systems that this capture shrank. Do not turn off this computer.
```

![[capture-failed-grow-back.png|FOS screen after a failed capture: Growing the file systems that this capture shrank. Do not turn off this computer. Resizing ntfs volume, Done. Clearing ntfs flag, Done. Computer will reboot in 1 minute.]]
*FOS gives the drive its size back. When the reboot box shows, it is done.*

This line is in FOS from the release that includes the fix.
<!-- TODO-RELEASE: put the FOS Latest tag or date in the line above -->

## Why the PC must stay on

A resizable capture makes the file systems on the disk smaller for a short time.
After the capture, FOS makes them full size again. A failed capture needs that
last step too.

**The risk is there in every resizable capture, not only in a failed one.** Do not
turn off the PC, and do not close the lid of a laptop, while FOS shrinks or grows
a partition. Connect a laptop to its power supply first. Before you capture a PC
with data that you cannot replace, make a backup.

An image type that is not resizable does not change the size of anything on the
source PC.

## What to do

1. Wait until the screen says `Computer will reboot in 1 minute`.
2. Read the error, and correct its cause. Often the image folder is full, or FOS
   cannot write to it. See
   [[capture-could-not-save-partition-table|Could Not Save the Partition Table or the Boot Loader]].
3. Start the capture again.

## If the PC lost power, or the drive is still small

An older FOS does not grow the drives after an error. FOS also says so when it
cannot grow one:

```
 * The file system on /dev/sda3 is still smaller than its partition
```

Windows then starts, but drive C has little or no free space.

- **Windows:** open a command prompt as administrator, start `diskpart`, and run:

  ```
  select volume C
  extend filesystem
  ```

  Then run `chkdsk C: /scan`.
- **Linux (ext4):** in a debug task, run `e2fsck -f /dev/sda2` and then
  `resize2fs /dev/sda2`, with the name of your partition.
- **Or capture the PC again.** A capture that finishes also gives the drives their
  full size.
- **If Windows does not start:** start from a Windows installation or recovery
  medium, and run `chkdsk C: /f` in its command prompt. The drive can have
  another letter there.
