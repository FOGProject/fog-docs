---
title: No WinPE Media Is Set to Use for WIM Imaging
aliases:
    - No complete WinPE media is set to "Use for WIM imaging".
description: Why FOG refuses a WIM task when no Ready WinPE media has Use for WIM imaging checked
context_id: wim-no-media-flagged
tags:
    - troubleshooting
    - windows
    - boot-menu
    - winpe
---

# No WinPE Media Is Set to Use for WIM Imaging

## Symptom

FOG refuses to create a new WIM deploy or capture task, or a boot PIN for a WIM
image. Or a host boots for a WIM task and does not start WinPE. FOG or the boot
menu shows:

```
No complete WinPE media is set to "Use for WIM imaging".
```

This message is in FOG 1.9 and later.

## Cause

FOG boots a WIM task from a WinPE media with **Use for WIM imaging** checked.
It uses only a media that shows **Ready**. No media meets both tests. A media
that is **Incomplete** does not count. A media whose files are being replaced
is **Incomplete** until the replace ends.

## Fix

- Open **WinPE Boot Media**. Edit a media that has the PowerShell packages and
  check **Use for WIM imaging**.
- Check that the media shows **Ready**. If it is **Incomplete**, upload the
  missing files.
- If you have no such media, build one. See
  [Build a media for WIM imaging](https://docs.fogproject.org/en/latest/management/web/winpe-media/#build-a-media-for-wim-imaging).
- Create the task or the boot PIN again. If a task already waits, boot the host
  again.
