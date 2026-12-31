---
title: WIM Task Stops, the WinPE Media Has No PowerShell Storage Cmdlets
aliases:
    - This WinPE media has no PowerShell storage cmdlets
description: Why the WinPE script stops a WIM task at the start, because the media lacks WinPE-StorageWMI
context_id: wim-media-no-storage-cmdlets
tags:
    - troubleshooting
    - windows
    - winpe
    - boot-menu
---

# WIM Task Stops, the WinPE Media Has No PowerShell Storage Cmdlets

## Symptom

A WIM task starts WinPE, and the script stops at once. The message is:

```
This WinPE media has no PowerShell storage cmdlets; add WinPE-StorageWMI.
```

The message shows on the WinPE screen and in the task log. The script opens a
command prompt. The full log is `X:\fogwinpe.log`.

This message is in FOG 1.9 and later.

## Cause

The media that is set to **Use for WIM imaging** has no `WinPE-StorageWMI`
package. Without it, WinPE has no `Get-Disk` and `Get-Partition` cmdlets, and
the script cannot find the disk.

## Fix

- Add `WinPE-StorageWMI.cab` and `WinPE-StorageWMI_en-us.cab` to the image with
  `Dism /Add-Package`. See
  [Build a media for WIM imaging](https://docs.fogproject.org/en/latest/management/web/winpe-media/#build-a-media-for-wim-imaging).
- Upload the new files as the WinPE media.
- Check that the media shows **Ready** and has **Use for WIM imaging** checked.
- Boot the host again.
