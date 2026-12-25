---
title: A Storage Group Cannot Be Deleted Because of a Queued File Deletion
aliases:
    - Cannot delete this storage group because a queued file deletion still refers to it
description: Why FOG refused to delete a storage group after the image files in it were deleted, and the fixed-in version
context_id: storage-group-delete-queued-file-deletion
tags:
    - troubleshooting
    - storage
---

# A Storage Group Cannot Be Deleted Because of a Queued File Deletion

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#3738)
>The fix is on `dev-branch` now, and in stable with the next release.

## Symptom

You delete an image or a snapin with its files. Later you delete the storage group. FOG refuses:

```
Cannot delete this storage group because a queued file deletion still refers to it. Reassign or remove it first.
```

The message stays when the file deletion is complete, and when you cancel it.

## Cause

FOG keeps a record of each file deletion. The record names the storage group. FOG refused the delete for each record, also for one that was complete or canceled.

## What happens now

Only a file deletion that must still run stops the delete, because its files are on the nodes of that group. FOG removes the ended records together with the group.

## What to do

- Update the FOG server.
- If FOG still refuses, a file deletion is queued or runs. Wait until it is complete, or cancel it in **Tasks**, **Queued Path Deletions**. Then delete the group.
