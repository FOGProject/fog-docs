---
title: Capture Refused — An Image in Recently Deleted Has Its Files in That Folder
aliases:
    - An image in Recently Deleted still has its files in the folder
    - still has its files in the folder
    - now has its files in the folder
    - FOG could not check whether an image in Recently Deleted has its files in the folder
description: Why FOG refuses a capture or another write into a folder that an image in Recently Deleted needs for a restore, and what to do
context_id: capture-refused-deleted-image-folder
tags:
    - troubleshooting
    - images
    - capture
---

# Capture Refused — An Image in Recently Deleted Has Its Files in That Folder

An image in
[[1.6/management/web/config#Recently Deleted|Recently Deleted]] keeps its files
for a restore. FOG does not let another image write over them.

## Symptom

FOG refuses a capture with one of these messages:

```text
The image "<name>" in Recently Deleted still has its files in the folder <folder>. Delete it there for good, or change the path of this image. Nothing was moved or deleted.
```

```text
An image in Recently Deleted still has its files in the folder <folder>. Delete it there for good, or change the path of this image. If you do not see it there, ask an administrator. Nothing was moved or deleted.
```

You get the second message when FOG cannot show you the name of the deleted
image.

## Cause

The path of your image is the folder of an image in Recently Deleted, or a
folder around it. A capture would move or delete the files that a restore of
that image needs.

For example, you delete the image at `lab/win11`. A new image with the path
`lab/win11` or `lab` is then refused. A deleted image at `lab` does not refuse a
new image at `lab/win11`, because its own files do not move.

## Where FOG refuses

| Action | What happens |
|---|---|
| You create a capture task, from the web page, the REST API or a schedule | The task is refused with error 400. |
| A capture ends | Nothing moves, and the task stays open. The client repeats the capture. |
| You restore an [[image-archive\|archived generation]] as a new image | The restore is refused with error 409. |
| You pick an image on a [[remote-fog-servers\|remote FOG server]] | The pick is refused with error 409. |
| A linked image is pulled again | The pull waits, and the link shows the reason. The reason names no image. |

## What to do

- To keep the deleted image, change the path of your image.
- If you do not need the deleted image, delete it from Recently Deleted for
  good. You can then not restore it, and a capture can replace its files.

## The image came back while the capture ran

Somebody can restore the deleted image after the capture task started. FOG
still refuses the capture, with one of these messages:

```text
The image "<name>" now has its files in the folder <folder>. Change the path of this image. Nothing was moved or deleted.
```

```text
Another image now has its files in the folder <folder>. Change the path of this image. Nothing was moved or deleted.
```

Change the path of your image.

## A remote pull waits for a shared folder

A pull of a linked image also waits when another image that is not deleted has
the same folder. Two images can share a folder after a restore. Older pairs can
share one too. See
[[image-path-already-in-use|The Path Requested Is Already in Use by Another Image]].
The link shows the `Another image now has its files in the folder` message.
Change the path of one of the two images.

The pull reports this line:

```text
Image <name>: not replaced. A task uses it, it changed on this server, or its folder has the files of another image
```

## FOG could not check Recently Deleted

```text
FOG could not check whether an image in Recently Deleted has its files in the folder <folder>. The FOG error log has the cause. Nothing was moved or deleted.
```

FOG refuses when it cannot read Recently Deleted. Read the cause in the FOG
error log, fix it, and try again.

## A saved copy that FOG cannot read

A damaged copy of a deleted image normally blocks only the folder of that image.
For some copies that were damaged before an upgrade, FOG does not know the
folder. This can happen when the image was deleted without its files. Such an
entry blocks no capture, so **a capture can replace its files**. The FOG error
log names it:

```text
The copy of the image <name> (id <number>) in Recently Deleted cannot be read, so FOG does not know its folder. A capture can replace its files. To end this message, delete it there for good.
```

To keep those files, copy the folder to another place before you capture into
it. To end the message, delete the entry from Recently Deleted for good.

## A replaced copy stays after a capture

After a capture, FOG archives or deletes the copy that the capture replaced,
and older kept copies. It leaves a copy that holds a kept copy of another
image, live or in Recently Deleted. The capture still succeeds, and the audit
log says why the copy stays:

```text
Image captured; previous copy stays at <path>: <path> is a kept copy of image <name>, which is in Recently Deleted
```

The line can say `an older kept copy` or `an older waiting copy` in place of
`previous copy`. The end `, which is in Recently Deleted` shows only for a
deleted image. FOG also leaves the copy when it cannot do the check. Then the
reason is `FOG could not check <path> for a kept copy of another image:` with
the cause.

If the folder name is very long and the image history is off, such a copy
refuses the capture, because there is no room for a second copy.

## See also

- [[capture-refused-image-folder-holds-another-image|Capture or Image Path Refused — One Image Folder Is Inside Another]]
