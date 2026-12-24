---
title: Replication to or From a New Storage Node Is Very Slow
aliases:
    - New Storage Node Replicates Slowly
    - Replication Bandwidth Is 1
description: Why a storage node that the installer registered copies images at about 1 Kbps, and how to remove the limit
context_id: new-storage-node-replicates-slowly
tags:
    - troubleshooting
    - storage
    - replication
    - installation
---

# Replication to or From a New Storage Node Is Very Slow

## Symptom

You installed a new storage node, and the installer registered it. Replication
with the node runs, but an image takes far too long. On the node's edit page,
**Replication Bandwidth** is `1`.

## Cause

The installer registered a new node with a replication limit of 1 Kbps. The
value was meant to be "no limit", which is `0`.

## Fix

1. Open **Storage Nodes**, and open the node.
2. Set **Replication Bandwidth** to `0` for no limit, or to the limit that you
   want.
3. Click **Update**. The next replication pass uses the new value.

> [!important]
> An update of FOG does not change the value of a node that exists, because `1`
> can also be a limit that you chose. Do these steps for each node that was
> registered before the fix.

## Fixed in

FOG 1.8.1.603 and later releases. A node that the installer registers after that
has no limit.
