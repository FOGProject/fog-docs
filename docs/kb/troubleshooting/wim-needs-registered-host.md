---
title: A WIM Task Needs a Registered Host
aliases:
    - A WIM task needs a registered host.
description: Why FOG refuses a WIM task for a pending host, a host-less deploy, a Boot PIN or a Quick Image deploy
context_id: wim-needs-registered-host
tags:
    - troubleshooting
    - images
    - windows
    - hosts
---

# A WIM Task Needs a Registered Host

## Symptom

FOG refuses a task for a WIM image. The message is:

```
A WIM task needs a registered host.
```

The message shows when you create the task. The API answers with HTTP 400 and
the same text.

This message is in FOG 1.9 and later.

## Cause

A WIM task finds its host by the MAC address, and it needs the host record for
the **Host Primary Disk** and the task. These cases have no usable host record:

- The host is pending approval.
- The deploy is host-less, for a computer that is not registered.
- The task is a Boot PIN deploy. FOG does not issue a Boot PIN for a WIM
  image.
- The deploy is a Quick Image deploy from the boot menu.

## Fix

- Register the host, and approve it if it is pending.
- Assign the WIM image to the registered host.
- Start a **Deploy** or **Capture** task from the host page.

See [[tasks#Tasks for a WIM image|Tasks for a WIM image]].
