---
title: WIM Tasks Do Not Support Choosing the Target Disk at the Client
aliases:
    - WIM tasks do not support choosing the target disk at the client
description: Why FOG refuses a WIM task that has Choose the target disk at the client turned on
context_id: wim-no-disk-choice-at-client
tags:
    - troubleshooting
    - images
    - windows
    - tasks
---

# WIM Tasks Do Not Support Choosing the Target Disk at the Client

## Symptom

FOG refuses a deploy for a WIM image. The message is:

```
WIM tasks do not support choosing the target disk at the client; set the Host Primary Disk to a serial or WWN.
```

The message shows when you create the task. The API answers with HTTP 400 and
the same text.

This message is in FOG 1.9 and later.

## Cause

The task has **Choose the target disk at the client** turned on. That option
shows a disk menu in FOS. WinPE has no such menu.

## Fix

- Clear **Choose the target disk at the client** on the task.
- Open the host. Set **Host Primary Disk** to the serial number or the WWN of
  the target disk. A Linux name such as `/dev/sda` does not work. See
  [[kb/troubleshooting/wim-deploy-linux-primary-disk|WIM deploy refuses a Linux Host Primary Disk]].
- Start the task again.

See [[tasks#Tasks for a WIM image|Tasks for a WIM image]].
