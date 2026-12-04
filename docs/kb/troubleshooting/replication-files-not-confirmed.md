---
title: Replication Log Says Files Are Not Yet Confirmed
aliases:
    - not yet confirmed by a full hash
    - Replication Files Not Confirmed
description: What to do when the replicator log says files are not yet confirmed by a full hash on a storage node
context_id: replication-files-not-confirmed
tags:
    - troubleshooting
    - images
    - storage
    - replication
---

# Replication Log Says Files Are Not Yet Confirmed

> [!note]
> Applies to FOG 1.6 and later.

## Symptom

An image does not show `All files synced for this item`. The sync replicator
log (`/opt/fog/log/fogsyncreplicator.log`) has a line like this for the item:

```
 | <item>: 3 files not yet confirmed by a full hash on <node>
```

For one file, the line says `1 file not yet confirmed by a full hash on <node>`.
The replicator copies nothing for these files, and the line stays on every
pass.

## What it means

The replicator compares each file of an image, a snapin, or a sync item with a
full SHA-256 checksum. It takes the checksum of the target file from the hash
cache of the target node. The **FOGImageVerify** service on the target node
fills that cache.

The first version of this check hashed image files only. On that version, a
snapin or a sync file over 10 MiB stays on this line on every pass. Update the
master and the nodes to the current `dev-branch` to clear it.

If the target node has no current checksum for a file, the replicator cannot
tell if the file is equal. It does not copy the file again. It does not call
the file equal. It logs the line above.

The target node has no current checksum when:

- FOGImageVerify has not run on the node yet. A new node waits for its first
  pass. The default pass is every hour, and the first pass reads every image in
  full.
- The node runs an older FOG version, which has no FOGImageVerify.
- The service is disabled, or `IMAGEVERIFYGLOBALENABLED` is off.
- The FTP `MDTM` time of the file does not match the time that the node
  recorded. The vsftpd setting `use_localtime` is `YES`, so `MDTM` is in local
  time, not in UTC. No file on that node is ever confirmed.

## Fix

- Update the target node to the same FOG version as the master.
- On the target node, check the service. Run
  `systemctl status FOGImageVerify`, and read `/opt/fog/log/fogimageverify.log`.
  Start the service if it is stopped.
- In **FOG Configuration → FOG Settings**, set `IMAGEVERIFYGLOBALENABLED` to
  enabled.
- In the vsftpd configuration of the target node, set `use_localtime=NO`. This
  is the FOG default. Restart vsftpd.
- Wait for the next pass, or click **Verify Image** on the image. See
  [[1.6/management/web/images#Integrity verification|Integrity verification]].

The line clears on the next replication pass after the node has hashed the
files.

## Fixed in

The full-hash compare is on `dev-branch` now. It reaches stable with the next
release. Older versions compared only the first and last 10 MiB of a file, and
they counted a file as equal when no checksum came back.
