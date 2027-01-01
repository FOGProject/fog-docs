---
title: Storage Sync
description: Copy folders you add, snapins, and images between storage groups and storage nodes, choose which groups take part, and decide which groups share one set of the FOS scripts
context_id: storage-sync
tags:
    - 1_7-changes
    - 1_9-changes
    - 1_10-changes
    - storage
    - storage-node
    - post-download
    - post-init
    - images
    - management
    - web-management
    - web-ui
---

# Storage Sync

> [!note]
> This page applies to FOG 1.7 and later.

**Storage Sync** copies a folder from one storage group to other storage
groups, and to the storage nodes in each group. It does not copy the FOS
scripts. The FOG server holds those in its script store. The **Storage Sync** menu is
in the sidebar, after **Storage Nodes**.

## The sync items

FOG ships two built-in items:

| Item | Where FOG serves it from |
|---|---|
| Post-download scripts | the script store on the FOG server, `/opt/fog/fos-scripts/<id>/postdownload` |
| Post-init scripts | the script store on the FOG server, `/opt/fog/fos-scripts/<id>/postinit` |

> [!info] The built-in items are not copied
> The FOG server serves these two items from its script store, and FOS fetches
> them over HTTPS. Storage Sync does not copy them to a storage node. The two
> items stay on the page, because their storage groups decide which groups
> share one set of scripts. A group that is associated with the item, when the
> item has a central (primary) group, uses the set of the central group. Every
> other group uses its own set. This applies to FOS 1.7.0 and FOG
> 1.7.0. An older FOS ignores `fosscripts=` and keeps reading the
> share. See
> [[management/web/post-download-scripts-editor|Post-download Scripts Editor]].

> [!warning] Do not run a file from a share
> A script that runs a file from a share reopens the hole. A custom item that
> copies a folder, for example `/images/drivers`, is data for the deployed
> computer. Do not source or run a file from it in a post-init or
> post-download script. Put the file in the script set instead.

The list shows a **Type** column: **Built-in** for these two, **Custom** for
an item that an administrator adds. You cannot rename, re-path, or delete a
built-in item.

### Add a custom item

A custom item copies any other folder under the storage folder, for example a
driver store at `/images/drivers`.

