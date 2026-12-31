---
title: FOS Stops — This Task Is No Longer Active in FOG
aliases:
    - This task is no longer active in FOG
    - FOG has another task for this computer now
description: Why FOS stops because its task was canceled or replaced, what happened to the disk and the image, and what to do
context_id: task-no-longer-active
tags:
    - 1_9-changes
    - troubleshooting
    - tasks
    - fos
---

# FOS Stops — This Task Is No Longer Active in FOG

>[!info] New on dev-branch and in the next FOS release
>You need both parts: a FOG server from `dev-branch` or the 1.9 Beta, updated after
>31 December 2026, and the first FOS release after that date. See
>[[#Which side needs the update]].

## Symptom

FOS stops with this text:

```text
This task is no longer active in FOG: it was canceled, or FOG has another task for this computer now. <what FOS did> If FOG has another task, it starts at the next network boot. The server answered: The task this machine started is no longer active.
```

The answer of the server can be in another language.

## Cause

Someone canceled the task while the computer worked on it, or the task failed. FOG can have
a new task for the same computer. FOS stops, so that it does not start, complete or end the
new task.

FOS sends no error report for this stop.

## What to do

Find the middle part of the text in this table.

| Text | What happened | What to do |
|---|---|---|
| `So FOS stops, and it does not write the image.` | The task ended before the deploy or the capture started. A firmware update that runs before the deploy can be complete. | Create the task again if you still need it. |
| `So FOS stops, and it does not write firmware.` | No firmware was written. | Create the task again if you still need it. |
| `So FOS stops, and it writes no firmware and no image.` | The disk did not change. | Create the task again if you still need it. |
| `So FOS stops, and it does not read the firmware.` | The firmware list did not change. | Create the task again if you still need it. |
| `So FOS stops, and it does not run the test.` | The test did not run. | Create the task again if you still need it. |
| `So FOS stops, and it does not run the discovery.` | The network discovery did not run. | Create the task again if you still need it. |
| `FOS also did not find .mntcheck in the image folder of the storage node. So FOS stops, and it does not write the image.` | The task ended, and the storage node has a fault too. | Correct the image folder of the storage node first. |
| `FOS finished its work, but FOG did not confirm that the task is complete. Look at the task in FOG.` | The work on the computer is done, but the task was canceled or failed before FOS could complete it. | See the next section. |

Then start the computer from the network. If FOG has a new task, it starts.

### FOS finished its work

Look at the task in FOG. If it shows as complete, you do not need to do anything. If not:

- **After a deploy:** the image is on the disk. If FOG has a new deploy for this computer, it
  writes the disk again. Cancel that task if you do not need it.
- **After a capture:** FOG does not replace the image. Capture again if you need the new one.
- **After a wipe or another task:** the work is done. You do not need to do it again.

## Which side needs the update

| FOG server | FOS | What happens |
|---|---|---|
| Updated | Updated | FOS stops as this page says. |
| Updated | Older | The server cannot see which task FOS works on. The old task can still start, complete or end the new one. |
| Older | Updated | FOS can stop at the start of a task. The end of the old task can still complete the new one. |

A debug task does not have this check, because you can start a second task in the same boot.

Until both parts are updated, turn off the computer before you cancel its task. Then create the
new task. A deploy that you stop in this way leaves an incomplete image on the disk.

## Similar messages

- [[check-in-refused-for-one-minute|The Server Refused the Check-In for One Minute]]: FOS stops at
  the start, and the server did not say which task is gone.
- [[canceled-wipe-still-erases|A Canceled Wipe Still Erases the Disk]]: a wipe or a password reset
  asks the server again before it changes the disk, with its own text.
