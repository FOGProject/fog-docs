---
title: Storage Sync
description: Copy the post-download and post-init script folders, and folders you add, between storage groups and storage nodes, and choose which groups take part
context_id: storage-sync
tags:
    - storage
    - storage-node
    - post-download
    - post-init
    - management
    - web-management
    - web-ui
---

# Storage Sync

> [!note]
> This page applies to FOG 1.6 and later.

**Storage Sync** copies a folder from one storage group to other storage
groups, and to the storage nodes in each group. The **Storage Sync** menu is
in the sidebar, after **Storage Nodes**.

## The sync items

FOG ships two built-in items:

| Item | Folder on the storage node |
|---|---|
| Post-download scripts | `/images/postdownloadscripts` |
| Post-init scripts | `/images/dev/postinitscripts` |

The list shows a **Type** column: **Built-in** for these two, **Custom** for
an item that an administrator adds. You cannot rename, re-path, or delete a
built-in item.

### Add a custom item

A custom item copies any other folder under the storage folder, for example a
driver store at `/images/drivers`.

1. Open **Storage Sync → Create New Storage Sync Item**.
2. Enter a **Name**.
3. Enter a **Path**, relative to each storage node's FTP path. For example,
   enter `drivers` for `/images/drivers`.
4. Set **Enabled** and **Replicate**, and click **Create**.
5. The edit page opens. On the **Storage Groups** tab, add the groups that
   take part, as described in [[#Choose the groups]].

A new item has no storage group. In each group, the master node still copies
the folder to the other nodes of that group.

FOG refuses a path when:

- a folder name is `.` or `..`, starts with `.` or `-`, or has a character
  other than a letter, a digit, `_`, `.` or `-`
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
| Replicate | FOG copies the folder. |
| Storage Groups | The groups that take part. One group is the **primary** group, also called the **central** group. |

## How the copy works

> [!important]
> **Update every FOG server to the same version.** Each storage group's
> master node runs the copy for its own group, with its own FOG code. All the
> servers share one database. A storage node that runs an older version reads
> the new settings with its old code. For example, a node still on 1.6.1
> runs FOGSnapinReplicator, which reads `SNAPINREPLICATORGLOBALENABLED`. The
> update deletes that setting, so snapins stop copying inside that node's
> group. Update the main server first, then each storage node.

One service, **FOGSyncReplicator**, does the copy. It writes to its own log,
`fogsyncreplicator.log`. It does not depend on image replication. The image
replicator does not copy these folders.

Each pass copies the sync items first, then the snapins. See
[Snapins](#snapins).

Each copy to a node also writes a transfer log, named with the kind, the item
and the node, for example `fogsyncreplicator.snapin.Drivers.transfer.node2.log`.
The Log Viewer lists it as `Drivers (node2) Snapin Transfer Log`. A sync item
log shows as `Drivers (node2) Sync Path Transfer Log`.

- **Group to group.** The master node of the primary group copies the folder
  to the master node of each other group that is associated with the item.
- **Group to node.** The master node of every group copies the folder to the
  other storage nodes of its own group. This happens for every group, whether
  or not the group is associated with the item.

Group to group is opt-in. A group that is not associated with the item keeps
its own scripts.

> [!important]
> **This is new in this release.** On a group that is associated with the
> item, the central group's files replace the local files:
>
> - A file with the **same name** is **replaced**. This includes the entry
>   files `fog.postdownload` and `fog.postinit`.
> - A file that exists **only on the target** is **kept**. FOG never deletes
>   it.
>
> So a custom script that is only on the target stays on disk. But the
> central entry file now replaces the local entry file. The custom script runs
> only if the central entry file calls it.

## What a sync item copies

> [!note]
> This section applies to FOG 1.6 and later.

A sync item copies every regular file in its folder. This includes hidden
files. A hidden file is a file with a name that starts with a dot.

> [!important]
> **New in FOG 1.6 dev-branch.** Before this change, a sync item skipped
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
target. This includes hidden files. This is new in FOG 1.6 dev-branch.

FOG never deletes a symlink, a `.key` file, or a `.srvprivate` file on the
target.

### Snapins

> [!important]
> **This is new in FOG 1.6 dev-branch.** FOGSyncReplicator also copies the
> snapins. The separate **FOGSnapinReplicator** service is retired. The
> installer stops it, disables it, and removes it when you update.

Snapins still keep their own storage groups. Set them on the snapin's
**Storage Groups** tab, as before. The snapin's primary group also picks the
node that a client downloads the snapin from.

The **Storage Sync** list shows a **Snapins** card below the sync items. It
lists every snapin that the service copies. The card is read-only. To change a
snapin, click its name to open the snapin's own page. You see the card only if
you can view snapins.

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
> A server that updated to `dev-branch` on 2026-12-03, before this change,
> ran an earlier version of the update. That version cleared **Replicate?**
> on each snapin, or each sync item, whose replication was off. The next
> update adds the two kind switches, set to on, and changes nothing else. To
> copy one of those items again, set **Replicate?** on that item.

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

Keep `site-b-drivers.sh` in the central folder too, so that every node has it.
Or do not add that group, and the group keeps its own scripts.

## Settings

Three switches decide what the service copies. An item copies only when all
three are on:

| Level | Switch | Turns off |
|---|---|---|
| Service | `SYNCREPLICATORGLOBALENABLED` | all copying by FOGSyncReplicator |
| Kind | `SYNCREPLICATORSYNCPATHSENABLED`, `SYNCREPLICATORSNAPINSENABLED` | the sync items, or the snapins |
| Item | **Replicate?** on the item | that one sync item or snapin |

For example, to stop all snapin copying but keep the scripts in sync, turn
off `SYNCREPLICATORSNAPINSENABLED`. Each snapin keeps its own **Replicate?**
setting for when you turn snapins on again.

Find the settings in **FOG Configuration → FOG Settings**.

| Setting | Category | Default |
|---|---|---|
| `SYNCREPLICATORGLOBALENABLED` | FOG Linux Service Enabled | enabled |
| `SYNCREPLICATORSYNCPATHSENABLED` | FOG Linux Service Enabled | enabled |
| `SYNCREPLICATORSNAPINSENABLED` | FOG Linux Service Enabled | enabled |
| `SYNCREPSLEEPTIME` | FOG Linux Service Sleep Times | 600 seconds |

The service also has a log file name setting and a TTY output setting, in the
log and TTY categories.

The snapin replicator settings are gone: `SNAPINREPLICATORGLOBALENABLED`,
`SNAPINREPSLEEPTIME`, `SNAPINREPLICATORLOGFILENAME`, and
`SNAPINREPLICATORDEVICEOUTPUT`. The update sets `SYNCREPSLEEPTIME` to the
smaller of the two old sleep times.

## Permissions

| Permission | Lets a user |
|---|---|
| `syncpath.view` | open **Storage Sync** and read the items |
| `syncpath.edit` | change an item and its storage groups |
| `syncpath.create` | add a custom item |
| `syncpath.delete` | delete a custom item |

`syncpath.edit`, `syncpath.create` and `syncpath.delete` are equal to
administrator access. They decide which folders, including scripts that run
as root, reach which nodes. No default role has any of these permissions.
See [[management/web/roles|Roles]].

## See also

- [[management/web/post-download-scripts-editor|Post-download Scripts Editor]]
- [[management/web/storage-node|Storage Node Management]]
