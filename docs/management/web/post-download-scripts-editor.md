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

The FOGSyncReplicator service does the copy. The same service also copies
snapins and images.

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
| `postdownload.view` | open the page, read each script, run **Check**, and open **History** |
| `postdownload.edit` | save, create and delete scripts, restore a version, and delete history |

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
- **History:** opens the History card for the open script. See
  [[#Script history|Script history]].

A script can be 256 KB at most.

## Script history

FOG keeps the earlier versions of each script. Use the history to see what
changed, who changed it, and to go back to an earlier version.

> [!warning]
> The history keeps a full copy of every version in the FOG database. Each
> database backup holds those copies too. A password that you remove from a
> script stays in the history until you delete those versions or the
> retention setting ages them out. Keep credentials out of these scripts.
> A version that is already in a backup stays in that backup.

What FOG records:

- Every save, create, delete and restore records a version. The version holds
  the user, the time and the full text of the script.
- The first save of a script that has no history also records the file as it
  was before that save. The card labels it "Before the first recorded save".
- The history is per script and per storage group. The same script name in
  another group has its own history.
- FOG keeps the newest 50 versions of each script in each group. It removes
  the older versions.

To use the history:

- Click **History** next to **Save**. The History card opens under the editor.
- Select a version in the list. The card shows a line comparison of that
  version with the text in the editor.
- Click **Restore this version** to write the selected version back to the
  master node of the storage group. The restore uses the same conflict check as
  **Save**. If someone saved the script after you opened it, FOG refuses the
  restore. FOG records the restore as a new version and in the audit log.
  Unsaved changes in the editor are lost.
- Click **Close** to close the card.

A user with `postdownload.view` can open the History card and read the
versions. A user needs `postdownload.edit` to restore or delete a version.

### Delete history

To remove a secret from the history, delete the versions that hold it. Both
buttons ask you to confirm. You cannot undo a delete. They need
`postdownload.edit`.

Do the steps in this order:

- Remove the secret from the script, and select **Save**.
- Then delete the versions that hold the secret.

If you delete all history first, the next save records the file as it was
before that save. That copy still holds the secret.

- **Delete this version** deletes the selected version.
- **Delete all history** deletes every version of the open script in the
  chosen storage group.

FOG writes an audit record before it deletes. If FOG cannot write the audit
record, it does not delete the history. The audit record names the versions
and a short hash of each. It never holds the script text.

### Keep history for a limited time

The setting `FOG_STORAGESCRIPT_HISTORY_RETENTION_DAYS` is in **Logging
Settings**. It sets how many days FOG keeps a version. The normal retention
sweep removes the older versions. The default is `0`, which keeps versions
forever. The 50-version limit applies in addition to this setting.
