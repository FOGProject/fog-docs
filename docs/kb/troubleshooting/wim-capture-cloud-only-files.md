---
title: WIM Capture Finds Files That Are Only in the Cloud
aliases:
    - files on the Windows volume are only in the cloud
description: Why the WinPE script stops a WIM capture when the source has OneDrive Files On-Demand placeholders
context_id: wim-capture-cloud-only-files
tags:
    - troubleshooting
    - windows
    - images
    - winpe
---

# WIM Capture Finds Files That Are Only in the Cloud

## Symptom

The WinPE script stops a capture. The message is:

```
<N> files on the Windows volume are only in the cloud (OneDrive Files On-Demand or another offline store), such as <path>. DISM captures them, but a deploy cannot apply them. In Windows, make them local (Always keep on this device) or remove them, and capture again.
```

The message shows on the WinPE screen and in the task log. The script opens a
command prompt. The full log is `X:\fogwinpe.log`.

This message is in FOG 1.9 and later.

## Cause

Some files on the Windows volume have the Offline attribute. They are
placeholders, for example from OneDrive Files On-Demand. DISM captures the
placeholders, but the deploy fails when it applies them, after it erased the
target disk. The script stops the capture so that the image is never made.

## Fix

- Start Windows on the source computer.
- In File Explorer, right-click the folder that holds the files. Click
  **Always keep on this device**. Or delete the files.
- Shut Windows down with `shutdown /s /t 0`.
- Start the capture again.
