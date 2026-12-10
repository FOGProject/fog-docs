---
title: Replication Refused — Not Syncing Snapin or Image
aliases:
    - Not syncing snapin
    - Replication Refused
description: What to do when the replicator log says "Not syncing snapin" or that a value in the lftp command has a control character
context_id: replication-refused
tags:
    - 1_7-changes
    - troubleshooting
    - snapins
    - images
    - storage
    - replication
---

# Replication Refused — Not Syncing Snapin or Image

> [!note]
> Applies to FOG 1.7.0 and later.

## Symptom

A snapin does not reach the other storage nodes. The sync replicator log
(`/opt/fog/log/fogsyncreplicator.log`) has one of these lines. On a server
where FOGSnapinReplicator still runs, the log is
`/opt/fog/log/fogsnapinrep.log`.

```
Not syncing snapin <name> (id <id>): <reason>
Not syncing snapin <name> (id <id>) to <node>: <reason>
```

Or an image, snapin, or sync item does not reach a node, and the replicator
log has a line that ends:

```
A value in the lftp command has a control character, so it is not sent.
```

## What it means

The replicator copies files to each storage node with lftp, and lftp runs as
root on the master node. So the replicator checks each snapin before it copies
it. A snapin that could make root read or write a file outside the snapin
folder is never copied.

On the master node, the replicator refuses the snapin when:

- the file name is empty, `.` or `..`, or has a `/`, a backslash, or a control
  character, such as a line break
- the snapin file is a symlink, or a folder in its path is a symlink
- the snapin file is a folder, not a regular file
- the master's snapin path is `/`, has a `..` folder, or is in a system folder,
  such as `/etc` or `/tftpboot`
- the master's snapin path is in `/opt/fog`, but not in `/opt/fog/snapins`

On each storage node, the replicator skips only that node when:

- the node's snapin path breaks one of the path rules above
- the snapin file on the node is a symlink, or a folder in the node's snapin
  path is a symlink
- the replicator cannot list the node's snapin folder

The other nodes still get the copy.

The control character line means the name or the path of the item has a
character such as a line break in it. lftp reads a line break as the end of
a command, so FOG does not send the value at all.

## Fix

- Rename the snapin, or the image, so its name has no line break or other
  control character. The web UI refuses a new name with one.
- Upload the snapin file again from the web UI. The upload gives the file a
  safe name.
- On the master, replace a symlink in the snapin folder with the real file.
- Set each storage node's snapin path to `/opt/fog/snapins`, or to a folder
  that is not a system folder.

## Older versions

Older versions copy the snapin without these checks. Keep the snapin folder
free of symlinks, and give snapins plain names.
