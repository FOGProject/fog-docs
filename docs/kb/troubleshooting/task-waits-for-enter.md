---
title: A Task Waits for Enter Before It Restarts or Shuts Down
aliases:
    - Press [Enter] key to continue
    - Firmware Inventory does not shut down
    - Shutdown when complete comes five minutes late
    - Disk Surface Test never ends
    - Test Disk shows nothing and never ends
    - must be 32-bit value
description: Why Firmware Inventory and six other tasks waited for a key press at the end, what FOS does now, and what to do on an older FOS
context_id: task-waits-for-enter
tags:
    - troubleshooting
    - tasks
    - fos
---

# A Task Waits for Enter Before It Restarts or Shuts Down

>[!info] FOS Latest 20261230-091327 or later
>The fix is in FOS. A FOG server gets it when it uses the FOS init from the **Latest** release 20261230-091327 or later. The **Initrd Update** tab on **Imaging → Boot → Kernels & Inits** installs it (**FOG Configuration → Kernel Update** in FOG 1.8.0 and earlier).

## Symptom

The task did its work, and the computer stays on with this text:

```
 * Press [Enter] key to continue
```

It does not restart, and **Shutdown when complete** seems to do nothing.

## Cause

These tasks show their results, so FOS waited for a person to read them. It
waited also when nobody was at the computer.

| Task | Wait on an older FOS |
|---|---|
| Firmware Inventory, Firmware Update, Secure Boot dbx Update, Disk Diagnostics, Network Discovery, Performance Test | 5 minutes |
| Disk Surface Test | No limit, after each disk |

## What happens now

- The task waits 10 seconds, then it restarts or shuts down the computer.
  **Enter** ends the wait early.
- A task that you start with **Debug** still waits for a person.
- The result of Disk Surface Test was only on the screen. Now the task log gets
  a warning when a disk has bad blocks, or when the test of a disk stops.

The other results are on the tabs of the host, as before.

Two more faults of these tasks are gone with the same FOS:

- **Test Disk** hid the menu of the TestDisk tool, so the task waited for a key
  and showed nothing. The menu is on the screen now. This task needs a person at
  the computer.
- **Disk Surface Test** did not test a disk of 4 TiB or more. The screen said
  `must be 32-bit value`.

## Workaround for older versions

Press **Enter** at the computer. Disk Surface Test needs it after each disk. The
other tasks of the table also go on by themselves after 5 minutes.

For Test Disk, update FOS. On an older FOS its menu is not on the screen. To
leave such a task, cancel it in FOG and restart the computer.
