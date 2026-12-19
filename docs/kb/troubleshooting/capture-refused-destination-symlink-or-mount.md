---
title: Capture Refused — Destination Is a Symbolic Link or Overlaps a Mount
aliases:
    - The capture destination is a symbolic link
    - The capture destination overlaps a mount point
    - Unable to verify the capture destination
description: Why FOG refuses to finish a capture when the image folder on the storage node is a symbolic link or a mount point
context_id: capture-refused-destination-symlink-or-mount
tags:
    - troubleshooting
    - images
    - capture
---

# Capture Refused — Destination Is a Symbolic Link or Overlaps a Mount

## Symptom

A capture uploads, and then the task fails at the end. The message is one of:

```
The capture destination is a symbolic link: <path>
The capture destination overlaps a mount point: <path>
Unable to verify the capture destination: <path>
```

## Cause

At the end of a capture, FOG moves the new image into the image folder on the
storage node, for example `/images/<image>`. When that folder is a symbolic
link, earlier versions replaced the link with a plain folder and deleted the
link. The old image stayed in the link's target, cut off, and nothing logged
it. A folder that is a mount point, or that holds a mount below it, cannot be
moved safely either.

FOG now checks the folder before it moves anything, and refuses the move. The
old image, the new capture and any recovery copy stay where they are, so you
can try again.

`Unable to verify the capture destination` means FOG could not read the folder
or its parent on the storage node, for example because of permissions.

This is fixed on `dev-branch` now, and in stable with the next release.

## Fix

- Make `<path>` a regular folder on the storage node's image storage, or
  remove it if the image is new.
- To keep an image on another disk, mount that disk at the storage node's
  image path (`/images`) itself, not at one image's folder.
- Then run the capture again.

A storage node that cannot show its Linux mount table to SFTP, such as a
FreeBSD-based NAS, skips the mount check. The symbolic link check still
applies there.
