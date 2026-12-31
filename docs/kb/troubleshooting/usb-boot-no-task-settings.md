---
title: USB Boot — The FOG Server Gave No Task Settings for This Computer
aliases:
    - The FOG server gave no task settings for this computer
description: Why a computer that starts FOS from a USB stick stops before its task, and what to do
context_id: usb-boot-no-task-settings
tags:
    - 1_9-changes
    - troubleshooting
    - tasks
    - fos
---

# USB Boot — The FOG Server Gave No Task Settings for This Computer

>[!info] New in the next FOS release
>This text comes with the first FOS release after 31 December 2026. Before, FOS went on
>without settings and stopped later with another error.

## Symptom

A computer starts FOS from a USB stick. FOS shows one of these texts, waits, and restarts:

```text
 * The FOG server gave no task settings for this computer: <the answer of the server>
 * Check in FOG that this computer is registered and has a task, then boot it again.
```

```text
 * The FOG server did not answer.
 * Check the network and the FOG server, then boot this computer again.
```

## Cause

A USB boot asks the FOG server which task the computer has. The server refused, or it did
not answer. The first line ends with the reason of the server. Examples are that the
computer is not registered, that it has no active task, or that its MAC address belongs to
two hosts.

## What to do

1. Read the reason in the first line.
2. If the computer is not registered, register it. The entries of the USB menu that
   register a computer work without a task.
3. If the computer has no task, create one in FOG.
4. If the MAC address belongs to two hosts, see
   [[kb/reference/host-identity#When the MACs fit two hosts equally|When the MACs fit two hosts equally]].
5. Start the computer from the USB stick again.

A computer that starts from the network does not show this text.
