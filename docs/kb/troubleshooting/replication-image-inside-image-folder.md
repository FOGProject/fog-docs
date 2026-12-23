---
title: Replication of an Image Changes the Files of an Image Inside Its Folder
aliases:
    - Nested Image Folders and Replication
    - these folders inside its folder belong to other images
    - its image path names no folder of its own in the image store
    - the folder of another image is behind it
description: Why replication of one image could delete the files of an image inside its folder, what FOG does now, and the messages
context_id: replication-image-inside-image-folder
tags:
    - troubleshooting
    - images
    - replication
    - storage
---

# Replication of an Image Changes the Files of an Image Inside Its Folder

## Symptom

The folder of one image is inside the folder of another image, such as `lab`
and `lab/win11`. After replication of `lab`, you see one of these:

- Files of `lab/win11` are gone from a storage node.
- `lab/win11` is on a node that is not in its storage groups.
- Image Verify marks `lab` as failed after a change in `lab/win11`.

## Cause

FOG took the files of `lab/win11` for files of `lab`. It copied them with
`lab`. It deleted the files on the target that the source did not have.

## Fixed in

The fix is on `dev-branch` now (FOGProject/fogproject#3562). It is in stable
with the next release.

- Each image replicates only through its own storage groups.
- Copies that an earlier release put on other nodes stay there.
- Replication and Image Verify leave out the folder of each inner image. They
  also leave out each replaced copy that FOG keeps.

## Messages after the update

The replication log is `/opt/fog/log/fogsyncreplicator.log`.

| Message | Meaning |
|---|---|
| `<image>: these folders inside its folder belong to other images, so they are left out: <folders>` | This is normal for nested folders. |
| `<image>: nothing is deleted or copied in this pass: could not check whether the folder of another image is inside its folder: <reason>` | FOG could not read the list of images. It tries again in the next pass. |
| `Image <image>: waiting, could not check whether the folder of another image is inside its folder: <reason>` | The same, for an HTTPS pull. |
| `<image>: not replicated: its image path names no folder of its own in the image store. Nothing is deleted or copied. Change the image path to a folder name.` | The path is the image store itself, or it has `..` in it. Change the path. |
| `The manifest names no file of this image, only files of other images or of kept copies inside its folder` | An HTTPS pull has no file of this image to copy. |

## An HTTPS pull stops at a symlink

An HTTPS pull can stop with this message:

```
<link> is a symlink, and the folder of another image is behind it. Nothing was changed. Replace the symlink with a folder, or give that image a path outside this one
```

On the node that pulls, replace the symlink with a folder. As an alternative,
give the inner image a path outside the outer folder.

## What to do

Give each image its own folder. FOG refuses a new nested path. See
[[capture-refused-image-folder-holds-another-image|Capture or Image Path Refused — One Image Folder Is Inside Another]].

Before you move an inner image, check that its files are complete on its
master node. If files are gone, copy them back or capture the image again.
