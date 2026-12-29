---
title: Native Image Storage Pools
aliases:
    - Native Image Storage Pools
description: Add and manage native image storage pools, choose a pool for a new image, and maintain pool exports.
context_id: native-storage-pools
tags:
    - installation
    - storage-node
    - 1_9-changes
---

# Native Image Storage Pools

>[!info] Applies to FOG 1.9 and later
>Native storage nodes can use additional image pools. External storage nodes keep their existing single image path.

## Add and edit a pool

Mount the filesystem on the owning node. Prepare the image folder and its
writable `dev` directory for the FOG storage account. Open the storage node
and choose **Storage Pools** → **Add storage pool**. Enter the full folder
path and select **Check**. FOG reads the filesystem UUID, free space,
ownership, and export state from the node. **Add** becomes available after
the check passes for the entered path. A pool cannot contain another storage
folder of the same machine or be contained by one. If FOG identifies a shared
filesystem, verify the layout and select **Use a folder on this disk** if the
shared disk is intentional.

If the ownership or `dev` check fails, the dialog names the node's storage
account and shows the commands for the path you entered. Run the commands on
the owning node and check the folder again.

| Action | Required access |
| --- | --- |
| List pools and their last known state | `storagenode.view` |
| Refresh pool state from the node | `storagenode.edit` |
| Edit minimum free space, enabled state, or default | `storagenode.edit` |
| Add or remove a pool | Full access |

The table first shows the last observed state and its time. With
`storagenode.edit`, opening the tab or selecting **Refresh** also requests
current state, at most once a minute. A view-only user sees the recorded state.

A newly added pool can show **Not exported** even when its filesystem and
`dev` folder passed the folder check. Apply the NFS export pair on the owning
node, then refresh the tab. **Ready** confirms that FOG recognizes the active
pair and the expected filesystem. For administrator-managed exports, check
the live NFS options as well as the configuration file.

The examples show a default pool and an additional pool with a 50 GiB
minimum. Paths, UUIDs, counts and capacities are example values.

![Storage Pools tab in the light theme](../../assets/img/native-storage-pools-light.png)

![Storage Pools tab in the dark theme](../../assets/img/native-storage-pools-dark.png)

Select **Edit** to change **Minimum free space**, **Enabled**, or **Make this
the default pool**. The path stays fixed after you add the pool. Changing the
default preserves the locations of existing images. **On the node** shows
available commands for the selected pool. Export changes are applied on the
owning node by the installer or the administrator.

### Minimum free space

The field accepts GB and TB in powers of 1024. The table shows binary units,
such as 50.00 GiB. Set the minimum to zero to disable the check.

When known free space is below the minimum, FOG refuses a new capture before
creating a task. A replication destination waits until the next pass. Push
checks before replacing files. Pull checks before the first file of each pass
and keeps its staged files while it waits. Free space on the affected disk or
lower its configured minimum. If free space is unknown, FOG logs the condition
and lets work proceed. The threshold does not reserve space, and existing
deployments, deletions, and in-sync copies retain their usual behavior.

## Choose a pool for a new image

