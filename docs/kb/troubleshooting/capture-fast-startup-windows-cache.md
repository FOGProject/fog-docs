---
title: Capture of a Windows That Used Fast Startup
aliases:
    - Resizable Capture Stops — Metadata Kept in Windows Cache
    - Metadata kept in Windows cache, refused to mount.
    - Windows is hibernated with a signed-in user
    - FOS cannot tell if a user is signed in to the hibernated Windows
    - Windows was shut down with Fast Startup, is hibernated, or did not shut down cleanly.
description: How FOS captures a Windows PC that was shut down with Fast Startup, when it stops, and how to shut Windows down fully
context_id: capture-fast-startup-windows-cache
tags:
    - troubleshooting
    - windows
    - capture
    - fos
---

# Capture of a Windows That Used Fast Startup

With Fast Startup on, a normal **Shut down** does not close Windows fully. It signs
the user out, and saves the rest of Windows to the file `hiberfil.sys` for the next
start.

>[!info] This page describes FOS Latest from 20261227-160151
>A FOS older than 20261227-160151 always stops at such a PC. See
>[an older FOS](#an-older-fos).

## What a resizable capture does

A capture of a **Single Disk - Resizable** image works. FOS prints:

```
 * Windows on /dev/sda3 was shut down with Fast Startup. FOS only reads this disk, and cleans the copy of Windows in memory.
```

![[capture-fast-startup-read-only.png|FOS capture screen: Windows on /dev/sda3 was shut down with Fast Startup. FOS only reads this disk, and cleans the copy of Windows in memory.]]
*FOS found a Fast Startup shutdown and goes on.*

- **The source PC does not change.** FOS writes nothing to its disk. Windows goes
  on from its saved state at the next start.
- **The image is clean.** It has no `hiberfil.sys`, so a deployed PC does not go on
  from the memory of the source PC.
- **The image fits a smaller disk,** as with other resizable images. A partition
  that cannot be made smaller keeps its size, and FOS says why.

>[!warning] A full shutdown gives a better image
>After Fast Startup, Windows can undo two changes that a deploy makes at the first
>start: the new computer name, and **Turn off Fast Startup**. FOS then shows this
>warning, on the screen and in the log of the task:
>
>`Windows on /dev/sda3 was not fully shut down when this image was captured. At its first start it can undo the new computer name.`
>
>To prevent it, restart the source PC or run `shutdown /s /t 0`, and capture again.
>The FOG agent can also set the name after the start.

## When the capture stops

FOS stops before it stores or changes anything.

| Message | Cause | What to do |
|---|---|---|
| `Windows is hibernated with a signed-in user. Start it, sign out or restart, then capture again.` | Somebody used **Hibernate**. The open files of the user would be missing in the image | Start Windows, sign out or restart, and capture again |
| `FOS cannot tell if a user is signed in to the hibernated Windows on /dev/sda3.` | FOS does not know the format of `hiberfil.sys`, for example after a large update of Windows, or it cannot read the user profiles | Start Windows, run `shutdown /s /t 0`, and capture again |
| `Windows still has changes for /dev/sda4 in its cache, and this disk has no Windows that was shut down with Fast Startup.` | A data disk was used by a Windows on another disk | Start that Windows, and shut it down fully |
| `FOS cannot read the NTFS journal of /dev/sda3, so it cannot tell if Windows was shut down.` | The file system has a fault. **This applies to every resizable capture,** also without Fast Startup | Repair the drive in Windows. See [[capture-ntfs-journal-unreadable\|FOS Cannot Read the NTFS Journal]] |
| `Windows was shut down with Fast Startup, and /dev/sda has a hybrid MBR, which FOS cannot capture without a change to the disk.` | A disk with two kinds of partition table | Shut Windows down fully, and capture again |
| `The partition table on /dev/sda needs a repair (...). FOS does not repair it, because Windows on it was shut down with Fast Startup and FOS only reads the disk.` | FOS repairs such a table on other disks | Shut Windows down fully, and capture again |
| `Linux was not shut down cleanly: it has open changes on /dev/sda5.` | A disk with Windows and Linux. FOS cannot finish the open work of Linux on a disk that it only reads | Start Linux and run `systemctl poweroff`, then capture again |

![[capture-fast-startup-signed-in.png|FOS error screen: Windows is hibernated with a signed-in user. Start it, sign out or restart, then capture again.]]
*A Windows that was hibernated while a user was signed in.*

This does not apply to the **Multiple Partition** and **Raw** image types. They copy
the partitions as they are, with `hiberfil.sys`. Shut Windows down fully before such
a capture.

## An older FOS

An older FOS stops with `Could not mount /dev/sda3`. The `Reason:` part has this text:

```
Metadata kept in Windows cache, refused to mount.
```

![[capture-fast-startup-refused.png|FOS error screen: Could not mount /dev/sda3, Metadata kept in Windows cache, refused to mount, and the advice about Fast Startup]]
*An older FOS at the same PC.*

Update FOS to Latest, or shut Windows down fully:

1. Start Windows on the source PC.
2. Open a command prompt and run `shutdown /s /t 0`. A **Restart** works too, when
   the PC then starts from the network.
3. Start the capture again.

## Turn off Fast Startup

- **On this PC:** open **Control Panel → Power Options → Choose what the power
  buttons do**, and clear **Turn on fast startup**.
- **On every PC that you deploy:** turn on the image option
  [Turn off Fast Startup](https://docs.fogproject.org/en/latest/management/web/images/#turn-off-fast-startup) (FOG 1.9 and later).
  It changes only the deployed PCs, not the source PC.

For a BitLocker partition the message is different. See
[[capture-refused-bitlocker-encrypting|Capture Stops at a BitLocker Partition]].
For a WIM image, see
[WIM Capture Finds Windows Hibernated](https://docs.fogproject.org/en/latest/kb/troubleshooting/wim-capture-hibernated/).
