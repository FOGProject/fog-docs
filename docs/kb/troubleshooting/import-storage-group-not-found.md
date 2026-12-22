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

FOG 1.7.0, from fogproject#2500.

From that version, an imported image or snapin that names no storage group of
this server gets the lowest storage group as its primary group. This is the
same group that the create page selects. The row warning names the group.

## The warning names a group that does exist

FOG 1.7.1 and later could give the same *"names no storage group that exists
here"* warning for a group that this server has. The import then also left out
the lowest storage group when the row named it with other groups, and it did not
keep which group was the primary.

FOG 1.8.1 `dev-branch` builds from 2026-12-23, and later releases, import each
named group. The first one becomes the primary, and an export writes the primary
first. A new image or snapin is now only in the groups that you choose. Before,
it was also in the lowest storage group.

Older export files do not say which group was the primary. After you import one,
check the primary group on the **Storage Groups** tab of each item.

## Workaround

On an older version, do this for each imported snapin:

1. Open the snapin in **Snapin Management**.
2. Open the **Storage Groups** tab.
3. Add the storage group that its nodes belong to.

To avoid the warning, create a storage group with the same name before you
import, or edit the group names in the file.

See [[csv_import_export|CSV Import / Export]] for the associations column.
