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
- **Password Reset** asks before it changes a password.
- The task shows as in progress while it runs. This is so for **Test Disk** and
  **File Recovery** too.
- When FOS has started to erase, a cancel in FOG no longer stops it.
- When the server does not answer, the wipe goes on.
- A deploy, a multicast or a capture that waits at its check-in stops after one
  minute when its task was canceled. Before, it waited without an end.

## Workaround for older versions

Turn off the host before the countdown of 60 seconds ends. Then cancel the task
in FOG, before you start the host again.
