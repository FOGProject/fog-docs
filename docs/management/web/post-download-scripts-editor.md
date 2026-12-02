---
title: Post-download Scripts Editor
description: View, edit, check and add the post-download and post-init scripts from the web UI, and how Storage Sync copies them to storage nodes
context_id: post-download-scripts-editor
tags:
    - post-download
    - post-init
    - storage
    - storage-node
    - management
    - web-management
    - web-ui
---

# Post-download Scripts Editor

> [!note]
> This page applies to FOG 1.6 and later.

The **Post-download Scripts** menu shows the scripts that FOS runs as root on
a host. It has two tabs:

| Tab | Folder on the storage node | Entry file |
|---|---|---|
| Post-download | `/images/postdownloadscripts` | `fog.postdownload` |
| Post-init | `/images/dev/postinitscripts` | `fog.postinit` |

FOS runs the entry file. The entry file runs your other scripts. To write the
scripts themselves, see [[kb/how-tos/post-download-scripts|Post Download Scripts]] and
[[kb/how-tos/post-init-scripts|Post-init Scripts]].

> [!warning]
> FOS runs these scripts as root on every host that deploys. A user who can
> edit them can run any command on those hosts. Give `postdownload.edit` only
> to administrators.

## How the scripts reach the storage nodes

The scripts live on the storage nodes. [[management/web/storage-sync|Storage Sync]]
copies them. Read that page for the full rules. In short:

- The master node of the central (primary) group copies the folder to the
  master nodes of the other groups that are associated with the item.
- The master node of every group copies the folder to its own storage nodes.
- A group that is not associated keeps its own scripts.

The FOGSyncReplicator service does the copy. It does not depend on image
replication.

> [!important]
> **This is new in this release.** On a group that is associated with the
> item, the central group's files replace the local files:
>
> - A file with the **same name** is **replaced**. This includes the entry
>   files `fog.postdownload` and `fog.postinit`.
> - A file that exists **only on the target** is **kept**. FOG never deletes
>   it.
>
> So a custom script that stays on disk runs only if the central entry file
> calls it.

Each item is associated only with the group that has the lowest id, as the
central group. Nothing crosses groups until an administrator adds groups on
**Storage Sync**.

## Storage group

Each tab has a **Storage group** select. It lists:

- the central (primary) group, marked "(central)";
- every group that is not associated with the item.

It does not list a group that is associated with the item. The central copy
replaces the files of that group, so an edit there is lost. A save writes to
the master node of the group that you pick. That master then copies to its own
storage nodes.

If no group can be edited, the page shows an error. Pick a central group on
**Storage Sync**.

## Permissions

| Permission | Lets a user |
|---|---|
| `postdownload.view` | open the page, read each script, and run **Check** |
| `postdownload.edit` | save, create and delete scripts |

[[management/web/storage-sync|Storage Sync]] has its own permissions,
`syncpath.view` and `syncpath.edit`. Both edit permissions are equal to
administrator access. No default role has any of these permissions. Only a
user with `*` has them until you grant them on a role. See
[[management/web/roles|Roles]].

## Use the editor

- **Open a script:** click its name in the file list.
- **Check:** runs `bash -n` on the text in the editor and shows each syntax
  error. It also warns about `exit`: FOS sources these scripts, so use
  `return`.
- **Save:** writes the script to the master node of the chosen storage group. If someone saved the
  script after you opened it, FOG refuses the save and tells you. Open the
  script again and make your change again.
- **New script:** enter a name. Names use letters, digits, `.`, `_` and `-`.
  The new script starts with `#!/bin/bash`.
- **Delete:** removes the script from the master node of the chosen storage group. You cannot delete
  an entry file. A deleted script stays on the other nodes, because the copy
  never deletes a file there.

A script can be 256 KB at most.
