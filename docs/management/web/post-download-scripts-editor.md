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

| Tab | Folder in the script store, on the FOG server | Entry file |
|---|---|---|
| Post-download | `/opt/fog/fos-scripts/<id>/postdownload` | `fog.postdownload` |
| Post-init | `/opt/fog/fos-scripts/<id>/postinit` | `fog.postinit` |

`<id>` is the ID of the storage group. FOS runs the entry file. The entry file runs your other scripts. To write the
scripts themselves, see [[kb/how-tos/post-download-scripts|Post Download Scripts]] and
[[kb/how-tos/post-init-scripts|Post-init Scripts]].

> [!warning]
> FOS runs these scripts as root on every host that deploys. A user who can
> edit them can run any command on those hosts. Give `postdownload.edit` only
> to administrators.

## Where the scripts live

The scripts live in the **script store** on the FOG server. FOS fetches them
from the FOG server over HTTPS on every boot. No share holds a copy, and
[[management/web/storage-sync|Storage Sync]] does not copy them. The editor
does not open a connection to a storage node.

> [!info] FOG 1.6 dev-branch and the next FOS release
> The script store applies to the next FOS release and FOG 1.6 dev-branch. An
> older FOS ignores `fosscripts=` and keeps reading the share. It runs the
> copy on the share, not the copy in the script store.

> [!warning] Do not run a file from a share
> A script that runs a file from a share reopens the hole. For example, a
> script that sources a file from `/images`, or from a mount of `$storage`,
> gives up the protection of the script store. Put every file that your script
> runs in the script set.

The two built-in items of **Storage Sync** stay. Their storage groups decide
which groups share one set of scripts:

- A group that is associated with the item, when the item has a central
  (primary) group, uses the set of the central group.
- Every other group uses its own set. This includes an associated group when
  the item has no central group.

The installer copies the scripts that FOS ran before into the store, once, at
the upgrade. It reads the master node of each group over SFTP. It never
changes or deletes the old copy on the share. It writes a report of every
imported file to `/opt/fog/fos-scripts/IMPORT-REPORT-<timestamp>.txt`. The
report marks each file that differs from its last save in the editor with
"changed outside the editor". Read it, because the import takes the copy that
FOS ran, whoever wrote it.

An older copy on the share is not removed. Remove it yourself when no
older FOS boots from that node.

You can add helper files in sub-folders. Copy them as root into
`/opt/fog/fos-scripts/<id>/`. A file can no longer be added over FTP. A set
holds at most 1000 files, 16 MiB for each file and 64 MiB in total. A boot
fails when a set is over a cap.

## Storage group

Each tab has a **Storage group** select. It lists:

- the central (primary) group, marked "(central)";
- every group that is not associated with the item;
- when the item has no central group, every group.

It does not list a group that is associated with the item when the item has a
central group. That group uses the set of the central group, so an edit there
has no effect. A save writes to the script store, in the set of the group that
you pick.

If no group can be edited, the page shows an error. Pick a central group on
**Storage Sync**.

### A group that is not imported

When the upgrade import fails for a group, the editor shows the group with no
files and the button **Import from the master node**. Click it to run the
import for that group. The button needs `postdownload.edit`. Until the import
succeeds, every boot that uses the group fails with a message. See
[[kb/troubleshooting/fos-scripts-fetch-failed|FOS Stops With "The postinit scripts from the FOG server failed"]].
The old copy on the share stays unchanged, so a failed import loses nothing.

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
- **Save:** writes the script to the script store, in the set of the chosen storage group. If someone saved the
  script after you opened it, FOG refuses the save and tells you. Open the
  script again and make your change again.
- **New script:** enter a name. Names use letters, digits, `.`, `_` and `-`.
  The new script starts with `#!/bin/bash`.
- **Delete:** removes the script from the script store, in the set of the chosen storage group. You cannot delete
  an entry file.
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
  script store, in the set of the storage group. The restore uses the same conflict check as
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
