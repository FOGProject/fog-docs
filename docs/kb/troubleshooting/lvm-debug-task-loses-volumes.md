---
title: A Debug Capture Stores Only One LVM Volume
aliases:
    - A debug capture stores only one LVM volume
    - LVM volumes are missing after a debug task
description: Why a debug capture or a debug deploy of a Linux with LVM skipped volumes, how to find a bad image, and how to fix it
context_id: lvm-debug-task-loses-volumes
tags:
    - troubleshooting
    - linux
    - lvm
    - capture
    - deploy
    - fos
---

# A Debug Capture Stores Only One LVM Volume

>[!info] Fixed in FOS 20261227-182651

## Symptom

You started a capture or a deploy of a Linux with LVM **as a debug task**. The task
ends with no error, but volumes are missing:

- After a debug **capture**, the image holds only some of the LVM volumes, for
  example `root` and not `home`.
- After a debug **deploy**, some volumes on the computer are empty or do not exist.

Normal tasks, without debug, do not have this fault. A Linux with one LVM volume
does not have it.

## Check an image

The image is bad only if a debug task captured it. On the FOG server, list its
files:

```bash
ls /images/<image folder>/
```

Each LVM volume must have its own file, for example `d1p3.root.img` and
`d1p3.home.img`. Swap has no file. `lvs` on the source computer lists the volumes
that it has.

If a file is missing, the image does not hold that volume. **Keep the source
computer as it is until you have a new image.**

## Cause

A debug task stops and waits for Enter. FOS read the list of LVM volumes from the
same input as your Enter key. So each stop took the next volume from the list, and FOS
skipped it.

## Fix

1. Update to FOS 20261227-182651 or later. See
   [FOG Version Information](https://docs.fogproject.org/en/latest/management/web/config/#fog-version-information).
2. Capture the image again if a volume file is missing.
3. Deploy again to each computer that got its image in a debug task, or from an
   incomplete image.

If you cannot update now, use a normal task and not a debug task.
