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

## Review the storage pools

Open the storage node and select **Storage Pools**. The table shows each
pool's path, state, used and free space, image and generation counts,
minimum free space, and the **Default** badge. The path also shows the
recorded filesystem UUID when available.

| Action | Required access |
| --- | --- |
| List pools and their last known state | `storagenode.view` |
| Refresh pool state from the node | `storagenode.edit` |
| Edit minimum free space, enabled state, or default | `storagenode.edit` |
| Add or remove a pool | Full access |

Storage-node site scope applies. The table first shows the last observed
state and its time. With `storagenode.edit`, opening the tab or selecting
**Refresh** requests current state, at most once a minute. A view-only
user sees the recorded state. See
[[management/web/storage-node#Storage Pools|Storage Pools tab controls]].

The overview uses example values. The screenshots show earlier FOG 1.9 layouts.

![[native-storage-pools-light.png|Example storage pool overview in the light theme]]

![[native-storage-pools-dark.png|Example storage pool overview in the dark theme]]

[Storage Pools UI](https://github.com/FOGProject/fogproject/pull/4154) · [Image creation UI](https://github.com/FOGProject/fogproject/pull/4159)

## Add a pool

Mount the filesystem on the owning node. Prepare the image folder and its
writable `dev` directory for the FOG storage account. Open the storage node
and choose **Storage Pools** → **Add storage pool**. Enter the full folder
path and select **Check**. FOG reads the filesystem UUID, free space,
ownership, and export state from the node. **Add** becomes available after
the check passes for the entered path. If FOG identifies a shared
filesystem, verify the layout and select **Use a folder on this disk** if
the shared disk is intentional. Use a separate, non-overlapping folder.

![[native-pools-add-light.png|Add storage pool dialog after a successful folder check, light theme]]

![[native-pools-add-dark.png|Add storage pool dialog after a successful folder check, dark theme]]

If the ownership or `dev` check fails, the dialog names the node's storage
account and can show a preparation command. For example, “This folder has no
usable dev folder” means that the storage account needs to own and be able
to write to `dev`. Run the preparation command as root on the owning node
for a new or empty folder, then select **Check** again.

A newly added pool can show **Not exported** even when its filesystem and
`dev` folder passed the folder check. Apply the NFS export pair on the owning
node, then refresh the tab. **Ready** confirms that FOG recognizes the active
pair and the expected filesystem. If the table shows **Not mounted**, restore
the expected mount and refresh. For administrator-managed exports, check the
live NFS options as well as the configuration file.

In FOG 1.10 and later, FOG attaches a new pool at once when its folder is an
image store that another storage node uses. See
[[management/web/image-stores#When you add a storage pool on a known store|When you add a storage pool on a known store]].

### Overlapping folders

FOG refuses equal or nested storage folders on the same machine, including
folders configured on different storage-node records for that machine.
Use a different path if **Check** reports a conflict. For example:

> The folder /srv/pool/extra overlaps the folder /srv/pool of the storage node node1. One must not be inside the other.

FOG can also discover an overlap after two existing storage-node records
are identified as the same machine. The table adds the overlap message to
the affected row and shows **Not ready** when there is no state such as
**Disabled**, **Unknown**, or **Not mounted** to report first. FOG omits the
other node's name and path if you cannot see that node.

## Edit a pool or change the default

Select one pool row and choose **Edit selected**. Change **Minimum free
space**, **Enabled**, or **Make this the default pool**, then select
**Update**. The path stays fixed. Changing the default affects new
assignments and preserves existing image locations. To clear a pool's
default status, make a different pool the default.

![[native-pools-edit-light.png|Edit storage pool dialog with the default pool option, light theme]]

![[native-pools-edit-dark.png|Edit storage pool dialog with the default pool option, dark theme]]

The **Commands to run on the node** card shows commands to run as root on
the owning node. The installer or the administrator applies export changes
there. The page shows the commands and leaves execution to the administrator.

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

>[!info] Applies to FOG 1.10 and later
>When the folder of a pool is part of an
>[[management/web/image-stores#Minimum free space|image store]], a new minimum
>goes to every pool of that store. A user who cannot see every storage node of
>the store cannot change it.

## Choose a pool for a new image

Open **Images** and start a new image from **Add** or **Create New Image**.
Choose the **Image Storage Group** first. When its master node has more
than one pool, the **Storage pool** field offers the default, **Automatic (most
free space)** and any eligible alternatives. The folder shown before **Image
Path** follows the selection. **Automatic** shows no folder.
Changing the group reloads its pool list and temporarily disables **Create**.
If the list cannot be read, the form says “The storage pools could not be
read. The image goes to the default pool.”

![[native-pools-image-create-light.png|Storage pool selector on the image create form, light theme]]

![[native-pools-image-create-dark.png|Storage pool selector on the image create form, dark theme]]

If a selected pool is disabled before you submit the form, FOG refuses
creation with “This storage pool is turned off.” Other storage nodes choose
their own default pools. The image's **General** tab shows the resolved pool
or explains why its folder is unavailable. See
[[management/web/images#Where a new image goes|Where a new image goes]].

To use another pool later,
[[management/web/images#Move an image to another storage pool|move the image]].
Archived generations stay in the old pool.

![[native-pools-image-general-light.png|Read-only storage pool on the image General tab, light theme]]

![[native-pools-image-general-dark.png|Read-only storage pool on the image General tab, dark theme]]

## Remove an unused pool

Select the pools, choose **Remove selected**, and confirm with **Remove**.
FOG reports each refusal with its pool path. A pool remains in use while an
image, archived generation, active task, or pending delete needs it. For a
queued delete, open **Task Management** → **Queued Path Deletions** to see
its state or cancel it.

![[native-pools-remove-light.png|Remove storage pools confirmation dialog, light theme]]

![[native-pools-remove-dark.png|Remove storage pools confirmation dialog, dark theme]]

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

Switching to manual export management keeps the aliases that FOG already
manages. To retire them, first close files and unmount the pool on its clients.
Follow the retirement steps printed by the installer: withdraw the FOG-owned
exports and alias restoration, unmount each alias's `dev` bind before its root
bind, and remove only the empty FOG-owned alias directories. If a normal
unmount reports that an alias is busy, release its client mounts and retry.
Leave independent administrator exports and their options in place.

### NFSv4 aliases

Pools exported by the native installer can be mounted over NFSv4 at
`/.fog-pools-<pool-id>` under the existing pseudo-root. The root is read-only
and the separate `dev` export is writable. Existing NFSv3 paths remain
available and FOS continues to use NFSv3. Administrator-owned NFS exports do
not automatically get a pool alias. Switching to manual management preserves
existing working aliases.

The installer can run while clients have a pool mounted. A pool that does not
change keeps its alias and its export ID, and its clients keep their mounts.

The empty-directory protection relies on FOG's default `all_squash` export configuration. If the main export is manually configured with `no_root_squash`, a root client can still list the protected fallback directory.

#### Mount the disk of a pool by its UUID

Use `UUID=` for the disk in `/etc/fstab`, not a label or a device name.

- **NFSv4:** FOG checks the UUID before it publishes an alias. A pool whose disk
  is missing, or is another disk, is refused.
- **NFSv3:** the NFS server checks only that a disk is mounted at the path. With
  a label or a device name, clients can read another disk there after a restart.

#### A pool whose disk was missing

When the server starts without the disk, clients cannot mount the pool. The
other pools and the image folder work. NFS starts later, because the server
waits for the disk first, 90 seconds by default.

When the disk is back, restart the server. Or mount the disk and run the
installer again. The pool keeps its export ID.

A client that first mounted the protected fallback while the pool was absent
may still see **Permission denied** after the pool returns. Unmount that pool
on the client and mount it again. Existing mounts of a working pool, and access
through an already mounted `/images` pseudo-root, recover without a remount.

#### Remove or change a pool that a client uses

FOG withdraws the exports at once, but it does not force the unmount. The
installer goes on and shows this message:

```
NFSv4 pool alias /images/.fog-pools-<pool-id> is still busy. Unmount this pool on its NFS clients, then rerun the FOG installer.
```

Do what the message says. If the message comes again, a client can still have
another folder of this server mounted, and the NFS server then keeps the files
of the pool open for it. Unmount all folders of this server on that client and
rerun the installer after the client releases the pool, which can take about two
minutes. If the message comes again, wait and repeat. While the alias is busy,
its export stays withdrawn and its protected fallback cannot serve an empty
directory under FOG's default export options. An uninstall also stops while
an alias is busy, before it removes image data.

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

Older generations of images can stay on the disk of a pool that you remove. See [[management/web/storage-node#Remove a pool|Remove a pool]].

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
destination. On builds with the [replication verification fix](https://github.com/FOGProject/fogproject/pull/4337),
when global image verification is enabled, FOG marks a previously verified
copy as **Pending** before changing its files. This also applies when
automatic image repair (`IMAGEVERIFYREPAIR`) is off.
The **Require Verified** deploy policy skips that copy until
verification succeeds. The **Off** policy does not use verification status
to decide whether the copy can deploy. After the connection recovers, wait
for replication and confirm the destination is **Verified** for the current
generation before deploying from it.
[Replication comparison and retry behavior](https://github.com/FOGProject/fogproject/pull/4252)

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
