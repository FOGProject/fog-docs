---
title: Native Image Storage Pools
aliases:
    - Native Image Storage Pools
description: Provision node-local image pools, verify their filesystem UUIDs, and replace a disk intentionally.
context_id: native-storage-pools
tags:
    - installation
    - storage-node
    - 1_9-changes
---

# Native Image Storage Pools

>[!info] Applies to FOG 1.9 and later
>This page covers native server-side provisioning. Additional pools are **NFSv3 only**. The existing NFSv4 pseudo-root stays on the legacy image path. [NFSv4 pool follow-up #3322](https://github.com/FOGProject/fogproject/issues/3322)

## Provision an approved pool

The FOG installer reads enabled pool records for the native node it is running on. It provisions existing approved records. Pool creation, image placement, and conversion of imaging consumers are tracked separately in [FOG issue #3128](https://github.com/FOGProject/fogproject/issues/3128). The node's existing image and FTP/SFTP paths continue to serve its legacy default. External NAS nodes retain their single legacy default, and snapin storage uses its existing path.

1. On the owning node, mount the filesystem at the approved pool path. Prepare the `dev` directory on the same filesystem with the access required by the existing FOG NFS setup.
2. Use `findmnt -rn -o UUID --target` on the pool root and its `dev` directory. Both should report the recorded filesystem UUID. Use the UUID of the filesystem that backs the path, including the system filesystem when that placement is intentional.
3. Rerun the [[install-fog-server|native FOG installer]] on that node. With export rebuilding enabled, it writes a read-only pool root, a writable `dev` export, and the node's Apache or nginx send entry. On a working legacy installation, the legacy NFS setup runs at its normal point.
4. Verify the extra export pair with `exportfs -s` on the owning node. Use an NFSv3 client when checking the additional path.

A failed pool check is reported while the installer continues its other work. If the warning says that extra exports were withdrawn, FOG has set aside its previous managed pool drop-in. Correct the mount or the configuration and run the installer again. A recorded UUID that differs or cannot be read refuses the affected write. A legacy default with no recorded UUID keeps its existing behavior until the installer records one through native registration. [Core implementation and operating procedure](https://github.com/FOGProject/fogproject/pull/3319)

## Administrator-managed NFS exports

With `STORAGE_rebuild_nfs_exports` set to anything other than `yes`, or when using the installer option `--no-exportbuild`, FOG leaves the administrator's NFS files in place. The installer lists the additional roots that need exports. Configure the read-only root and writable `dev` as a pair, retain the established NFS access rules, and use unique export IDs. Keep the existing pseudo-root for legacy NFSv4 clients. If an earlier installation generated a pool drop-in, account for it before adding manual entries for the same paths.

## Capture to a pool

When an image is on an additional pool, FOG captures it to that pool. FOG chooses the pool when the task is created and keeps it until the capture ends. It never uses the default path instead.

FOG creates the capture only when all of these are true:

- The pool is on, and the image is not being moved.
- If the image keeps older generations and the capture goes to a storage node, the node confirms that it can keep them on an additional pool. See [[#Older generations on a pool]].
- The storage node runs a FOG version that supports captures to a pool. Run the installer on the node to update it.
- For a remote node, the storage account can run commands over SSH as well as use SFTP. FOG uses this to check the filesystem UUID.

If the check fails when the upload ends, FOG keeps the upload in the capture folder and does not change the current image.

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
