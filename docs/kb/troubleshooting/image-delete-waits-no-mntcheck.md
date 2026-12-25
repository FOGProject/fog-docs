---
title: A Deleted Image Waits in the Queue — No .mntcheck on the Node
aliases:
    - A Deleted Image Waits in the Queue
    - No .mntcheck (is the image disk mounted?)
description: A deleted image stays in the file delete queue when a storage node does not show the image and its image folder has no .mntcheck file
context_id: image-delete-waits-no-mntcheck
tags:
    - troubleshooting
    - images
    - storage
---

# A Deleted Image Waits in the Queue — No .mntcheck on the Node

## Symptom

You delete an image and its files. The entry stays in the file delete queue. The
file deleter log shows these lines:

```
No /images/.mntcheck on <node> (is the image disk mounted?), so FOG cannot tell whether /images/<image> is gone. Will retry on the next cycle.
 * Kept in the queue: at least one storage node still holds the file.
```

`/images` is the image folder of the node in this example. In this case, the
second line does not prove that the node holds the files.

## Cause

FOG does not find the image on the node, and the image folder of the node has no
`.mntcheck` file. The image disk is possibly not mounted. The mount point of a
disk that is not mounted is an empty folder, so every image looks deleted there.
FOG keeps the entry in the queue until it can tell.

This check applies only to images, not to snapins. FOG deletes image files that
it finds, with or without `.mntcheck`.

## What to do

- If the image disk is not mounted, mount it. The next pass deletes the files.
- If the disk is mounted and `.mntcheck` was never made, run this command on the
  node. Replace `<image folder>` with the image folder of the node:

  ```bash
  touch <image folder>/.mntcheck
  ```

  A node without `.mntcheck` keeps the entry in the queue even when FOG already
  deleted the files there. This occurs when another node failed.
- As an alternative, cancel the entry in the file delete queue.

>[!warning]
>Do not create `.mntcheck` while the image disk is not mounted. FOG then reads
>the empty folder as the image disk.
