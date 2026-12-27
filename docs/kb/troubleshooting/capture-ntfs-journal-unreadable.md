---
title: Capture Stops — FOS Cannot Read the NTFS Journal
aliases:
    - FOS cannot read the NTFS journal
    - so it cannot tell if Windows was shut down
description: Why a resizable capture of a Windows PC stops when FOS cannot read the NTFS journal, also without Fast Startup, and how to repair the drive
context_id: capture-ntfs-journal-unreadable
tags:
    - troubleshooting
    - windows
    - capture
    - fos
---

# Capture Stops — FOS Cannot Read the NTFS Journal

>[!info] This page describes FOS Latest from 20261227-160151

## Symptom

A capture of a **Single Disk - Resizable** image stops with this message:

```
FOS cannot read the NTFS journal of /dev/sda3, so it cannot tell if Windows was shut down. Check the disk in Windows (chkdsk), shut Windows down, then capture again.
```

The `Info:` line below it has the reason.

**This can happen on a PC that never used Fast Startup.** FOS did not store an image,
and did not change the disk.

## Cause

The journal is the record that Windows keeps of its last changes to a drive. FOS
reads it before each resizable capture, to find out if Windows was shut down fully.
FOS reads it on every NTFS partition of the disk, also on a data or recovery
partition.

When FOS cannot read it, the file system of that partition is damaged. A journal
that only has open changes does not cause this message.

## Fix

1. Start Windows, and open a command prompt as administrator.
2. Find the drive. `/dev/sda3` in the message is the third partition of the disk.
   `diskpart` lists the partitions:

    ```
    diskpart
    list disk
    select disk 0
    list partition
    list volume
    exit
    ```

3. Repair the drive. This example is for `C:`:

    ```
    chkdsk C: /f
    ```

    For the drive that Windows runs from, type `Y` and restart. Windows then repairs
    it before it starts.
4. A recovery partition has no drive letter. Give it one in `diskpart` with
   `select partition <number>` and `assign letter=R`, repair `R:`, and then remove the
   letter with `remove letter=R`.
5. Shut Windows down fully with `shutdown /s /t 0`, and capture again.

If `chkdsk` finds damage again after a repair, the disk can be failing. Save the data
first.

## Did this work before?

Probably not. An older FOS does not have this check, but it needs to read the same
part of the drive later. In a test with damaged NTFS volumes, the two tools that an
older FOS uses, `ntfsresize` and `partclone`, failed on each volume that this check
refuses. FOS now stops earlier and says what is wrong.

The test used small test volumes, not real computers. If a capture that worked before
stops here, and `chkdsk` finds nothing, please
[open an issue](https://github.com/FOGProject/fogproject/issues) with the `Info:` line.

## Related pages

- [[capture-fast-startup-windows-cache|Capture of a Windows That Used Fast Startup]]
- [[capture-failed-do-not-turn-off|A Capture Failed — Do Not Turn Off the PC Yet]]
