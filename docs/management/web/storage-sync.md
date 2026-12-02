---
title: Storage Sync
description: Copy the post-download and post-init script folders between storage groups and storage nodes, and choose which groups take part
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

The list shows two items:

| Item | Folder on the storage node |
|---|---|
| Post-download scripts | `/images/postdownloadscripts` |
| Post-init scripts | `/images/dev/postinitscripts` |

The set is fixed. You cannot create an item, delete an item, or change the
path of an item.

Each item has these settings:

| Setting | Meaning |
|---|---|
| Enabled | The item takes part in sync. |
| Replicate | FOG copies the folder. |
| Storage Groups | The groups that take part. One group is the **primary** group, also called the **central** group. |

## How the copy works

A new service, **FOGSyncReplicator**, does the copy. It writes to its own log,
`fogsyncreplicator.log`. It does not depend on image replication. The image
replicator does not copy these folders.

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

## The default after you install or upgrade

Each item is associated with one storage group only: the group with the
lowest id. That group is the primary group. Nothing crosses groups until an
administrator adds more groups to an item.

## Choose the groups

1. Open **Storage Sync**, and click an item.
2. On the **General** tab, set **Sync Enabled** and **Sync Replicate**. The
   name and the path are read-only.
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

Two settings control the service. Find them in **FOG Configuration → FOG
Settings**, in the same categories as the snapin replicator settings.

| Setting | Category | Default |
|---|---|---|
| `SYNCREPLICATORGLOBALENABLED` | FOG Linux Service Enabled | enabled |
| `SYNCREPSLEEPTIME` | FOG Linux Service Sleep Times | 600 seconds |

The service also has a log file name setting and a TTY output setting, in the
log and TTY categories.

## Permissions

| Permission | Lets a user |
|---|---|
| `syncpath.view` | open **Storage Sync** and read the items |
| `syncpath.edit` | change an item and its storage groups |

`syncpath.edit` is equal to administrator access. It decides which scripts
that run as root reach which nodes. No default role has either permission.
See [[management/web/roles|Roles]].

## See also

- [[management/web/post-download-scripts-editor|Post-download Scripts Editor]]
- [[management/web/storage-node|Storage Node Management]]
