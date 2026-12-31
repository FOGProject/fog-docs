---
title: FOS Stops — The Server Refused the Check-In for One Minute
aliases:
    - The server refused the check-in for one minute
description: Why FOS stops at "Attempting to check in" when the server has no active task for the computer, and what to do
context_id: check-in-refused-for-one-minute
tags:
    - 1_9-changes
    - troubleshooting
    - imaging
    - fos
---

# FOS Stops — The Server Refused the Check-In for One Minute

>[!info] This page describes FOS `20261228-164754` or newer
>An older FOS tries again without a limit, and shows `In line for` with a time that
>grows. A multicast task needs FOG 1.9 on the server also.

## Symptom

FOS repeats `Attempting to check in` for about one minute. Then it stops:

```text
The server refused the check-in for one minute, so FOS stops. It answered: <the reason of the server>
```

## Cause

The server has no active task that this computer can start. The reason of the server
is at the end of the message. Common causes:

- Someone canceled the task while the computer started.
- Someone deleted the host.
- The task that started from the boot menu has ended.

A newer FOS and a newer server often show another text for the same cause. See
[[task-no-longer-active|This Task Is No Longer Active in FOG]].

## Fix

1. Read the reason at the end of the message.
2. Look at the task of the host in the web interface.
3. Create the task again if you still need it, and start the computer from the
   network.

## What does not stop

FOS still waits without a limit in these cases:

- The computer waits for its turn in the queue.
- The computer waits for its firmware window.
- The server does not answer.
