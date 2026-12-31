---
title: WIM Images Do Not Support Multicast
aliases:
    - WIM images do not support multicast.
description: Why FOG refuses a multicast task for an image that uses the WIM (WinPE) engine
context_id: wim-no-multicast
tags:
    - troubleshooting
    - images
    - windows
    - multicast
---

# WIM Images Do Not Support Multicast

## Symptom

FOG refuses a multicast task. The message is:

```
WIM images do not support multicast.
```

The message shows when you create the task. The API answers with HTTP 400 and
the same text. The boot menu shows the same text when a host boots a multicast
task for a WIM image.

This message is in FOG 1.9 and later.

## Cause

The image has the **Imaging Engine** set to **WIM (WinPE)**. A WIM image is
deployed to one host at a time, with a unicast task. WIM imaging has no
multicast flow.

## Fix

- Start a **Deploy** task for each host, not a multicast task.
- To use multicast, capture the computer again with an image whose
  **Imaging Engine** is **Partclone**. You can change the engine of an existing
  image only while it has no data. See
  [Change the imaging engine](https://docs.fogproject.org/en/latest/management/web/images/#change-the-imaging-engine).
  In other cases, create a new image.

See [[tasks#Tasks for a WIM image|Tasks for a WIM image]] and
[WIM Imaging Through WinPE](https://docs.fogproject.org/en/latest/management/web/wim-imaging/).
