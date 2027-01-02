---
title: Image Stores
aliases:
    - Image Stores
description: The page that lists the image stores, the folders of the storage nodes that lead to each one, and how to change the name and the minimum free space of a store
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
directly after **Storage Nodes**. It lists each store in three columns:

| Column | What it shows |
|---|---|
| **Name** | The name that a person set, or the automatic name. |
| **Folders** | One line for each folder that leads to the store: the storage node, which links to the page of that node, and the path. A disabled node has a **Disabled** mark. |
| **Minimum free space** | The minimum for the disk of the store, or **None**. |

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

### When you add a storage pool on a known store

When you add a [[installation/server/native-storage-pools#Add a pool|storage pool]]
on the folder of a store that another storage node uses already, FOG attaches
the folder at once. FOG first makes a small file in one folder and looks for it
in the other one. The answer of **Add** tells you the result:

| The message starts with | What it means |
|---|---|
| `The folder is attached to the image store` | Both folders are one store. The pool has the minimum free space of the store. |
| `The folder has the ID of the image store` | The folder has the ID of the store, but it is a different folder, for example a disk that was copied. FOG does not attach it. The message tells you how to make it a store of its own. |
| `FOG could not compare the folder with the image store` or `FOG could not check now` | A storage node did not answer. The pool is added. FOG tries again when the FOGFileDeleter service runs. |

The message names the store only when you can see it. When you change the path of
a storage node, FOG looks when the FOGFileDeleter service runs.

## Copies between the nodes of one store

Storage nodes that are attached to one store do not copy images to each other.
The files are there already. FOG proves with a small file, for each image, that
both folders are the same before it skips a copy.

A storage node that pulls over HTTPS asks its master node for this proof. When
the master node does not answer, the node changes nothing and asks again in the
next pass.

## Checks, sizes and deletes

The files of a store are read once, not once for each storage node.

| Work | Who does it | When that node is off |
| --- | --- | --- |
| Image Verify | The master node reads the files. Each other node of the store takes its result, after the proof with a small file. | The other node reads the files itself, at the latest after about a day. |
| Chunk index | The master node. | Another node of the store. |
| Image size | The master node is measured. | FOG measures through another node of the store. |
| Delete | The first node that answers deletes the files. The others find nothing to do. | Its part of the delete waits until it answers. |

- A node waits for a check that the master node still has to do: up to 6 hours
  after a capture or a repair, and up to 24 hours for the schedule. Then it reads
  the files itself. Until it has a result, the image is not **Verified** on this
  node. With Require Verified on, the node does not deploy the image in that time.
- When you start a check by hand, the node always reads the files.
- After a capture, only the master node can record the list of the new files. So if
  the master node goes off before it checked the new version, the other nodes cannot
  show it as **Verified**, also not when you click **Verify**. They show
  `There is no manifest yet.` Start the FOGImageVerify service of the master node again.
- A node takes the result for a new version at its next full pass, by default once an
  hour.
- The master node must serve images over HTTPS, which is on by default. When it
  is off, each node reads the files itself. The node does not need **Pull images
  over HTTPS**.
- When the master node does not use the store, its nodes each read the files.

## Names

A store that nobody named has an automatic name, `<storage node>: <path>`. FOG
makes it from the first folder in the list that you can see, so two users can
see two different automatic names for one store.

A name that a person sets is only a label, and every user who sees the store
sees it, also a user who cannot see all of its storage nodes.

## Minimum free space

A store has one minimum of free space, because its folders are on one disk. With
less free space than this, FOG refuses new captures and copies. See
[[installation/server/native-storage-pools#Minimum free space|Minimum free space]].

- FOG keeps the value on the storage pools of the store. A change on this page,
  or of one of these pools, goes to all of them.
- When a folder is attached to a store, all pools of the store get the largest of
  the values. After an update from FOG 1.9, FOG does the same when the
  FOGFileDeleter service runs.
- A store with no storage pool has no minimum. To give it one, first add its
  folder as a storage pool.

## Change a store

1. Select exactly one store.
2. Click **Edit**.
3. In the **Edit Image Store** dialog, type the **Name**. Leave it empty to use
   the automatic name.
4. Type the **Minimum free space** and select **GB** or **TB**. Leave it empty for
   no minimum.
5. Click **Save**.

FOG removes the spaces around the name. The name can have at most 250
characters. It must be one line of text, with no control characters and no
emoji. When you save the automatic name as it is now, FOG keeps the store on the
automatic name.

Each change of a name writes an `imagestore.renamed` row in the
[[management/web/audit-log|Audit Log]], and each change of the minimum an
`imagestore.minimum` row. When the row cannot be written, nothing
changes, and FOG shows
`The audit log could not be written. Nothing was changed.`

## Permissions

The image stores have no permission of their own. They use the permissions of
the storage nodes.

| To | You need |
|---|---|
| See the page | `storagenode.view` |
| Change the name of a store | `storagenode.view` and `storagenode.edit` |
| Change the minimum free space of a store | `storagenode.view` and `storagenode.edit`, and you can see every storage node of the store |

You see only the folders of the storage nodes that you can see. A store with no
such folder is not in your list.

When you cannot see every storage node of a store, FOG refuses a new minimum with
this text. The same rule holds for the minimum of a storage pool of that store. A
user with full access is not limited.

    This image store is also used by storage nodes that you cannot see. Ask an administrator to change its minimum of free space.

## API

The API can list, read and change the stores. See
[[kb/integrations/api-v1#Image stores|Image stores]].
