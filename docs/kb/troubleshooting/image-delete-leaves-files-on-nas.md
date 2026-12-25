---
title: A Deleted Image Leaves Its Files on a NAS
aliases:
    - A Deleted Image Leaves Its Files on a NAS
    - Unable to move the existing image aside
description: Why the files of a deleted image stay on a NAS such as a Synology, although the log says that they were removed
context_id: image-delete-leaves-files-on-nas
tags:
    - troubleshooting
    - images
    - storage
---

# A Deleted Image Leaves Its Files on a NAS

>[!info] Fixed on `dev-branch`. The next stable release has the fix.

## Symptom

A storage node is a NAS that FOG reaches over SFTP, for example a Synology. You
delete an image and its files. The file deleter log shows this line, but the
image folder is still on the NAS:

```
File Path successfully removed from Storage Node Named: <node>
```

A capture over an image that exists can also leave a folder with the name
`<image>.movetmp`. On FOG 1.7, the next capture of that image then fails with this
message:

```
Unable to move the existing image aside
```

## Cause

FOG asks the NAS to delete the image folder. The folder is not empty, so the NAS
deletes nothing, but it answers that the delete worked. FOG did not check that
answer.

## What to do

- Update the FOG server. FOG then empties the folder first, and checks that it is
  gone.
- The update does not remove the folders of images that you deleted before.
  Delete those folders on the NAS by hand. Make sure first that no image in FOG
  uses the folder, and that no image in **Recently Deleted** does.
- A folder with the name `<image>.movetmp` needs no action. The next capture of
  that image removes it after the update.
