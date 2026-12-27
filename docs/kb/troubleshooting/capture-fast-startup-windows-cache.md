---
title: Resizable Capture Stops — Metadata Kept in Windows Cache
aliases:
    - Metadata kept in Windows cache, refused to mount.
    - Windows was shut down with Fast Startup, is hibernated, or did not shut down cleanly.
description: Why a resizable capture cannot mount a Windows partition after a Fast Startup shutdown or a hibernation, and how to shut Windows down so that the capture works
context_id: capture-fast-startup-windows-cache
tags:
    - troubleshooting
    - windows
    - capture
    - fos
---

# Resizable Capture Stops — Metadata Kept in Windows Cache

## Symptom

A capture of a **Single Disk - Resizable** image stops with
`Could not mount /dev/sda3`. The `Reason:` part has this text:

```
Metadata kept in Windows cache, refused to mount.
```

A newer FOS also says what to do:
<!-- TODO-RELEASE: name the FOS Latest tag or date that first shows this text -->

```
Windows was shut down with Fast Startup, is hibernated, or did not shut down cleanly.
Start Windows, then restart it or run "shutdown /s /t 0", and capture again.
To avoid this, turn off Fast Startup in Windows.
```

![[capture-fast-startup-refused.png|FOS error screen: Could not mount /dev/sda3, Metadata kept in Windows cache, refused to mount, and the advice about Fast Startup]]
*A resizable capture after a Fast Startup shutdown, with the newer text at the bottom.*

An older FOS stops in the same place, without these three lines. The fix is the
same.

## Cause

Windows still has changes for this partition that are not on the disk. With Fast
Startup on, a normal **Shut down** does this every time. FOS stops, because a
write to the partition now could lose data. The capture did not change the disk.

## Fix

1. Start Windows on the source PC.
2. Open a command prompt and run `shutdown /s /t 0`. This is a full shutdown. A
   **Restart** works too, when the PC then starts from the network.
3. Start the capture again.

## Turn off Fast Startup

- **On this PC:** open **Control Panel → Power Options → Choose what the power
  buttons do**, and clear **Turn on fast startup**.
- **On every PC that you deploy:** turn on the image option
  [[1.6/management/web/images#Turn off Fast Startup|Turn off Fast Startup]] (FOG 1.9 and later).
  It changes only the deployed PCs, not the source PC.

For a BitLocker partition the message is different. See
[[capture-refused-bitlocker-encrypting|Capture Stops at a BitLocker Partition]].
For a WIM image, see
[[wim-capture-hibernated|WIM Capture Finds Windows Hibernated]].
