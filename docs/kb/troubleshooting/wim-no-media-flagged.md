---
title: No WinPE Media Is Set to Use for WIM Imaging
aliases:
    - No complete WinPE media is set to "Use for WIM imaging".
description: Why the boot menu refuses a WIM task when no Ready WinPE media has Use for WIM imaging checked
context_id: wim-no-media-flagged
tags:
    - troubleshooting
    - windows
    - boot-menu
    - winpe
---

# No WinPE Media Is Set to Use for WIM Imaging

## Symptom

A host boots for a WIM task and does not start WinPE. The boot menu shows:

```
No complete WinPE media is set to "Use for WIM imaging".
```

The message shows on the screen of the host at boot.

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
  [[winpe-media#Build a media for WIM imaging|Build a media for WIM imaging]].
- Boot the host again.