See [[1.6/management/web/images#Storage pool|Choose a storage pool when creating an image]] for the field on the create form and the read-only placement on the General tab.

## Remove an unused pool

Select the pools and choose **Remove selected**. FOG reports each refusal with
its pool path. A pool remains in use while an image, archived generation,
active task, or pending delete needs it. For a queued delete, open **Task
Management** → **Queued Path Deletions** to see its state or cancel it.

Removing an unused pool leaves its image and archive files on disk. FOG
cleans up partial HTTPS uploads that were interrupted. If a failed capture
left a complete upload, FOG refuses removal and names its folder so you can
inspect it first. Before unmounting a disk, update the exports on the owning
node and check for any remaining NFSv4 alias mount.

## REST API

Use the [[kb/integrations/api-v1#Storage pools|Storage pools API reference]] for the route list, request fields, and example for adding a pool.
After adding a pool, list the pools to find its ID. To check the current mount
and export state before changing it, request a state refresh with a token that
has `storagenode.edit`. The example uses synthetic node and pool IDs. Set
`FOG_URL` to your HTTPS FOG web root and `TOKEN` to your API token.

```sh
curl --silent --show-error --fail-with-body \
  -H "Authorization: Bearer $TOKEN" \
  "$FOG_URL/api/v1/storagenode/3/pools/state"

curl --silent --show-error --fail-with-body --request PATCH \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"minFree":53687091200}' \
  "$FOG_URL/api/v1/storagenode/3/pools/7"
```

An unavailable node can return pool state `unknown` even when the state
request succeeds. After an edit or removal, read `notice` for any remaining
export work. On a refusal, use `detail` to find the cause. For example, a pool
that still holds an image returns HTTP 409 and names what is in the way.
See [[kb/integrations/api-problems#Codes|API problem codes]].

## Provision an approved pool

The FOG installer reads enabled pool records for the native node it is running on. It provisions existing approved records. The node's existing image and FTP/SFTP paths continue to serve its legacy default, and snapin storage uses its existing path.

1. On the owning node, mount the filesystem at the approved pool path. Prepare the `dev` directory on the same filesystem with the access required by the existing FOG NFS setup.
2. Use `findmnt -rn -o UUID --target` on the pool root and its `dev` directory. Both should report the recorded filesystem UUID. Use the UUID of the filesystem that backs the path, including the system filesystem when that placement is intentional.
3. Rerun the [[install-fog-server|native FOG installer]] on that node. With export rebuilding enabled, it writes a read-only pool root, a writable `dev` export, and the node's Apache or nginx send entry. On a working legacy installation, the legacy NFS setup runs at its normal point.
4. Verify the extra export pair with `exportfs -s` on the owning node. Use an NFSv3 client when checking the additional path.

For HTTPS imaging from an additional pool on another node, check that the
main server recognizes that node and its pool. On the owning node, confirm
that the HTTPS web configuration includes the additional pool. A working
NFS export and a reachable HTTPS server are separate checks.

A failed pool check is reported while the installer continues its other work. If the warning says that extra exports were withdrawn, FOG has set aside its previous managed pool drop-in. Correct the mount or the configuration and run the installer again. A recorded UUID that differs or cannot be read refuses the affected write. A legacy default with no recorded UUID keeps its existing behavior until the installer records one through native registration. [Core implementation and operating procedure](https://github.com/FOGProject/fogproject/pull/3319)

## Administrator-managed NFS exports

With `STORAGE_rebuild_nfs_exports` set to anything other than `yes`, or when using the installer option `--no-exportbuild`, FOG leaves the administrator's NFS files in place. The installer lists the additional roots that need exports. Configure the read-only root and writable `dev` as a pair, retain the established NFS access rules, and use unique export IDs. Keep the existing pseudo-root for legacy NFSv4 clients. If an earlier installation generated a pool drop-in, account for it before adding manual entries for the same paths.

### NFSv4 aliases

Pools exported by the native installer can be mounted over NFSv4 at
`/.fog-pools-<pool-id>` under the existing pseudo-root. The root is read-only
and the separate `dev` export is writable. Existing NFSv3 paths remain
available and FOS continues to use NFSv3. Administrator-owned NFS exports do
not automatically get a pool alias. Switching to manual management preserves
existing working aliases.

An alias can keep a disk busy after you withdraw its exports. Check the mount
table and retire the alias mounts before unmounting the pool. If uninstall
stops because an alias remains mounted, resolve that mount and rerun uninstall
before removing image data. [Alias and uninstall behavior](https://github.com/FOGProject/fogproject/pull/3914)

## Capture to a pool

When an image is on an additional pool, FOG captures it to that pool. FOG chooses the pool when the task is created and keeps it until the capture ends. It never uses the default path instead.

FOG creates the capture only when all of these are true:

- The pool is on, and the image is not being moved.
- If the image keeps older generations and the capture goes to a storage node, the node confirms that it can keep them on an additional pool. See [[#Older generations on a pool]].
- The storage node runs a FOG version that supports captures to a pool. Run the installer on the node to update it.
- For a remote node, the storage account can run commands over SSH as well as use SFTP. FOG uses this to check the filesystem UUID.

If the check fails when the upload ends, FOG keeps the upload in the capture folder and does not change the current image.

If the message says the pool is turned off, check **Enabled** in **Storage
Pools**. If it says the disk is missing or another disk is mounted there,
check the mount and UUID on the owning node before retrying. See
[[#Deploy from a pool]] for how FOG handles those states when creating a
deploy or multicast task.

You cannot delete a storage node or remove a pool while a capture writes to it. Wait for the capture to end, or cancel the task.

Older generations of images can stay on the disk of a pool that you remove. See [[1.6/management/web/storage-node#Remove a pool|Remove a pool]].

If FOG refuses a capture because of SSH, see [[kb/troubleshooting/capture-refused-storage-node-ssh|Capture Refused — The Storage Node Does Not Answer or Refuses the Sign-in over SSH]].

### Older generations on a pool

An image on an additional pool can keep older generations. See [[management/web/image-archive|Image Archive]]. The generations stay in the pool of the image, never in the main image folder.

When the capture goes to a storage node, FOG asks the node whether it can do this. It asks when you create the task, and again when the upload ends, because the keep number of the image can change while the capture runs. FOG does not ask the main FOG server, or for an image that keeps no generations.

If the node does not confirm it, or gives no answer, FOG refuses the capture with this message, where `<name>` is the storage node:

```
The storage node <name> cannot keep older generations on an additional pool yet. Update the node and try again.
```

To fix it, update the storage node, then try again.

- **When you create the task:** FOG makes no task.
- **When the upload ends:** the upload stays in the pool. The message also names the folder that holds it. The capture lands on the next try after the update.

## Deploy from a pool

When FOG chooses the storage node of a deploy, it skips a node that cannot send
the image, because the pool is turned off or its disk is not mounted. Another
node of the storage group with a copy sends it. When no node can, FOG refuses
the task at once:

> The image W11 cannot be deployed. Its storage pool /srv/pool2 on the storage node node1 is turned off, and no other storage node can serve it.

Turn on the pool, or mount the disk, and deploy again.

| Case | What FOG does |
|---|---|
| Multicast | Only the master node sends. FOG refuses when the master node cannot send, also when another node has a copy. |
| A location sets the storage node or group of the computer | FOG stays inside that limit, and refuses when nothing in it can send the image. |
| A group of computers | One image that cannot be sent refuses the task of the whole group. |
| A scheduled task that runs once | FOG tries it again until it runs. |
| A scheduled task that repeats | FOG skips this run. |
| The disk of another storage node | FOG uses the state that it read in the last 10 minutes. After you mount the disk, open the **Storage Pools** tab of that node. When FOG has no state, it accepts the task, and the computer checks at its boot. |

The log of the FOG Task Scheduler service shows a scheduled task that was
refused. A user who may not see the storage node gets a message without the name
of the pool and the node.

The screen of a computer that boots does not name the pool or the storage node.
The FOG error log on the server has the full text.

### Replication to a pool on another node

Before replacing files in an existing copy on an additional pool, the
replicator waits until Image Verify has confirmed the files it needs to
compare and the source files to copy are readable. The replicator log
reports why a copy is still unconfirmed. Check that **FOGImageVerify**
is running on the receiving node and that the storage account can read
the files on the sending node. A pool without a copy receives the
whole image in one pass.

An interrupted transfer can leave files from different versions on the
destination. After the connection recovers, wait for the next replication
pass and verify the destination copy before deploying from it.
[Replication change](https://github.com/FOGProject/fogproject/pull/4252)

## Replace a disk intentionally

Take the affected pool out of service before changing disks. On the main server, identify the native node ID, exact pool ID, and UUID currently recorded for that pool. On the owning node, mount the replacement at the same path, verify its image data, and confirm the new UUID on both the pool root and its `dev` directory.

On the **main FOG server**, run the CLI as root. Set `FOG_WEB_ROOT`, `NODE_ID`, `POOL_ID`, `OLD_UUID`, and `NEW_UUID` to the verified values before running the command.

```sh
sudo php "$FOG_WEB_ROOT/maintenance/create_update_node.php" replacePoolUuid \
  --nodeID="$NODE_ID" --poolID="$POOL_ID" \
  --expectedUUID="$OLD_UUID" --filesystemUUID="$NEW_UUID"
```

`FOG_WEB_ROOT` here is the installed filesystem directory, commonly `/var/www/html/fog`. The command checks the previous UUID under the node lock and updates only the chosen pool. The pool path and image assignments stay in place. When the main server owns the pool, the command also checks the mounted UUID directly. For a remote pool, use the result of the mount check performed on the owning node.

Run the installer on the owning node again and verify the UUID and effective export pair before returning the pool to service. Routine installer registration fills a missing UUID. It does not replace a recorded UUID on its own.
