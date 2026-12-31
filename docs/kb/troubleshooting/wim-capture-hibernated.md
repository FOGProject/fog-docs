---
title: WIM Capture Finds Windows Hibernated or Shut Down With Fast Startup
aliases:
    - Windows is hibernated or shut down with Fast Startup
description: Why the WinPE script stops a WIM capture when the source Windows volume is hibernated
context_id: wim-capture-hibernated
tags:
    - troubleshooting
    - windows
    - images
    - winpe
---

# WIM Capture Finds Windows Hibernated or Shut Down With Fast Startup

## Symptom

The WinPE script stops a capture. The message is:

```
Windows is hibernated or shut down with Fast Startup; shut it down with "shutdown /s /t 0" and capture again.
```

The message shows on the WinPE screen and in the task log. The script opens a
command prompt. The full log is `X:\fogwinpe.log`.

This message is in FOG 1.9 and later.

## Cause

The Windows volume holds a hibernation state. This happens after a hibernation
or after a normal **Shut down** with Fast Startup on. The volume is not
clean, and an image of it deploys a Windows that resumes from old state.

## Fix

- Start Windows on the source computer.
- Open a command prompt and run `shutdown /s /t 0`. This command is a full
  shutdown, and it does not use Fast Startup.
- Start the capture again.
- To keep the setting off, turn off Fast Startup in Windows. The script
  warns in its log when the source has Fast Startup on. It does not check this
  for an image with
  [Turn off Fast Startup](https://docs.fogproject.org/en/latest/management/web/wim-imaging/#turn-off-fast-startup) on.
  That option changes only the deployed Windows, so the source computer still
  needs a full shutdown.

The setting `FOG_CAPTUREIGNOREPAGEHIBER` makes the script delete
`hiberfil.sys` instead of stopping.
