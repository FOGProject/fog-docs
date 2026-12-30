---
title: A Canceled Wipe Still Erases the Disk
aliases:
    - Cancel a wipe task in time
    - Wipe runs after the task was canceled
    - Password Reset runs after a cancel
    - Wipe task stays queued while it runs
description: Why a disk wipe ran although its task was canceled in FOG, what FOS does now, and how to stop a wipe on an older FOS
context_id: canceled-wipe-still-erases
tags:
    - troubleshooting
    - tasks
    - fos
---

# A Canceled Wipe Still Erases the Disk

>[!info] FOS Latest 20261230-105020 or later, and an updated FOG server
>The fix needs both parts: the FOS init from the **Latest** release 20261230-105020 or later, and a FOG server from `dev-branch` or the 1.9 Beta. The **Initrd Update** tab on **Imaging → Boot → Kernels & Inits** installs the FOS init (**FOG Configuration → Kernel Update** in FOG 1.8.0 and earlier).
>
>FOS Latest 20261230-135141 or later also stops a wipe when the server does not answer.

## Symptom

You start a **Fast Wipe**, a **Normal Wipe** or a **Full Wipe**. The host starts
FOS, and you cancel the task in FOG. The host erases the disk anyway.

A second sign of the same fault: the task shows as queued in FOG while the host
erases the disk.

## Cause

FOS read the task when it started, and did not ask the server again. **Password
Reset** did the same.

## What happens now

- After the countdown, the host asks the server directly before it erases. When
  the task was canceled, FOS stops with this text:
  `This task was canceled in FOG, so nothing on /dev/sda was erased.`
- **Password Reset** follows the same rules before it changes a password.
- The task shows as in progress while it runs. This is so for **Test Disk** and
  **File Recovery** too.
- When FOS has started to erase, a cancel in FOG no longer stops it.
- FOS erases only when the server says that the task may start. It asks for about
  one minute, or for some minutes when the server is very slow. Without a clear
  answer it erases nothing, and shows this text:
  `The FOG server did not confirm this task, so nothing on /dev/sda was erased.`
  The task stays in FOG, and starts again at the next network boot. Before FOS
  Latest 20261230-135141, the wipe went on when the server did not answer.
- When another task replaced the wipe, FOS erases nothing and shows this text:
  `FOG has another task for this computer now, so nothing on /dev/sda was erased.`
- A computer that cannot read its task settings erases nothing. The cause is most
  often the setting `FOG_HOSTKEY_ALLOWED_SOURCES`: add the address or the network
  of the computer to it. If the setting is empty, leave it empty: that allows every
  computer.
- With a FOG server older than 1.7.0, FOS cannot see that a task was canceled.
- A deploy, a multicast or a capture that waits at its check-in stops after one
  minute when its task was canceled. Before, it waited without an end.

## Workaround for older versions

Turn off the host before the countdown of 60 seconds ends. Then cancel the task
in FOG, before you start the host again.
