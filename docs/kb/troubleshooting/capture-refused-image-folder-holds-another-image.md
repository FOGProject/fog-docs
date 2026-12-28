---
title: Capture or Image Path Refused — One Image Folder Is Inside Another
aliases:
    - would remove the files of
    - The image path is inside the folder of another image
    - Nested Image Folders
    - Another capture is still replacing the files
description: The rules for image paths, and the messages when FOG refuses a capture or a path because one image uses the folder of another
context_id: capture-refused-image-folder-holds-another-image
tags:
    - troubleshooting
    - images
    - capture
---

# Capture or Image Path Refused — One Image Folder Is Inside Another

A capture replaces the whole folder of its image. So the folder of one image
must not be inside the folder of another image.

## Symptom

FOG refuses to save an image, to create a capture task, or to finish a
capture. See the messages below.

## Cause

Two images use nested folders, such as `lab` and `lab/win11`. A capture of
`lab` moved the whole folder, and `lab/win11` with it. Also, two captures of
one image that ended together moved files at the same time.

## Fixed in

The fix is on `dev-branch` now (FOGProject/fogproject#3554). It is in stable
with the next release.

## The rules for an image path

- A new or changed path must not be inside the folder of another image.
- It must not contain the folder of another image.
- `Lab` and `lab/win11` count as nested, because some disks ignore letter case.
- An inner image counts also when it is disabled or was never captured.
- A nested pair that FOG already holds can still be saved and deployed.
- A CSV import with a nested pair refuses the second row.
- You cannot restore an old version of an inner image until you change its path.

## When you save an image

| Message | Fix |
|---|---|
| `The image path <path> is inside <path>, the folder of image <name>. A capture or a delete of that image would remove the files of this one. Use a path outside that folder.` | Use a path outside that folder. |
| `The image path <path> contains <path>, the folder of image <name>. A capture or a delete of this image would remove the files of that one. Use another path.` | Use another path. |
| `The image path "<path>" names no folder, so it is the whole image store. A capture or a delete of this image would remove the files of every image. Use a folder name.` | Use a folder name. |

## When you create a capture task

```
The folder of image <A> contains the folder of image <B>, so a capture of <A> would remove the files of <B>. Change the image path of <A> to a folder of its own.
```

## The message says "another image"

You may not see the other image, so FOG hides its name and its folder. An
administrator finds the full message in the log on the FOG server:

```
/opt/fog/log/faults/faults-web.log
```

## When a capture ends

FOG checks again before it moves the files. When it refuses, it moves and
deletes nothing, and the upload stays.

| Message | Cause and fix |
|---|---|
| `The folder of image <A> contains the folder of image <B>, so this capture would remove the files of <B>. Nothing was moved or deleted. Change the image path of <A> to a folder of its own.` | Change the path of the outer image. |
| `The folder of image <A> contains <path>, a kept copy of image <B>, so this capture would remove that copy. Nothing was moved or deleted. Move the copy out of that folder, or change the image path of <A> to a folder of its own.` | Move the copy, or change the path of the outer image. |
| `Another capture is still replacing the files in <folder> on storage node <node>. This upload is kept in the capture folder, and nothing was moved or deleted.` | One capture at a time replaces the files. A second one waits up to 30 seconds. Then FOS tries again. |
| `The path of image <name> changed while its capture waited. This upload is kept in the capture folder, and nothing was moved or deleted. The next try uses the new path.` | No action. FOS tries again. |
| `Image <name> could not be read after its capture waited. It may be deleted. This upload is kept in the capture folder, and nothing was moved or deleted.` | Check that the image still exists. |

Change the path of the outer image, not of the inner one. A path change moves
no files. With a new path, the files of the inner image stay in the outer
folder.

## The file deleter keeps a folder

The file deleter does not remove a folder that holds a kept copy of another
image. Its log says why:

```
Not deleting image folder <path> on <node>: <path> in it is a kept copy of image <name> (id <number>).
```

It also keeps a folder when another image has the same image path, a path inside
it, or a path around it, on any storage node:

```
Not deleting image folder <path> on <node>: image <name> (id <number>) has the image path <path>. It can use these files, because two storage nodes can use the same folder. Before you delete the folder by hand, check that the storage nodes of that image do not use the same folder.
```

Two storage nodes can mount the same NAS. Their folders are then one folder, but
FOG sees two addresses. Before this rule, a delete of one image with its files
could remove the files of the other image. Current FOG versions refuse two
images with one path, so only images from an older version can be in this state.

What to do:

- The two storage nodes use the same NAS or disk: keep the folder. The other
  image needs it.
- They have separate disks: the folder is left over on that node. Delete it by
  hand when you need the space.

Older copies of the deleted image can stay beside that folder. The log names
them on the next line:

```
Older copies that belong to no image any more stay on <node> too: <path>, <path>
```

This rule is on `dev-branch` now (fogproject#4176). It is in stable with the
next release.
