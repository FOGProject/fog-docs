---
title: Image Is Copied Again on Every Replication Pass
aliases:
    - The main server refused a hashForget result
    - is a symlink or a special file, so it is not copied
    - Image Recopied Every Pass
description: Why the replicator copied an image again on every pass, or deleted good files on a storage node, when the files were equal
context_id: image-recopied-every-pass
tags:
    - troubleshooting
    - images
    - storage
    - replication
---

# Image Is Copied Again on Every Replication Pass

## Symptom

The sync replicator log (`/opt/fog/log/fogsyncreplicator.log`) shows one of
these on every pass, although the files on the two nodes are equal:

- A line like this for a folder of the image, or for a file in it, and a new
  transfer after it:

  ```
    # <image>: File does not exist /images/<image>/<file>(<node>)
  ```

- A file that is deleted on the target node, and then missing there:

  ```
    # <image>: File does not exist on master node, deleting <file> on <node>
  ```

- On a storage node that is the master of a group:

  ```
  The main server refused a hashForget result: refused
  ```

## Cause

The replicator lists the files on the master and on the target node, and then
compares the two lists. The lists did not follow the same rules:

- The master's list held the subfolders of an image as if they were files.
- The target's list left out a folder with a setgid or sticky permission, and
  a folder whose owner or group name has a hyphen or a dot.
- The master's list left out a file whose name ends in `.`, `,` or `!`, and
  each file in a folder with a character such as `[` in its name. The
  replicator then deleted the equal file on the target.
- The master's list held a symlink, but FTP cannot make a symlink on the
  target.

The `hashForget` line has its own cause. A storage node sends an image, a
snapin or a sync item to the master of another storage group. Then it asks the
main server to drop the old checksum of the file it replaced. The main server
allowed this only inside the node's own group. The old checksum stayed, so the
new copy looked wrong and was sent again.

## Fixed in

FOG 1.8.1.603 and later releases.

Update the main FOG server first, and then each storage node. The storage
nodes run the replicator, so each one needs the update.

## A symlink in an image folder

After the update, a symlink or a special file in an image folder is not copied.
The log names it on every pass:

```
<image>: <file> is a symlink or a special file, so it is not copied to <node>
```

The other files of the image are copied. The image does not show
`All files synced for this item`, because the content behind the symlink is not
on the target. To copy it, replace the symlink with the real file or folder on
the master.

## Workaround for older versions

- Rename a file whose name ends in `.`, `,` or `!`, and a folder with a glob
  character in its name.
- Remove the setgid or sticky permission from the subfolders of the image on
  the target node.
- Replace a symlink with the real file or folder.

There is no workaround for the `hashForget` line.
