---
title: Storage Node Log Shows "The node database was not found"
aliases:
    - The node database was not found
    - update the main server
description: Why a storage node logs that the node database was not found, and how to fix it by updating the FOG server
context_id: node-database-not-found
tags:
    - troubleshooting
    - kb
    - storage-node
    - 1_8-changes
---

# Storage Node Log Shows "The node database was not found"

>[!info] Applies to FOG 1.8 and later

## Symptom

The FOG log of a storage node shows this line once:

```text
The node database was not found (...). Reading <db>: update the main server.
```

## Cause

From FOG 1.8, a storage node reads the `<db>_node` views, not the main
database. The views do not exist yet. The FOG server is older, or its schema
deploy did not make the views. The node falls back to the main database. The
fallback works only while the node's grant on the main database lasts.

## Fix

- Update the FOG server to the same release as the node.
- For an external database, run the grants that the installer prints. See
  [[1.6/management/web/storage-node#External database|External database]].
- Update the node again if it still reads the main database.

See
[[1.6/management/web/storage-node#Storage node database access (1.8)|Storage node database access]].
