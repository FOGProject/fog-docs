---
title: A New Storage Node Never Receives an Image
aliases:
    - Replication to or From a New Storage Node Is Very Slow
    - New Storage Node Replicates Slowly
    - Replication Bandwidth Is 1
description: Why an image never arrives on a storage node that has a replication limit of 1 Kbps, and how to remove the limit
context_id: new-storage-node-replicates-slowly
tags:
    - troubleshooting
    - storage
    - replication
    - installation
---

# A New Storage Node Never Receives an Image

## Symptom

You installed a new storage node, and the installer registered it. An image
never arrives on the node. Replication to or from the node is very slow. On the
node's edit page, **Replication Bandwidth** is `1`.

## Cause

The installer registered a new node with a replication limit of 1 Kbps. The
value was meant to be "no limit", which is `0`. A node that was registered that
way kept the value.

## Fixed in

- **New nodes:** FOG 1.8.1.603 and later releases. A node that the installer
  registers after that has no limit.
- **Nodes that exist:** the first release with the change
  FOGProject/fogproject#3978. The update to it changes a replication limit of `1`
  to `0` on every storage node, also a `1` that you set yourself. Every other
  value stays.

## Fix by hand on an older version

1. Open **Storage Nodes**, and open the node.
2. Set **Replication Bandwidth** to `0` for no limit, or to the limit that you
   want.
3. Click **Update**. The next replication pass uses the new value.

Do these steps for each node that has a limit of `1`.
