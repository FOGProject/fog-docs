---
title: A Deleted Image Waits — The Image Store Does Not Show Its ID
aliases:
    - A Deleted Image Waits — The Image Store Does Not Show Its ID
    - does not show the ID that it had
description: Why a deleted image stays in the file delete queue when an image store lost its ID, has a new disk, or does not answer
context_id: image-delete-waits-store-id
tags:
    - troubleshooting
    - images
    - storage
    - 1_9-changes
---

# A Deleted Image Waits — The Image Store Does Not Show Its ID

>[!info] Applies to FOG 1.9 and later

## Symptom

You delete an image and its files. The entry stays in the file delete queue. The log of
FOGFileDeleter has a line like this one:

```
The image store /images on the storage node node2 does not show the ID that it had, so its disk is possibly not mounted.
```

Or the log says that a storage node or a folder does not answer in time.

## Cause

Two storage nodes can use one folder of a NAS. FOG gives each image store an ID, and before a
delete it checks whether another storage node needs the files. When a share is not mounted, or a
node hangs, FOG cannot tell. It keeps the files and tries again. A storage node that is off does
not hold a delete.

## What to do

Open the storage node, then the **Storage Pools** tab. The **Image stores** card shows the state
of each folder. See
[[1.6/management/web/storage-node#Image stores and their IDs|Image stores and their IDs]].

- **The share or the disk is not mounted:** mount it. The next pass deletes the files.
- **The node or the share hangs:** repair it. FOG asks again after 10 minutes.
- **You replaced the disk:** mount the new disk. Then select the folder on the card and click
  **Use as a new image store** below the list. It needs full access (`*`).
- **The log names another storage node:** switch that node on. When it is gone, delete it in FOG.
- **An old image folder that you use no more has a `.mntcheck` file:** delete that file.
