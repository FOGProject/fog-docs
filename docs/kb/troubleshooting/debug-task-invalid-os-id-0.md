---
title: 'Debug Task Shows "Invalid OS ID (0)" and Is Marked Failed'
aliases:
    - 'Debug Task Shows "Invalid OS ID (0)" and Is Marked Failed'
description: 'A standalone Debug task prints "Invalid OS ID (0) (determineOS)" before the FOS shell opens, and FOG records the task as Failed'
context_id: debug-task-invalid-os-id-0
tags:
    - troubleshooting
    - fos
    - debug
---

# Debug Task Shows "Invalid OS ID (0)" and Is Marked Failed

>[!info] Applies to FOG 1.8 and earlier. Fixed on `dev-branch`; in stable with the next release.

## Symptom

You start a standalone **Debug** task for a host. The host boots into FOS. After the first Enter at the debug prompt, the console shows:

```
 * Invalid OS ID (0) (determineOS)
```

The debug shell still opens after the next Enter. FOG records the Debug task as **Failed**.

## Cause

A Debug task needs no image. When the host has no image, or its image has no operating system set, the server sent `osid=0` to FOS. FOS tries to resolve any OS ID it is given. The debug script prints a variable dump, and that dump tried to resolve ID 0 and reported an error.

Nothing was wrong with the host or its disk. The shell works normally.

## Fixed in

FOG on `dev-branch` from FOGProject/fogproject#3374, and in stable with the next release. The server now sends an empty OS ID when there is none, and FOS skips the lookup.

## Workaround

- Ignore the message and the Failed status. The debug shell is fully usable.
- Or assign the host an image that has its operating system set before you start the Debug task.
