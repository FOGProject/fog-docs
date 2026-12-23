---
title: Storage Node Master Does Not Replicate
aliases:
    - Sync path replication is globally disabled
    - Storage node replicates nothing
description: Why a storage node that is the master of its group sends no images, snapins or sync items in FOG 1.8.0, and how to start replication again
context_id: storage-node-master-does-not-replicate
tags:
    - troubleshooting
    - storage
    - replication
---

# Storage Node Master Does Not Replicate

## Symptom

A storage node is the master of its storage group. It sends no images, snapins
or sync items to the other nodes of the group, or to other groups. The sync
replicator log on the node (`/opt/fog/log/fogsyncreplicator.log`) says:

```
Sync path replication is globally disabled
```

Replication is on in **FOG Settings**. Copies that the main FOG server sends
arrive as usual.

## Cause

In FOG 1.8.0, a storage node cannot read some of the replication settings from
the main server. The service on the node then acts as if replication is off.

## Fixed in

FOG 1.8.1 `dev-branch` VERSION_HERE and later releases.

## Fix

1. Look at the images whose primary storage group you changed since you
   installed FOG 1.8.0. Make sure that the primary group has the copy that you
   want to keep. After the update, that group sends its copy to the other groups.
2. Update the main FOG server. The storage nodes start to replicate on their
   next cycle.
3. Update each storage node too. Do this when no transfer and no multicast
   session runs on the node, because the installer restarts the FOG services.

## Workaround

None. Use the main FOG server as the master of the group until you update, or
copy the files by hand.
