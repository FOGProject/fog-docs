---
title: Capture Refused — Image Already Has a Capture Task
aliases:
    - image already has a capture task
    - Cancel it first
description: Why FOG 1.8 refuses a second capture task for an image that is already being captured
context_id: capture-refused-image-already-has-capture
tags:
    - troubleshooting
    - images
    - capture
---

# Capture Refused — Image Already Has a Capture Task

## Symptom

FOG refuses a capture task. The message is:

```
Image <image> already has a capture task (host <host>). Cancel it first.
```

The message shows when you create the task, from the host page, a group, the
API, or a scheduled task.

## Cause

FOG 1.8 and later allow one capture task for each image at a time. A capture
can land on a site's master node. Then that site's group holds the newest copy
of the image. Two captures at once could land on two sites, and the second
would replace the first. Earlier versions allowed the second task.

## Fix

- Open **Tasks → Active Tasks** and find the capture task of the image on the
  host the message names.
- Let it finish, or cancel it.
- Then create the new capture task.

See [Where a capture goes](https://docs.fogproject.org/en/latest/management/web/network/#where-a-capture-goes).
