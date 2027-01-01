---
title: Image Stores
aliases:
    - Image Stores
description: The page that lists the image stores, the folders of the storage nodes that lead to each one, and how to rename a store
context_id: image-stores
tags:
    - 1_10-changes
    - management
    - web-management
    - web-ui
    - storage
---

# Image Stores

>[!info] Applies to FOG 1.10 and later

An image store is one set of image files. Folders of several storage nodes, such
as a share of a NAS, can lead to one store.

The **Image Stores** page is in the **Infrastructure** section of the menu,
directly after **Storage Nodes**. It lists each store in two columns:

| Column | What it shows |
|---|---|
| **Name** | The name that a person set, or the automatic name. |
| **Folders** | One line for each folder that leads to the store: the storage node, which links to the page of that node, and the path. A disabled node has a **Disabled** mark. |

## How a store comes and goes

FOG finds the image stores by itself, so there is no button to add or delete
one.

- To add a store, add a storage node or a
  [[management/web/storage-node#Storage Pools|storage pool]].
- A store leaves the list when no storage node leads to it. Its files stay.

A new store does not show at once. FOG looks when the FOGFileDeleter service
runs. Until FOG finds the first store, the page shows this text:

    FOG has not found an image store yet. FOG looks when the FOGFileDeleter service runs.

[[management/web/storage-node#Image stores and their IDs|Image stores and their IDs]] describes how FOG tells that two folders are one store.

## Names

A store that nobody named has an automatic name, `<storage node>: <path>`. FOG
makes it from the first folder in the list that you can see, so two users can
see two different automatic names for one store.

A name that a person sets is only a label, and every user who sees the store
sees it.

>[!warning]
>Do not put anything in a name that some of these users must not read, such as
>the name or the path of a storage node that they cannot see.

## Rename a store

1. Select exactly one store.
2. Click **Rename**.
3. In the **Rename Image Store** dialog, type the **Name**. Leave it empty to use
   the automatic name.
4. Click **Save**.

FOG removes the spaces around the name. The name can have at most 250
characters. It must be one line of text, with no control characters and no
emoji. When you save the automatic name as it is now, FOG keeps the store on the
automatic name.

Each change of a name writes an `imagestore.renamed` row in the
[[management/web/audit-log|Audit Log]]. When the row cannot be written, nothing
changes, and FOG shows
`The audit log could not be written. Nothing was changed.`

## Permissions

The image stores have no permission of their own. They use the permissions of
the storage nodes.

| To | You need |
|---|---|
| See the page | `storagenode.view` |
| Rename a store | `storagenode.view` and `storagenode.edit` |

You see only the folders of the storage nodes that you can see. A store with no
such folder is not in your list.

## API

The API can list, read and rename the stores. See
[[kb/integrations/api-v1#Image stores|Image stores]].
