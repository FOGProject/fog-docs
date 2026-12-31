---
title: WIM Tasks Do Not Support Choosing the Target Disk at the Client
aliases:
    - WIM tasks do not support choosing the target disk at the client
description: Update the FOG server when it refuses a WIM task that has Choose the target disk at the client turned on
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

A FOG 1.9 server can show this message.

## Cause

The task has **Choose the target disk at the client** turned on. The server
that shows this message has no disk menu for WinPE, so it refuses the task.

A newer FOG server does not have this refusal. The WinPE script asks for the
target disk at the computer.

## Fix

Update the FOG server. Then create the task again. Choose the option only when
a person is at the computer. See
[Choose the target disk at the computer](https://docs.fogproject.org/en/latest/management/web/wim-imaging/#choose-the-target-disk-at-the-computer).

To deploy without the update:

- Clear **Choose the target disk at the client** on the task.
- Open the host. Set **Host Primary Disk** to the serial number or the WWN of
  the target disk. A Linux name such as `/dev/sda` does not work. See
  [[kb/troubleshooting/wim-deploy-linux-primary-disk|WIM deploy refuses a Linux Host Primary Disk]].
- Start the task again.

See [[tasks#Tasks for a WIM image|Tasks for a WIM image]].
