---
title: Imported Snapin Is Not Replicated — Storage Group Not Found
aliases:
    - Import Storage Group Not Found
    - Skipped unknown storagegroups
description: An image or snapin imported from another FOG server names a storage group that does not exist here
context_id: import-storage-group-not-found
tags:
    - troubleshooting
    - import
    - export
    - snapins
    - images
    - storage
---

# Imported Snapin Is Not Replicated — Storage Group Not Found

>[!info] Applies to FOG 1.6 and later.

## Symptom

You import images or snapins from a file that another FOG server exported.
The import ends with *"Import Succeeded With Warnings"*, and a row warns:

```
Skipped unknown storagegroups: <group name>
```

After the import, the snapin is never copied to your storage nodes. The
storage node does not hash it, and Storage Sync does not list it as copied.
Deploys of the snapin still work from the master node.

From the version below, the same row also warns:

```
This row names no storage group that exists here; assigned <group name>
```

## Cause

A storage group belongs to one FOG server. The export names each storage group
by its name. When this server has no group with that name, the import skips
the association, and the item has no storage group.

Deploy still works, because FOG falls back to the lowest storage group. But
replication, the verification pass and Storage Sync read the storage group
association. They skip an item that has none.

An imported image already received the lowest storage group, with no warning.
An imported snapin did not.

## Fixed in

FOG 1.6 `dev-branch`, from fogproject#2500. In stable with the next release.

From that version, an imported image or snapin that names no storage group of
this server gets the lowest storage group as its primary group. This is the
same group that the create page selects. The row warning names the group.

## Workaround

On an older version, do this for each imported snapin:

1. Open the snapin in **Snapin Management**.
2. Open the **Storage Groups** tab.
3. Add the storage group that its nodes belong to.

To avoid the warning, create a storage group with the same name before you
import, or edit the group names in the file.

See [[csv_import_export|CSV Import / Export]] for the associations column.
