---
title: WIM Tasks Do Not Support Firmware-First Deploys
aliases:
    - WIM tasks do not support firmware-first deploys.
description: Why FOG refuses a WIM deploy that has Update firmware first turned on
context_id: wim-no-firmware-first
tags:
    - troubleshooting
    - images
    - windows
    - firmware
---

# WIM Tasks Do Not Support Firmware-First Deploys

## Symptom

FOG refuses a deploy for a WIM image. The message is:

```
WIM tasks do not support firmware-first deploys.
```

The message shows when you create the task. The API answers with HTTP 400 and
the same text.

This message is in FOG 1.9 and later.

## Cause

The task has **Update firmware first** turned on. FOS installs the firmware
updates before the deploy. WinPE has no firmware step.

## Fix

- Clear **Update firmware first** and start the deploy again.
- To update the firmware, start a **Firmware Update** task on the host before
  the deploy. See [[tasks#Update firmware first on a deploy|Update firmware first on a deploy]].
