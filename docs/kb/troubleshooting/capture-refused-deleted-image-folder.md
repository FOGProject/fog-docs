---
title: Capture Refused — An Image in Recently Deleted Has Its Files in That Folder
aliases:
    - An image in Recently Deleted still has its files in the folder
    - still has its files in the folder
    - now has its files in the folder
    - overlaps the folder of another image
    - still needs the file
    - FOG could not check whether a snapin in Recently Deleted needs the file
    - FOG could not check whether an image in Recently Deleted has its files in the folder
    - The folder of another image is now inside the folder
    - This storage node cannot check whether an image in Recently Deleted has its files in the folder
description: Why FOG refuses a capture or another write into a folder that an image in Recently Deleted needs for a restore, and why it refuses a snapin upload over a file that a deleted snapin needs
context_id: capture-refused-deleted-image-folder
tags:
    - troubleshooting
    - images
    - capture
    - snapins
    - 1_9-changes
---

# Capture Refused — An Image in Recently Deleted Has Its Files in That Folder

An image in
[Recently Deleted](https://docs.fogproject.org/en/latest/management/web/config/#recently-deleted) keeps its files
for a restore. FOG does not let another image write over them.

For a refused snapin upload, see
[[#A snapin upload is refused (FOG 1.9)|A snapin upload is refused]].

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
| You restore an [archived generation](https://docs.fogproject.org/en/latest/management/web/image-archive/) as a new image | The restore is refused with error 409. |
| You pick an image on a [remote FOG server](https://docs.fogproject.org/en/latest/management/web/remote-fog-servers/) | The pick is refused with error 409. |
| FOG copies the image to another storage node (FOG 1.9) | That node gets nothing and shows the reason. See [[#A storage node does not get the image (FOG 1.9)\|below]]. |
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

## You restored an image, and another image uses its folder (FOG 1.9)

FOG restores the image also when another image uses its folder by now. The
message after the restore then says so:

```text
The folder <folder> overlaps the folder of another image. A capture of one of the two images can replace the files of the other, or FOG refuses the capture. Change the path of one of the two images.
```

Change the path of one of the two images before the next capture. The message
does not name the other image, because you may not be allowed to see it.

## A remote pull waits for a shared folder

A pull of a linked image also waits when another image that is not deleted has
the same folder. This can happen after a restore. Some existing pairs share a
folder too. See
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

## A storage node does not get the image (FOG 1.9)

FOG also checks Recently Deleted before it copies an image to another storage
node. When a deleted image needs the files on that node, FOG copies nothing to
that node. The other nodes still get the image, with one exception: a node that
waits for its own copy sends the image to no other node, so other nodes can wait
too. The image page shows **Failed** for the node, with this reason. It names no
image:

```text
An image in Recently Deleted still has its files in the folder <folder>. Delete it there for good, or change the path of this image. If you do not see it there, ask an administrator. Nothing was moved or deleted.
```

Do one of the two steps in [[#What to do|What to do]]. You do not have to start
the copy again: the next replication pass copies the image. When you restore the
deleted image in place of deleting it, change the path of your image.

The replication log has the reason too, in a line like this:

```text
<name>: not copying to <node>: <reason>
```

A node whose copy is already confirmed for the current image keeps its state. So
does a node where a check found problems in the copy. When nothing stops the copy
any more, FOG removes the reason. A check of the copy is then due.

A node can also show one of these messages:

| Message | What to do |
|---|---|
| `Another image now has its files in the folder <folder>. Change the path of this image. Nothing was moved or deleted.` | Change the path of your image. |
| `The folder of another image is now inside the folder <folder>. The next pass leaves it out. Nothing was moved or deleted.` | Wait for the next pass. |
| `FOG could not check whether an image in Recently Deleted has its files in the folder <folder>. The FOG error log has the cause. Nothing was moved or deleted.` | Read the cause in the FOG error log and fix it. |

A storage node whose view of the database is too old shows this message:

```text
This storage node cannot check whether an image in Recently Deleted has its files in the folder <folder>: its view of the database is from an older version of FOG. Update the main FOG server first. If it is up to date, run its installer again. Nothing was moved or deleted.
```

Update the main FOG server before the storage nodes. Its installer gives the
nodes the new view.

**Snapins** work the same way. FOG does not replace a file on a node that a
deleted snapin needs, and the replication log has the line below. FOG still
sends a file that is missing on the node.

```text
A snapin in Recently Deleted still needs the file <file> on this node. Delete it there for good, or give this snapin a file with another name. If you do not see it there, ask an administrator. The file is not replaced.
```

## A snapin upload is refused (FOG 1.9)

>[!info] Applies to FOG 1.9 and later

FOG also refuses an upload that would replace a file that a snapin in Recently
Deleted needs. You get one of these messages:

```text
The snapin "<name>" in Recently Deleted still needs the file <file>. Delete it there for good, or use another file name. The file is not replaced.
```

```text
A snapin in Recently Deleted still needs the file <file>. Delete it there for good, or use another file name. If you do not see it there, ask an administrator. The file is not replaced.
```

```text
FOG could not check whether a snapin in Recently Deleted needs the file <file>. The FOG error log has the cause. The file is not replaced.
```

You get the second message when FOG cannot show you the name of the deleted
snapin.

**Cause:** your file has the name of a file that the deleted snapin still needs.
If FOG replaced it, a restore would give you a snapin that runs the wrong file.
FOG shows the third message when it cannot read Recently Deleted.

The refusal applies to these uploads:

- Create Snapin
- the General tab of a snapin with a new file, also when the snapin already
  uses that file name
- `POST /snapin/createwithfile`
- `POST /storagegroup/{id}/uploadsnapinfiles`
- `POST /api/v2/storage-groups/{id}/snapin-files`

The REST routes answer `409` with the code `request.conflict`. When one file of
a request is refused, no file of that request is replaced.

**What to do:** delete the entry in Recently Deleted for good, or use another
file name. For the third message, read the cause in the FOG error log, fix it,
and try again.

If the snapin was deleted together with its files, and you delete its entry for
good, the queued file delete starts to count down. A new upload with that file
name cancels the queued delete, so your new file stays. An old copy on another
storage node of the group stays too, until Storage Sync replaces it.

When FOG deletes the old file at that moment, `uploadsnapinfiles` answers `409`
and writes nothing:

```text
The storage server is deleting an old file with the name <file> now. Try again later.
```

Versions before FOG 1.9 replace the file without a warning. On those versions,
use another file name.

A damaged entry whose file FOG does not know refuses no upload, so an upload can
replace its file. The FOG error log names the entry.

## A saved copy that FOG cannot read

A damaged copy of a deleted image normally blocks only the folder of that image.
For some damaged copies, FOG does not know the folder. This can happen when
the image was deleted without its files. Such an
entry blocks no capture, so **a capture can replace its files**. The FOG error
log names it:

```text
The copy of the image <name> (id <number>) in Recently Deleted cannot be read, so FOG does not know its folder. A capture can replace its files. To end this message, delete it there for good.
```

To end the message, delete the entry from Recently Deleted for good.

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
