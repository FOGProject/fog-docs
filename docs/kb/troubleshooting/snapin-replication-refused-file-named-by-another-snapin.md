---
title: Storage Sync Refused a Snapin File Another Snapin Names
aliases:
    - Storage Sync Refused a Snapin File Another Snapin Names
    - names the file on this node and gets it from another storage group
    - Not syncing snapin
description: Storage Sync no longer replaces a snapin file in a storage group where another snapin names a file of the same name; it logs the refusal instead
context_id: snapin-replication-refused-file-named-by-another-snapin
tags:
    - 1_8-changes
    - troubleshooting
    - snapins
    - storage
---

# Storage Sync Refused a Snapin File Another Snapin Names

>[!info] Applies to FOG 1.8 and later

## Symptom

The replicator log shows a line like this:

*"Not syncing snapin Office (id 12) to Node2: Snapin Office-Site2 (id 31) names the file setup.exe on this node and gets it from another storage group. The file is not replaced."*

The Storage Sync overview shows the snapin as Refused on that node.

On a version before FOG 1.8 there is no such line. Instead, a snapin in one
storage group starts to deploy the wrong installer, or fails its hash check,
after a sync.

## Cause

A snapin can belong to several storage groups. Storage Sync copies its file from
its primary group into each of them. Two snapins can name a file with the same
name. When the second snapin uses that file in one of those groups, the copy
replaced the second snapin's file.

## Fixed in

FOG 1.8 (fogproject#2926). Before Storage Sync copies a snapin file to a node,
it checks whether another snapin names a file of the same name there and gets
it from another storage group. If one does, Storage Sync does not copy the file
to that node. It logs the refusal and shows it in the Storage Sync overview.
Storage Sync tries again on each cycle.

When both snapins have the same file contents (the same hash), the file is
still copied.

## Workaround

Do one of these:

- Give one of the two snapins a file with another name.
- Remove the snapin from the storage group it does not belong in.

On a version without the fix, check that no other snapin in each storage group
names the same file before you add a snapin to that group.