1. Open the **Storage Sync** list and click **Add**. You can also click
   **Create** on the [[#Overview|Overview]]. Before FOG 1.9, you can also open
   **Storage Sync → Create New Storage Sync Item**.
2. Enter a **Name**.
3. Enter a **Path**, relative to each storage node's FTP path. For example,
   enter `drivers` for `/images/drivers`.
4. Set **Enabled** and **Replicate**, and click **Create**.
5. On the edit page of the new item, open the **Storage Groups** tab. Add the
   groups that take part, as described in [[#Choose the groups]].

In FOG 1.9 and later, a create from the list opens the edit page of the new
item. Before FOG 1.9, a create from the list closes the dialog and updates the
list, so you open the edit page from the list. Before FOG 1.9, a create from
the menu opens the edit page.

When you create on the Overview, the Overview opens the new item. If the item
was not in the left list, the search box and the filters are cleared.

A new item has no storage group. In each group, the master node still copies
the folder to the other nodes of that group.

In FOG 1.9 and later, you can share a copied folder with Windows and Linux
computers. See [[management/server/fog-share|Share a Folder with SMB or NFS]].

FOG refuses a path when:

- a folder name is `.` or `..`, starts with `.` or `-`, or has a character
  other than a letter, a digit, `_`, `.` or `-`
- the path starts with `fos-scripts`, or lies inside the FOG program folder
  (`/opt/fog`) on any storage node. That folder holds the script store.
- the path starts with `dev`, the capture upload folder
- the path is, or is above or below, a built-in item, another sync item, an
  image path, or a storage node's snapin or SSL folder

A custom item never deletes a file that is only on a target node.

To delete a custom item, open it and click **Delete**. FOG removes the item
only. The files already copied to the nodes stay.

Each item has these settings:

| Setting | Meaning |
|---|---|
| Enabled | The item takes part in sync. |
| Replicate | The schedule copies the folder. A custom item that is enabled with Replicate off is manual only: see [Sync now](#sync-now). |
| Storage Groups | The groups that take part. One group is the **primary** group, also called the **central** group. |

### Turn Enabled and Replicate on or off from Storage Sync

You can change **Enabled** and **Replicate** of sync items, snapins and images
on the **Storage Sync** list, without an edit page.

1. Open **Storage Sync**. Select the rows in the sync items table, the
   **Snapins** card or the **Images** card.
2. Click **Enable**, **Disable**, **Replicate on** or **Replicate off** below
   that table. The buttons of a table are unavailable while none of its rows is
   selected.
   **Disable** is in the menu of **Enable**, and **Replicate off** is in the menu
   of **Replicate on**. Click the arrow of the button to open its menu.

**Disable** and **Replicate off** ask first. After either one, the schedule
starts no new copy. You can still copy a custom item with
[Sync now](#sync-now) if it is enabled with Replicate off. A copy that runs now
can continue to its end. The files on the storage
nodes stay. FOG also refuses a deploy of a disabled image.

You see the buttons of a table only if you have the edit permission for its
items. See [Permissions](#permissions). The list has no button that deletes the
selected items. Delete a custom item from its own page.

You can also change the two settings of one item on the
[Overview](#change-items-from-the-overview).

## How the copy works

> [!important]
> **Update every FOG server to the same version.** Each storage group's
> master node runs the copy for its own group, with its own FOG code. All the
> servers share one database. A storage node that runs an older version reads
> the new settings with its old code. For example, a node still on 1.6.1
> runs FOGSnapinReplicator, which reads `SNAPINREPLICATORGLOBALENABLED`. The
> update deletes that setting, so snapins stop copying inside that node's
> group.
>
> Images have the same risk. An old node's FOGImageReplicator reads the
> deleted `IMAGEREPLICATORGLOBALENABLED` setting as off. It stops copying
> images in its group until you update that node. An image that is not
> current can break a deploy. Update the main server first. Then update
> every storage node the same day.

One service, **FOGSyncReplicator**, does the copy. It writes to its own log,
`fogsyncreplicator.log`. It also copies the images. The separate
**FOGImageReplicator** service is retired.

Each pass copies three kinds in this order: the sync items, the snapins, and
the images. See [Snapins](#snapins) and [Images](#images).

The service writes the cycle lines for all three kinds to
`fogsyncreplicator.log`. The cycle lines for images no longer go to
`fogreplicator.log`. The old file stays on disk, and FOG no longer writes to
it.

Each copy to a node also writes a transfer log, named with the kind, the item
and the node, for example `fogsyncreplicator.snapin.Drivers.transfer.node2.log`.
The Log Viewer lists it as `Drivers (node2) Snapin Transfer Log`. A sync item
log shows as `Drivers (node2) Sync Path Transfer Log`.

An image transfer log keeps its old name,
`fogreplicator.<image>.transfer.<node>.log`. The Log Viewer lists it as
`<image> (<node>) Image Transfer Log`.

- **Group to group.** The master node of the primary group copies the folder
  to the master node of each other group that is associated with the item.
  For an image that a branch captured, the branch's master node first copies
  it to the primary group's master node only. See
  [[management/web/network#Where a capture goes|Where a capture goes]].
- **Group to node.** The master node of every group copies the folder to the
  other storage nodes of its own group. This happens for every group, whether
  or not the group is associated with the item.

Group to group is opt-in. A group that is not associated with the item keeps
its own files.

The two built-in script items are the exception. The service skips them, and
no file under a share changes for them. The FOG server serves the scripts from
its script store. The storage groups of those two items only decide which
groups share one set of scripts.

### How a copy ends

When a copy ends, the service writes one of these lines in its log. Each line
then has ` - ` and an identifier of the copy process.

| Log line | The copy |
|---|---|
| `Copy finished, the next check compares the files` | ended with exit code 0 |
| `Copy failed with exit code N` | ended with exit code `N`, above 0 |
| `Copy ended without a result` | was ended by a signal, or has no usable exit status |

For a sync item or a snapin, the end of the newest copy to a node also changes
the node's state on the [[#Overview|Overview]]:

- After exit code 0, the state stays **Copy started**, with the message
  `The copy ended. The next check compares the files.` It stays so until the
  next check. Only a comparison of the files sets **In sync**.
- After any other end, the state changes to **Failed** when the copy ends. The
  message is `Copy failed with exit code N` or `Copy ended without a result`.
  The node counts as a problem at once.

If the next pass sees the end of a copy first, the service writes the log line
only. The pass compares the files and records the state. If a pass records
**Refused** or **Offline** while a copy still runs, the end of that copy
replaces that state until the next pass.

## What a sync item copies

> [!note]
> This section applies to FOG 1.7 and later.

A sync item copies every regular file in its folder. This includes hidden
files. A hidden file is a file with a name that starts with a dot.

> [!important]
> **New in FOG 1.7.0.** Before this change, a sync item skipped
> hidden files.

A sync item never copies these:

- A symlink. A symlinked folder is not entered.
- A file with a name that ends in `.key`.
- A file with a name that contains `.srvprivate`.

These files are per-server keys and links into the server's own PKI. Each
server must keep its own.

If the replicator cannot read a folder, it skips the folder. The log says
`Cannot read the folder <path>, so it is not listed.`

### Refused sync paths

The replicator checks every sync path before each copy. It writes to the
storage node as the FTP account, and that account can reach more than the
storage folder. So a path that leaves the storage folder is never copied.

On the master node, the replicator refuses the item when:

- the path is not a plain folder name, for example it contains `..` or a
  hidden folder
- a folder in the path is a symlink
- the path is a file, not a folder
- the real path is in a system folder, such as `/etc`, `/opt/fog` or
  `/tftpboot`

The log says
`Not syncing sync path <name> (id <id>): <reason>`. The reason names the
path.

On each storage node, the replicator skips only that node when:

- the node's FTP path contains `..`, or its real path is in a system folder
- a folder in the path, or anything below it, is a symlink
- a folder in the path cannot be listed

The log says
`Not syncing sync path <name> (id <id>) to <node>: <reason>`.
The other nodes still get the copy.

The node check reads `LIST -a` and `PWD` from the FTP server, as the vsftpd
that the FOG installer sets up answers them. A storage node that runs a
different FTP server, for example a NAS, may not list the `.` entry. The
replicator then skips that node with `The folder <path> cannot be listed.`
Images and snapins are not affected.

### Files only on a target node

The **General** tab shows the item's setting for **Files only on a target
node**. The setting is read-only. Both items that FOG ships keep these files.

If an item removes these files, FOG deletes a file that exists only on the
target. This includes hidden files. This is new in FOG 1.7.0.

FOG never deletes a symlink, a `.key` file, or a `.srvprivate` file on the
target.

FOG also deletes nothing on the target when it cannot trust the source folder
(1.8.1.566 and later):

- The source folder holds no file, for example because a disk is not mounted.
  The log says `the folder on this node holds no file; the files on <node> stay
  as they are`.
- A part of the source folder cannot be read. The log says `a part of the
  folder on this node could not be read; no file that exists only on <node> is
  deleted in this pass`. The files that FOG can read are still copied.

To empty the folder on every node, delete the files on each node.

FOG cannot see that a disk is missing when only a subfolder is its mount point
and the source folder has other files. The subfolder then looks empty, and an
item that removes files deletes them on the target.

### Snapins

> [!important]
> **This is new in FOG 1.7.0.** FOGSyncReplicator also copies the
> snapins. The separate **FOGSnapinReplicator** service is retired. The
> installer stops it, disables it, and removes it when you update.

Snapins still keep their own storage groups. Set them on the snapin's
**Storage Groups** tab, as before. The snapin's primary group also picks the
node that a client downloads the snapin from.

The **Storage Sync** list shows a **Snapins** card below the sync items. It
lists every snapin that the service copies. You see the card only if you can
view snapins. If you may edit snapins, you can
[change Enabled and Replicate](#turn-enabled-and-replicate-on-or-off-from-storage-sync)
on the card. To change another setting of a snapin, click its name to open the
snapin's own page.

| Column | Meaning |
|---|---|
| Enabled, Replicate | The snapin's own settings. |
| Primary Storage Group | The group, or groups, set as primary on the snapin. The service copies the snapin from this group to the other groups. **None** means that no group is set as primary, so the snapin does not go from group to group. |
| Other Storage Groups | The other groups associated with the snapin. |

A snapin copy works as it did before:

- Group to group goes only to the groups associated with the snapin.
- A file that exists only on the target is deleted.
- The replicator checks each snapin path before the copy. See
  [[replication-refused|Replication Refused]].

The snapin copy does not include `ssl/CA`. Each server keeps its own root CA
certificate.

The update keeps what your server did before. It changes no item's
**Replicate?** setting:

| Before the update | After the update |
|---|---|
| Snapin and sync replication both on | The service is on. Sync items and snapins are on. |
| Snapin replication off, sync replication on | The service is on. Snapins are off. |
| Snapin replication on, sync replication off | The service is on. Sync items are off. |
| Both off | The service is off. Sync items and snapins are on, so they copy when you turn the service on. |

See [Settings](#settings) for the three switches.

> [!note]
> A server that updated to a `dev-branch` build on 2026-12-03, before this change,
> ran an earlier version of the update. That version cleared **Replicate?**
> on each snapin, or each sync item, whose replication was off. The next
> update adds the two kind switches, set to on, and changes nothing else. To
> copy one of those items again, set **Replicate?** on that item.

### Images

> [!important]
> **This is new in FOG 1.7.0.** FOGSyncReplicator also copies the
> images. The separate **FOGImageReplicator** service is retired. The
> installer stops it, disables it, and removes it when you update.

Images keep their own storage groups. Set them on the image's **Storage
Groups** tab, as before. The service copies images last in each pass, after
the sync items and the snapins.

The **Storage Sync** list shows an **Images** card below the **Snapins** card.
It lists every image that the service copies. You see the card only if you can
view images. If you may edit images, you can
[change Enabled and Replicate](#turn-enabled-and-replicate-on-or-off-from-storage-sync)
on the card. To change another setting of an image, click its name to open the
image's own page.

| Column | Meaning |
|---|---|
| Name, Path | The image's name and its folder. |
| Enabled, Replicate | The image's own settings. |
| Primary Storage Group | The group, or groups, set as primary on the image. The service copies the image from this group to the other groups, except while another group holds the image's newest copy (FOG 1.8). |
| Other Storage Groups | The other groups associated with the image. |

**None** in **Primary Storage Group** means that no group is flagged as
primary. The buttons of the card do not change this. On its next pass, the service flags
the group with the lowest id as primary. Then it copies the image from that
group.

An image copy works as it did before:

- Group to group goes only to the groups associated with the image.
- A file that exists only on the target is deleted. FOG deletes none when the
  source folder holds no file, or when a part of it cannot be read
  (1.8.1.566 and later).
- The replicator checks each image path before the copy. See
  [[replication-refused|Replication Refused]].

The update keeps what your server did before. It changes no item's
**Replicate?** setting. In the table, S is the old sync replication switch.
I is the old image replication switch:

| Before the update (S, I) | After the update |
|---|---|
| S on, I on | The service is on. Sync items and snapins keep their old kind switches. Images are on. |
| S on, I off | The service is on. Sync items and snapins keep their old kind switches. Images are off. |
| S off, I on | The service is on. Sync items and snapins are off. The update writes both kind switches as off. Images are on. |
| S off, I off | The service is off. Sync items and snapins keep their old kind switches. Images are on, so they copy when you turn the service on. |

The "S off, I on" row overwrites the stored values of the two sync kind
switches. Without this, sync items and snapins would start to copy on a
server that did not copy them before.

The update sets `SYNCREPSLEEPTIME` to the smaller of the two old sleep times.
If the passes run back to back, raise `SYNCREPSLEEPTIME`.

One process now copies everything. If you restart FOGSyncReplicator, the
image transfers stop too. They resume on the next pass.

See [Settings](#settings) for the switches.

### How the replicator compares files

The service decides if a file on a target node is equal to the file on the
master. The size must match first. Then it compares the SHA-256 checksum of
the whole file.

- The checksums come from each node's hash cache. The **FOGImageVerify**
  service on each node fills its own cache. It hashes the image files, the
  snapin files, and the files of the sync items. See
  [[management/web/images#Integrity verification|Integrity verification]].
- After the service copies an image file again, the target node checks that
  image within about a minute. It does not wait for its next full pass. A
  snapin or a sync file is checked on the next full pass.
- A cached checksum of the target file counts only if its size and its
  modification time match the file now. The service reads the modification
  time with the FTP `MDTM` command.
- If the checksums are equal, the log says `No need to sync`.
- If they differ, the service deletes the target file and copies it again.
- The service does not copy an image from a master whose copy shows
  **Failed** for the current capture. A damaged master would otherwise
  overwrite every good replica. The log says `the copy on this node failed
  verification; it is not replicated until it verifies`. Fix or capture the
  master copy again, then click **Verify Image**. A master of a second storage
  group can be **Pending** instead of **Failed**: see the warning in
  [[management/web/images#The API|Image Management]].
- The service does not replace a copy that Image Verify has verified with one
  that it has not (1.8.1.566 and later). The log says `the copy on <target>
  is verified and the copy on <source> is not; nothing is sent to <target>
  until Image Verify has checked the copy on <source>`. Make sure that the
  **FOGImageVerify** service runs on the source node.
- If the target node has no current checksum yet, the file is **not yet
  confirmed**. The service does not copy the file again, and it does not call
  the file equal. The item is not `All files synced for this item`. The log
  has one line for the item:

```
 | <item>: <N> files not yet confirmed by a full hash on <node>
```

The target node needs **FOGImageVerify** running, and on a FOG version that
has it, to clear this line. After its next pass the file is compared in full.
See [[kb/troubleshooting/replication-files-not-confirmed|Replication Log Says Files Are Not Yet Confirmed]].

The vsftpd setting `use_localtime` must stay `NO`, the FOG default. The
comparison needs the `MDTM` time in UTC.

See [Settings](#settings) for the switches.

## The default after you install or upgrade

Each item is associated with one storage group only: the group with the
lowest id. That group is the primary group. Nothing crosses groups until an
administrator adds more groups to an item.

## Choose the groups

1. Open **Storage Sync**, and click an item.
2. On the **General** tab, set **Sync Enabled** and **Sync Replicate**. On a
   built-in item, the name and the path are read-only.
3. Open the **Storage Groups** tab.
4. Add the groups that receive the central copy. Then pick the primary group
   and click **Update**. The primary group must be one of the listed groups.

If you remove the primary group from an item, or delete that group, FOG does
not pick a new one. Nothing crosses groups until you pick a central group on
**Storage Sync**.

### Before you add a group to an item

Compare the folder on the group with the central copy. For each difference,
decide:

- **The change is good for every group.** Put it on the central group, with
  the [[management/web/post-download-scripts-editor|Post-download Scripts Editor]].
- **The change is for one group or node only.** Put it in the central entry
  file, behind a test. FOS sets `$storageip` to the IP address of the node
  that the host deploys from:

```bash
# In fog.postdownload, on the central group
if [[ $storageip == 192.168.20.5 ]]; then
    . ${postdownpath}site-b-drivers.sh
fi
```

Keep `site-b-drivers.sh` in the central script set too, so that every group
has it. Or do not add that group, and the group keeps its own scripts.

This section is about the folders of custom items. For the two built-in script
items, adding a group to the item makes the group use the set of the central
group. A file that only the group's own set holds is no longer used.

## Overview

> [!important]
> **This is new in FOG 1.7.0.**

**Storage Sync → Overview** shows what the service did with each sync item
and each snapin on each storage node, at its last pass or when a copy ended
after it. It also lists the images. The **Images** overview and the image's **Integrity** tab show the
image copies too. In FOG 1.9, the **Background Operations** tab shows the image
work that the services do.

The list on the left holds every sync item, then every snapin, then every
image. You see the snapins only if you can view snapins, and the images only if
you can view images. A badge on an item counts its nodes
with a problem: red when a node is **Failed** or **Offline**, yellow when a
node only **Refused** the item. An item that is in sync on every node has no
badge.

Click a sync item or a snapin to see its nodes on the right:

- **Last service cycle**: when the master node last finished a pass.
- **Nodes in Sync**: the nodes in sync, out of the nodes that the item goes
  to.
- **Problems**: the nodes that are **Failed**, **Offline** or **Refused**.
- **Last Copy**: when a node last became **In sync**.
- A table with one row for each node: its storage group, its role, its
  state, when the service last checked it, and the message. For a custom sync
  item that is enabled, the table also has a **Sync now** column. See
  [Sync now](#sync-now).

In FOG 1.8.x and later, the **Nodes in Sync** and **Problems** tiles are
buttons. Click one to open a small, read-only dialog that lists the nodes the
tile counts, sorted by name. Each name links to the edit page of the node. The
dialog scrolls. Close it to stay on the page. A count of 0 is not a button. A
tile is a button only when you hold the view permission for storage nodes.
**Last Copy** is not a button.

FOG records no copy state for an image. For an image, the table shows the
integrity state of the image on each node, with the node's storage group and
role. See [[management/web/images#Integrity verification|Integrity verification]].

The service writes a state when it decides something for a node, and when a
copy of a sync item or a snapin ends. See [[#How a copy ends]].

| State | Meaning |
|---|---|
| In sync | Every file on the node matches the master. |
| Copy started *time* | The service started a copy. It does not wait for the copy to end. If the message is `The copy ended. The next check compares the files.`, the copy ended with exit code 0. Without that message, an old time means a copy that does not finish. Read the node's transfer log. |
| Copy already running | A copy from an earlier pass is still running. |
| Waiting for a hash check | Some files on the node are not yet confirmed by a full hash. See [How the replicator compares files](#how-the-replicator-compares-files). This is not a problem. |
| Offline | The node does not answer. |
| Failed | The FTP login was rejected, the node cannot be reached, a path cannot be reached, the copy could not start, or the copy ended with a failure or without a result. The message gives the reason. |
| Refused | The replicator refused the item or the node. See [Refused sync paths](#refused-sync-paths). |
| Not checked yet | The service has not decided anything for this node yet. |

A custom sync item that is enabled with Replicate off shows its tiles and its
node table, with the line **Manual only: the schedule skips this item. Use Sync
now to copy it.** Its nodes also show in the list and the filters. Any other
item that is disabled, or not set to replicate, shows one line: Storage Sync
does not copy it.

The filters at the top of the list are **Type**, **Storage Group** and
**Storage Node**. **Type** shows **Sync items**, **Snapins** or **Images**, and
offers only the kinds that you can view. **Storage Group** and **Storage Node**
narrow the list, the table and the counts. Pick a node, and the group filter
changes to the node's group. The page address keeps the item and the
filters, so you can share a link to the same view.

The page reads the state again every 10 minutes. The service changes it at each
pass and when a copy ends, so a change can take up to 10 minutes to show. A
[Sync now](#sync-now) is different: while one runs for the item that you have open, the page reads
again every 5 seconds.

You need `syncpath.view` to open the page.

### Change items from the Overview

You can make these changes on the Overview. You see a button only if you have
the permission that it needs. See [Permissions](#permissions).

- **Create a sync item.** Click **Create**, fill in the **Create New Storage
  Sync Item** dialog, and click **Create**. See
  [Add a custom item](#add-a-custom-item).
- **Turn Enabled and Replicate on or off.** Open a custom sync item, a snapin
  or an image, and use the buttons on the right. They ask the same questions as the
  [buttons on the list](#turn-enabled-and-replicate-on-or-off-from-storage-sync).
- **Add an image or a snapin to a storage group.** Open the image or the
  snapin. If it shows **Add to a storage group**, click it. The dialog has the
  item filled in. Pick the storage group, and submit the dialog. Another button
  on the Overview opens this dialog with no item filled in. Then pick the type,
  the item and the storage group. After the add, the Overview opens the item.

The add is the same change as on the **Storage Groups** tab of the image or the
snapin. If FOG refuses it, the dialog stays open and shows the reason. The
storage groups of a sync item are set on its own page. See
[Choose the groups](#choose-the-groups).

### Background Operations

>[!info] Applies to FOG 1.9 and later

The **Overview** page has a second tab, **Background Operations**. It lists
the background work that FOG services do on images. The first tab, **Sync Items,
Snapins and Images**, stays the default view. In FOG 1.9, the old tab **Remote Image
Synchronization** is one operation in this tab.

The tab is read only. It reads the records in the local database. It does not
contact a source server, and it starts no operation. The FOG services own the
work. For how to link and pull an image, see
[[remote-fog-servers|Remote FOG Servers]].

The tab shows six operations:

| Operation | What the rows show |
|---|---|
| Remote Image Synchronization | The images that this server pulls from a remote FOG server. |
| Image Integrity Verification | The verification state of each image on each storage node. |
| Chunk Index Generation | The state of the chunk index of each image on each storage node. |
| Image Archive | The last recorded state of each archive generation. |
| Image Restore | The recorded state of requests to restore a generation as a new image. |
| Storage Node Image Replication | A row for each visible replication target, showing its configured source and storage pool alongside the recorded copy state. |

#### Who sees the tab

You see the tab if you hold the permissions of at least one operation. You see
only the rows of the operations that you may view. A role that limits a user to
some servers, images, storage groups or storage nodes also limits the rows.

Every operation needs `syncpath.view`. Each operation also needs these
permissions:

| Operation | Permissions |
|---|---|
| Remote Image Synchronization | `remoteserver.view`, `image.view`, `storagegroup.view` |
| Image Integrity Verification | `image.view`, `storagegroup.view`, `storagenode.view` |
| Chunk Index Generation | `image.view`, `storagegroup.view`, `storagenode.view` |
| Image Archive | `image.view`, `storagegroup.view`, `storagenode.view` |
| Image Restore | `image.view`, `storagegroup.view`, `storagenode.view` |
| Storage Node Image Replication | `image.view`, `storagegroup.view`, `storagenode.view` |

Image Restore also requires visibility of both the source image and the new image.
Storage Node Image Replication applies the image scope and the scopes of the
source and destination storage groups and nodes before the row limit.
A user who holds none of these sees the page as before, with no tab.

#### The table

All operations share one table. It is a standard FOG table, with a search over
all columns, sort on a column header, **Column Visibility**, **Refresh** and
infinite scroll. **Last Attempt** and **Last Success** sort by the stored time,
and the two generation columns sort as numbers. In ascending order, an empty
value in these four columns comes first.

Timestamps use your FOG display time zone and date and time format. The site
defaults apply until you set a display preference.

| Column | Meaning |
|---|---|
| Operation | The name of the operation. |
| Source | The name of the remote server. **Disabled** follows the name when the server is disabled. **Unreachable since** *time* follows it when the source did not answer. For Image Archive and Image Restore it shows the archive node and group, when available. |
| Destination | Where the work goes: the storage node, and its storage group when the group name differs. For a remote pull, the destination is the storage group. |
| Image | The name of the local image. Image Restore shows the source and restored image names. **Image deleted** means that the local image is gone, but the link is still there. |
| Recorded Generation | The generation that the record names. For a remote pull, this is the generation at the source, as FOG last recorded it. |
| Current Local Generation | The generation of the local image. |
| Status | The state of the operation. See the tables below. |
| Requested | **Yes** when someone asked for the work and it has not finished. |
| Automatic | **Yes** when the link pulls a new generation by itself. |
| Last Attempt | When the service last tried the work. |
| Last Success | When the work last finished. |
| Details | The recorded message, last error, or creation time, as available for the operation. |

An empty cell shows a dash.

#### Remote Image Synchronization rows

The tab shows one row for each linked image. A remote server with no linked
image shows one row with the status **No linked images**.

| Status | Meaning |
|---|---|
| Requested, awaiting a pull | Someone asked for a pull. The link is **New** or **Up to date**, and the service has not started the pull. |
| Interruption or wait recorded | The link is pulling and has a message. The pull is paused, cut, or waiting. The **Details** column gives the reason. |
| New link | The pick is saved. The first pull has not started. |
| Pull recorded, activity unconfirmed | The record says a pull runs. The service gives no proof that a worker is still active. |
| Move recorded, activity unconfirmed | The record says the staged files move. The service gives no proof that a worker is still active. |
| Last pull completed | The last pull finished. |
| Failed | The last pull failed. The **Details** column gives the reason. |
| Conflict | Someone changed the local image after the last pull. FOG stops. |
| Unavailable at source | The source does not list the image now. The local copy stays as it is. |
| No linked images | The remote server has no linked image. |
| Unknown | The record holds a state that this page does not know. |

The two **activity unconfirmed** statuses are a reading of the stored record.
They do not prove that a pull runs now. A stopped service leaves the record as
it was.

#### Image Integrity Verification rows

The tab shows one row for each image on each storage node that holds it. The
status is the state that the **FOGImageVerify** service recorded. It is the
same state as on the image's **Integrity** tab. The tab reads the record. It
does not read the image files. A file-level failure stays on the **Integrity**
tab.

The statuses are **Not Verified**, **Pending**, **Verified**, **Failed**,
**Unavailable**, **Stale**, **Expired**, and **Pull recorded, activity
unconfirmed**. See [[management/web/images#Integrity verification|Integrity verification]]
for what each one means.

#### Chunk Index Generation rows

The tab shows one row for each enabled image on each storage node that holds
it. The row shows what FOG observes in the manifest files of the image's current
generation. It does not show that a worker is queued or active. The
**FOGImageVerify** service builds the index.

| Status | Meaning |
|---|---|
| Index available | Every manifest file has a current index header. |
| Awaiting index, activity unconfirmed | The copy is verified, and an index is missing. FOG does not know if a worker started. |
| Index missing | An index is missing, and the copy is not verified for this generation. |
| Index needs rebuild | An index header is out of date. |
| Indexing disabled | Indexing is off, or the node is disabled. |
| Index state unknown | FOG cannot judge the state. |

Only the local node is checked. A remote storage node, or a file that FOG
cannot read, shows **Index state unknown**. The service does not store a
completion time, an error, or live progress for an index. The **Last Attempt**,
**Last Success**, and **Details** columns stay empty for these rows.

#### Image Archive and Image Restore rows

**Image Archive** shows one row per recorded archive generation. The
**Source** column shows its storage node and group when available.

| Status | Meaning |
|---|---|
| Awaiting archive | The generation is recorded, and its archive is not complete yet. |
| Archived | FOG recorded that the archive is complete. |
| Broken | FOG marked the archive as unusable. The record holds no reason. |
| Deletion recorded | FOG recorded the deletion of the archive. The deletion is not complete yet. |
| Archive state unknown | The record holds a state that this page does not know. |

**Image Restore** shows one row per regular restore request. The **Image**
column shows the source image followed by the new image.

| Status | Meaning |
|---|---|
| Queued | Someone asked for the restore. It has not started. |
| Reconstruction recorded, activity unconfirmed | The record says FOG rebuilds the image files. The service gives no proof that a worker is still active. |
| Placement recorded, activity unconfirmed | The record says FOG moves the rebuilt files into place. The service gives no proof that a worker is still active. |
| Restored | The new image is ready. |
| Failed | The restore failed. The **Details** column gives the reason that FOG recorded. |
| Restore state unknown | The record holds a state that this page does not know. |

When the archive record has expired, its storage information can be blank.
Preparations for deploying an archived generation are tracked separately.

The timestamp in **Details** is when FOG created the archive record or received
the restore request, shown in your display time zone. These records have no
finish timestamp, historical storage pool ID or live progress. The status
shows the last recorded phase.

#### Storage Node Image Replication rows

The monitor lists one row per target for enabled images set to replicate.
The **Source** column shows the configured sender when FOG can identify it.
The **Destination** column shows the target node, its storage group and its
configured pool when a pool record exists. **Current Local Generation** shows
the current image generation. **Recorded Generation** identifies the generation
of the native observation when one applies. The recorded observation has no
historical sender or pool ID.

| Status | Meaning |
|---|---|
| Replication unconfirmed | FOG has no applicable replication observation for this generation and target. |
| Waiting to copy | Either the [[#A storage pool that is turned off\|storage pool of the target is turned off]], or native replication recorded a refusal. **Details** gives the reason. For a refusal, it is the reason on the image's **Integrity** tab. For example, an image in **Recently Deleted** can still need the destination files. |
| Pull recorded, activity unconfirmed | The native record shows that a pull entered placement. Current worker activity is unknown. |
| Copy verification recorded | FOG has a valid verification result for the copy at this generation. |

A disabled pool is shown as a configuration fact.

##### A storage pool that is turned off

A row shows **Waiting to copy** when both of these are true:

- The [[management/web/storage-node#Storage Pools|storage pool]] that is
  selected for the image on the target node is turned off.
- The target node has no verified or expired copy of the current generation.

**Details** says `The storage pool <path> is turned off.`, where `<path>` is the
path of the pool. This reason comes before a recorded refusal. The row has no
**Last Attempt** and no **Recorded Generation**. A row for an external storage
node, or for an image that is being moved, does not get this reason.

FOG reads this from the settings each time it reads the rows. So the reason
goes away at the next read after you turn on the pool. The **Integrity** tab of
the image [[management/web/images#A storage pool that is turned off|says the same]].

#### Operation counts and next planned check

>[!info] Applies to FOG 1.10 and later

The summary above the table counts records you have permission to see. The
counts cover all authorized records, including rows beyond the table limit.
The **Operation** filter also selects the summary row. The **Status** filter
and search only filter the detail table.

![[storage-sync-background-operations-summary.png|Background Operations summary showing counts and the next planned verification check]]

| Column | Meaning |
|---|---|
| **Queued** | The service has a recorded request or pending work. A current request can take precedence over a previous result for the same record. |
| **Running (last reported)** | The service last recorded a running phase. The worker's current activity is unconfirmed. |
| **Completed** | The latest applicable result or a retained request or generation records success. |
| **Failed** | The latest applicable result or retained request records a failure. The detail table can show other conditions such as pauses, refusals and expired observations. |

Each record can count in one column. The unit depends on the operation.

| Operation | What it counts |
|---|---|
| Remote Image Synchronization | One link to a remote image. An eligible pull request, recorded pull or move, confirmed last success, or explicit failure can count. Paused and unresolved links remain visible as detail states where permitted. |
| Image Integrity Verification | One image and storage node pair. An open check can count as queued. Current, applicable verification results count as completed or failed. |
| Image Archive | One retained archive generation. Pending generations count as queued and archived generations count as completed. A broken archive remains a detail state. |
| Image Restore | One restore request. Reconstruction and placement are running phases. |
| Chunk Index Generation and Storage Node Image Replication | The detail rows show index availability or copy observations. Execution counts are unavailable. |

**0** means that the operation can supply that count and no authorized
records match. **Not available** means that the operation cannot supply that
count. The summary describes recorded states and retained results and can
change as FOG updates or removes records.

**Next planned check** shows the next trigger of the configured image
verification schedule in your display time zone. FOG shows it when the
schedule is valid and enabled and you can see an eligible image and storage
node pair. The service decides when the check actually starts. Other
operations show **Not available** in this column.

The summary and table refresh together while the tab is open. If a refresh
fails, the previous counts and planned time are cleared.

#### Filters, limit and refresh

Two lists above the table filter it together with the search of the table:

- The **Operation** list shows one operation or **All operations**.
- The **Status** list shows one status or **All statuses**. When you pick an
  operation, the list holds only the statuses of that operation.

The search and the lists need no new request. They filter all the rows that the
page loaded, also the rows that infinite scroll has not drawn yet. **Filters
apply to the displayed snapshot.**

Each operation returns at most 1,000 rows. If an operation has more, the line
above the table says `Showing up to 1000 rows per operation. Metadata limits may
leave some states unknown. Filters apply to the displayed snapshot.` Search and
filters do not reach the rows that the snapshot left out.

The tab loads when you open it. While it is open, the page reads the rows again
every minute. A refresh keeps the search text and the filters. If a read fails,
the table shows **Unable to load background operations.** until the next good
load. If no row exists, the table shows **No background operations are
visible.** If the search and the lists match no row, it shows **No background
operations match.**

### Storage nodes need a database grant

A storage node's services sign in to the main database as the `fogstorage`
account. The service on a node writes its states there. The installer gives
that account INSERT and UPDATE on the `syncStates` table. It also adds
`imageVerifications` and `fileHashes`, which **FOGImageVerify** on a storage
node writes.

The installer on the main server adds the grant. It needs the database root
account. If root needs a password, the installer does not stop to ask. It
shows `Incomplete` and prints the GRANT lines to run, for example:

```sql
GRANT INSERT,UPDATE ON fog.syncStates TO 'fogstorage'@'%';
```

Until the grant is in place, the nodes of a group whose master is a storage
node show **Not checked yet**. To run the grant, see
[[fogstorage-grants-incomplete|fogstorage Grants Incomplete]].

## Sync now

**Sync now** copies one custom sync item to the storage nodes that you select,
without a wait for the schedule. You find it on the
[Overview](#overview). The item must be enabled. Replicate can be on or off.

**Replicate off means manual only.** The schedule skips the item, and only a
Sync now copies it. Built-in items, snapins and images have no Sync now.

> [!important]
> A copy replaces files in place. While it runs, the folder can hold old and new
> files.

### Start a copy

1. Open **Storage Sync → Overview**, and click the item.
2. Click **Sync now** below the node table. You see the button only if you have
   `syncpath.edit`. When a sync switch is off, the reason shows in place of the
   button. **Replicate** on the item is not one of these switches.
3. The **Sync now** dialog shows the item, its folder, and one row for each node
   that can get it: **Storage Node**, **Storage Group**, **Copied from** and
   **State**. Select the nodes. The group and node filters of the page do not
   shorten this list.
4. Click **Start**.

The dialog also tells you this:

- Under **These storage nodes cannot be selected:**, each such node and the
  reason.
- When you select a node but not the node that it is copied from, the dialog
  says that the first node gets the files that the second node has now.
- When the item has Replicate on, **The schedule also copies this item to its
  other nodes.**

After **Start**, a message names the nodes that wait for the copy. It also
names the nodes where a Sync now already runs.

If FOG refuses the request, the dialog stays open and shows the reason, and no
selected node gets a request. If the item or a source node changed after the
dialog opened, the dialog loads again with no node selected. Check the list, and
select the nodes again.

FOG records each request in the audit log, also a refused one.

### Results

The **Sync now** column of the node table shows the last Sync now of each node:
the result, the time, the user and the message.

| Result | Meaning |
|---|---|
| Waiting | The request waits for the sync service of the node that the files are copied from. |
| Copying | The copy runs. |
| Checking | FOG checks the files. |
| Done | FOG compared every file in full. |
| Failed | The copy failed. The message gives the reason. |

For **Done** on a large file, **FOGImageVerify** must run on the storage node.
See [How the replicator compares files](#how-the-replicator-compares-files).

A node that does not answer when the copy starts shows **Failed**.

If the target node stops answering during a copy, its row stays **Copying** and
says `<node> does not answer. FOG keeps trying.` The message goes away at the
next check after the node answers, about a minute later. FOG does not stop the
copy because of this check. The copy goes on when the node is back.

When a copy that is not finished has had no sign from its service for 10
minutes, the row shows **Last sign:** and the time.

The results cover only the rows in the table. If a filter hides a node, or
someone disables the node later, its result does not show.

An old failure of an item with Replicate off counts in the **Problems** tile
until a Sync now succeeds.

### Try again

A **Failed** row has a **Try again** button when you can start a Sync now. It
opens the **Sync now** dialog with only that node selected.
Click **Start**.

## Settings

Three switches decide what the service copies. The schedule copies an item only
when all three are on:

| Level | Switch | Turns off |
|---|---|---|
| Service | `SYNCREPLICATORGLOBALENABLED` | all copying by FOGSyncReplicator |
| Kind | `SYNCREPLICATORSYNCPATHSENABLED`, `SYNCREPLICATORSNAPINSENABLED`, `SYNCREPLICATORIMAGESENABLED` | the sync items, the snapins, or the images |
| Item | **Replicate?** on the item | that one sync item or snapin |

For example, to stop all snapin copying but keep the custom items in sync, turn
off `SYNCREPLICATORSNAPINSENABLED`. Each snapin keeps its own **Replicate?**
setting for when you turn snapins on again.

The old `IMAGEREPLICATORGLOBALENABLED` setting is gone. A script or an API
client that turned image replication on or off must now set
`SYNCREPLICATORIMAGESENABLED`. To stop all copying, set
`SYNCREPLICATORGLOBALENABLED`.

Find the settings in **FOG Configuration → FOG Settings**.

| Setting | Category | Default |
|---|---|---|
| `SYNCREPLICATORGLOBALENABLED` | FOG Linux Service Enabled | enabled |
| `SYNCREPLICATORSYNCPATHSENABLED` | FOG Linux Service Enabled | enabled |
| `SYNCREPLICATORSNAPINSENABLED` | FOG Linux Service Enabled | enabled |
| `SYNCREPLICATORIMAGESENABLED` | FOG Linux Service Enabled | enabled |
| `SYNCREPSLEEPTIME` | FOG Linux Service Sleep Times | 600 seconds |

The service also has a log file name setting and a TTY output setting, in the
log and TTY categories.

The snapin replicator settings are gone: `SNAPINREPLICATORGLOBALENABLED`,
`SNAPINREPSLEEPTIME`, `SNAPINREPLICATORLOGFILENAME`, and
`SNAPINREPLICATORDEVICEOUTPUT`.

The image replicator settings are also gone: `IMAGEREPLICATORGLOBALENABLED`,
`IMAGEREPSLEEPTIME`, `IMAGEREPLICATORLOGFILENAME`, and
`IMAGEREPLICATORDEVICEOUTPUT`. The Log Viewer no longer lists the
**Image Replicator** log file. A custom value in
`IMAGEREPLICATORLOGFILENAME` is dropped.

The update sets `SYNCREPSLEEPTIME` to the smaller of the sleep times that the
old services used.

## Permissions

| Permission | Lets a user |
|---|---|
| `syncpath.view` | open **Storage Sync**, read the items, and see the results of a [Sync now](#sync-now) |
| `syncpath.edit` | change a sync item and its storage groups, including **Enable**, **Disable**, **Replicate on** and **Replicate off** for sync items, and start a [Sync now](#sync-now) |
| `syncpath.create` | add a custom item, with **Add** on the list or **Create** on the Overview |
| `syncpath.delete` | delete a custom item |
| `snapin.view` | see the **Snapins** card, and the snapins on the Overview |
| `image.view` | see the **Images** card, and the images on the Overview |
| `snapin.edit` | use **Enable**, **Disable**, **Replicate on** and **Replicate off** for snapins, and add a snapin to a storage group |
| `image.edit` | use **Enable**, **Disable**, **Replicate on** and **Replicate off** for images, and add an image to a storage group |

A plugin can hide storage nodes from a user. The Overview list, filters, tiles
and node table, and the **Sync now** dialog, leave those nodes out.

A `syncpath` permission never lets a user change a snapin or an image. To add
to a storage group from the Overview, a user also needs the view permission for
that kind.

`syncpath.edit`, `syncpath.create` and `syncpath.delete` are equal to
administrator access. They decide which folders reach which nodes, and which
storage groups share one set of the scripts that run as root. No default role has any of these permissions.
See [[management/web/roles|Roles]].

## See also

- [[management/web/post-download-scripts-editor|Post-download Scripts Editor]]
- [[management/web/storage-node|Storage Node Management]]
- [[management/web/remote-fog-servers|Remote FOG Servers]]
