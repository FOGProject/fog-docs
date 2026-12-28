---
title: Deleting a Snapin Kept Its File Because Another Snapin Names It
aliases:
    - Deleting a Snapin Kept Its File Because Another Snapin Names It
    - Not deleting snapin file
    - still names it
description: From FOG 1.8, deleting a snapin with its file keeps the file on a node where another snapin names a file of the same name; before 1.8 that snapin lost its file
context_id: snapin-delete-kept-file-another-snapin-names
tags:
    - 1_8-changes
    - troubleshooting
    - snapins
    - storage
---

# Deleting a Snapin Kept Its File Because Another Snapin Names It

>[!info] Applies to FOG 1.8 and later

## Symptom

You deleted a snapin and chose to delete its file too. The file deleter log
shows a line like this:

*"Not deleting snapin file setup.exe on Node2: snapin Office-Site2 (id 31) still names it."*

The file stays on that node. Other nodes delete it.

On a version before FOG 1.8 there is no such line. Instead, another snapin that
used a file of the same name stops working on that node, because its file is
gone.

## Cause

A snapin file lives at one path on each storage node: the snapin path plus the
file name. Two snapins that name the same file share that path. Deleting one
snapin with its file queues the file for deletion in every storage group the
snapin belongs to. The file deleter removed it from each node without checking
whether another snapin still named it.

## Fixed in

FOG 1.8 (fogproject#2949). Before the file deleter removes a snapin file from a
node, it checks whether any other snapin names the file in that node's storage
group, or in a group with a node at the same address and snapin path. If one
does, it keeps the file there and logs which snapin names it. If the check
itself fails, it keeps the file and logs that.

## Two storage nodes on one NAS

>[!info] On `dev-branch` now, and in stable with the next release (fogproject#4176)

Two storage nodes can mount the same NAS. FOG sees two addresses, but the file is
one file. So FOG now keeps the file when another snapin names it on **any**
storage node. The log line is:

*"Not deleting snapin file /opt/fog/snapins/setup.exe on Node2: snapin Office-Site2 (id 31) names the file setup.exe. It can use this file, because two storage nodes can use the same folder. Before you delete the file by hand, check that the storage nodes of that snapin do not use the same folder."*

When the storage nodes have separate disks, the file is left over on that node.
You can delete it by hand.

## Workaround

None is needed: the file belongs to the other snapin. If you want the file gone,
change the other snapin to use another file first, then delete the file by hand.

On a version without the fix, before you delete a snapin with its file, check
that no other snapin names the same file. If one does, delete the snapin
without its file.
