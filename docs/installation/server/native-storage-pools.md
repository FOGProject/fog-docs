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

>[!note] Provisional web interface details
>The UI labels, messages, and screenshots in both themes will be confirmed after [the Storage Pools tab](https://github.com/FOGProject/fogproject/issues/4096) merges. The API workflow below follows the merged 1.9 routes.

## Add and edit a pool

Mount the filesystem on the owning node. Prepare the image folder and its
writable `dev` directory for the FOG storage account. In the storage node's
pool management tab, check the folder before saving it. FOG reads the
filesystem UUID, free space, ownership, and export state on the node. Leave
the UUID to FOG. A pool cannot contain another storage folder of the same
machine or be contained by one. If the check asks you to confirm a shared
filesystem, verify that the mount and folder match your intended layout.

| Action | Required access |
| --- | --- |
| List pools and their last known state | `storagenode.view` |
| Refresh pool state from the node | `storagenode.edit` |
| Edit minimum free space, enabled state, or default | `storagenode.edit` |
| Add or remove a pool | Full access |

The path stays fixed after you add the pool. Changing the default preserves
the locations of existing images. Use the export state on the page to decide
whether to update exports on the owning node. The pool page leaves exports to
the installer or the administrator.

### Minimum free space

The minimum is a threshold for new captures and replica data. A capture is
refused and a replica waits if the pool is known to be below its minimum. If
FOG cannot read the available space, it logs the condition and continues. The
threshold leaves existing deploy, delete, and in-sync replication behavior in
place and does not reserve space for a task.

## Choose a pool for a new image

When the primary storage group's master has additional pools, choose the
default or a named pool when creating the image. Other nodes resolve their
own storage locations. To check the placement, view the storage pool on the
image's details. If an assigned pool becomes unavailable, FOG reports the
problem and the image remains assigned to that pool.

## Remove an unused pool

FOG refuses removal while an image, archived generation, active task, or
pending delete still needs the pool. Removing an unused pool leaves the files
on disk. Before unmounting a disk, update the exports on the owning node and
check for any remaining NFSv4 alias mount.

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
See [[kb/integrations/api-problems#storage_pool.conflict|Storage pool problem codes]].

## Provision an approved pool

The FOG installer reads enabled pool records for the native node it is running on. It provisions existing approved records. The node's existing image and FTP/SFTP paths continue to serve its legacy default, and snapin storage uses its existing path.

1. On the owning node, mount the filesystem at the approved pool path. Prepare the `dev` directory on the same filesystem with the access required by the existing FOG NFS setup.
2. Use `findmnt -rn -o UUID --target` on the pool root and its `dev` directory. Both should report the recorded filesystem UUID. Use the UUID of the filesystem that backs the path, including the system filesystem when that placement is intentional.
3. Rerun the [[install-fog-server|native FOG installer]] on that node. With export rebuilding enabled, it writes a read-only pool root, a writable `dev` export, and the node's Apache or nginx send entry. On a working legacy installation, the legacy NFS setup runs at its normal point.
4. Verify the extra export pair with `exportfs -s` on the owning node. Use an NFSv3 client when checking the additional path.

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

You cannot delete a storage node or remove a pool while a capture writes to it. Wait for the capture to end, or cancel the task.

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
