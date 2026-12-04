---
title: Snapin Is Deleted and Copied Again on Every Replication Pass
aliases:
    - File does not exist on master node, deleting
    - Snapin Recopied Every Pass
description: Why a storage node with a different snapin folder gets every snapin deleted and copied again on each replication pass
context_id: snapin-recopied-every-pass
tags:
    - troubleshooting
    - snapins
    - storage
    - replication
---

# Snapin Is Deleted and Copied Again on Every Replication Pass

## Symptom

The snapin transfer log shows the same snapin on every pass, with these two
lines:

```
  # <snapin>: File does not exist /opt/fog/snapins/<file>(<node>)
  # <snapin>: File does not exist on master node, deleting <file> on <node>
```

The replicator then copies the snapin to that node again. The snapin is
already on the node, and the copy is the same file.

## Cause

The storage node uses a different snapin folder from the master. For example,
the master uses `/opt/fog/snapins`, and the node uses `/srv/snapins`.

The replicator removed the node's folder from the master's file names, not
the master's own folder. So the names on the two sides never matched. Each
pass saw the master's file as missing on the node, and the node's file as
missing on the master.

Nodes that use the same snapin folder as the master are not affected. The
default folder, `/opt/fog/snapins`, is the same on every node.

## Fixed in

The fix is on `dev-branch` now. It reaches stable with the next release.
Every release from 1.5.6 has the bug, including 1.6.0.

## Workaround for older versions

Set the same snapin folder on the master and on every node in its storage
group. Open **Storage Nodes**, open each node, and set **Storage Node Snapin Path** to the
same folder. Move the files on the node's disk to that folder first.
