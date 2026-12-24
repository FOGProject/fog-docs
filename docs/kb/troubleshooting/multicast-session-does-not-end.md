---
title: A Multicast Session Does Not End, or Ends With the Wrong State
aliases:
    - This Host Has Already Joined This Multicast Session
    - Multicast Task Stays Queued
description: Why a multicast task stayed queued, a restarted computer was refused after its session had finished, or a session showed Complete although nothing was sent
context_id: multicast-session-does-not-end
tags:
    - troubleshooting
    - multicast
    - imaging
    - tasks
---

# A Multicast Session Does Not End, or Ends With the Wrong State

## Symptom

You see one of these:

- A computer restarts after its multicast session has finished, and the
  computer shows this message on each try:

  ```
  This host has already joined this multicast session, which is now under way. A host cannot rejoin a session in progress. Cancel the task and re-create it once the current session has finished.
  ```

- A multicast task stays queued, and no session on the **Active Multicast Tasks** tab
  belongs to it.
- A session is **Complete**, but no computer received the image.
- A session waits for ever, and the image folder is not on the storage node.
- A session that completed changes to **Canceled** when its last computer fails
  or when you cancel that computer's task.

## Cause

- FOG kept the number of joined computers of a session that had ended. A
  computer that came back looked like one that joins a running stream.
- FOG created the task before its link to the session. When the link could not
  be saved, the task stayed.
- FOG did not read the exit code of the sender in each case.
- FOG skipped a session with no image folder, and never ended it.
- FOG canceled each session that lost its last computer, also one that had
  completed.

## Workaround

Cancel the task and the session, then create the task again. For a missing image
folder, put the folder back or capture the image again first.

## Fixed in

FOG 1.8.1.672 and later releases. A session with no image folder now waits for its
max wait, and FOG then cancels it. The multicast log names the image and the
path:

```
image NAME: the path PATH is missing, and the max wait of the session is over
```

When the max wait of a session is 0, FOG uses the setting `FOG_UDPCAST_MAXWAIT`.
