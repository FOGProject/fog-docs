---
title: WIM Images Support Only Deploy and Capture Tasks
aliases:
    - WIM images support only deploy and capture tasks.
description: Why FOG refuses a task other than Deploy, Deploy - No Snapins or Capture for a WIM image
context_id: wim-only-deploy-and-capture
tags:
    - troubleshooting
    - images
    - windows
    - tasks
---

# WIM Images Support Only Deploy and Capture Tasks

## Symptom

FOG refuses a task for a WIM image. The message is:

```
WIM images support only deploy and capture tasks.
```

The message shows when you create the task. The API answers with HTTP 400 and
the same text. The boot menu also shows it for a WIM deploy to an unregistered
or pending computer, when the boot menu item adds `mode=debug`. Remove the
argument from the item.

This message is in FOG 1.9 and later.

## Cause

The image has the **Imaging Engine** set to **WIM (WinPE)**. WinPE runs only
three task types for a WIM image: **Deploy**, **Deploy - No Snapins** and
**Capture**.

## Fix

- Start a **Deploy**, **Deploy - No Snapins** or **Capture** task.
- For any other task type, use a host with a Partclone image, because FOS runs
  those tasks.

See [[tasks#Tasks for a WIM image|Tasks for a WIM image]].
