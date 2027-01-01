---
title: Image Management
aliases:
    - Image Management
    - 1.6/management/web/images
    - images-versions
description: index page for images
context_id: images
tags:
    - 1_7-changes
    - 1_9-changes
    - in-progress
    - management
    - web-management
    - web-ui
    - images
---

# Image Management

-   Image objects in FOG are the representation of the physical files
    that contain the disk or partition images that are saved on the FOG
    server.

## Images Overview

>[!info]
>Applies to FOG 1.7.0 and later.

**Images** → **Overview** is a summary page for one image at a time. Use it to
see where an image is used and when it last ran.

-   The left list shows the images, with the number of hosts assigned to each.
    Type in the search box to filter the list by name. The list shows up to 200
    images at a time.
-   Click an image to show its summary on the right. The summary refreshes every
    10 seconds.

The page needs the same permission as **List All Images**.

When site scoping is on, the page counts only hosts in your sites. This applies
to the host counts and to the imaging runs.

The summary shows:

| Item | What it shows |
|---|---|
| Hosts Assigned | The hosts whose image this is, pending hosts included. |
| Last Capture | When this image was last captured. `None in the last year` means no capture in the last 366 days. |
| Last Deploy | When this image was last deployed, unicast or multicast. `None in the last year` means no deploy in the last 366 days. |
| Imaging Runs, Last 30 Days | The runs of this image on each day, by kind: Deploy, Capture, Multicast and Other. Hover over a bar to see the date, the total for that day, and the count for each kind. |
| Storage | Each storage group and storage node that serves the image, and whether the image is replicated to the other nodes. |

FOG stores one size per image, measured on the master node. It does not record
what each storage node holds, so every node row shows that one size.

The imaging runs are matched by the image ID that each run recorded, so a run
recorded before an image was renamed still shows. The update to schema 514 fills
in the image ID for older runs from their task or multicast session. A run whose
task is gone, for example because its host was deleted, gets the ID of the image
with the name it recorded. A run whose image no longer exists keeps no image ID.
The summary matches such a run by its recorded image name.

>[!note]
>An image renamed before the update keeps a gap. A run that recorded the old
>name, and whose task is gone, cannot be linked to the image.

### Turn Enabled and Replicate on or off

>[!info]
>Applies to FOG 1.9 and later.

You can change **Enabled** and **Replicate** without the edit page. You need
the edit permission for images (`image.edit`). Without it, you do not see the
buttons.

**For several images:**

1. Open **Images** → **List All Images** and select the images.
2. Press **Enable**, **Disable**, **Replicate on** or **Replicate off** below
   the list. The buttons are off while no image is selected.
   **Disable** is in the menu of **Enable**, and **Replicate off** is in the menu
   of **Replicate on**. Click the arrow of the button to open its menu.

The **Enabled** column, and the **Replicate** column after it, show the result.
The message lists the images that changed and the ones that needed no change.
If FOG cannot change one of the images, the message names it and gives the
reason. The other images are still changed.

**For one image:** open **Images** → **Overview**. The **Storage** card
shows both settings, each with one button that changes it. An
image that uses the WIM file of another image has no **Replicate** button,
because it has no files of its own. For the same reason, you cannot turn
**Replicate** on for it from the list.

**Disable** and **Replicate off** ask first. After either one, no new copy to
the storage nodes starts. A copy that runs now can continue to its end. The
files on the storage nodes stay.

FOG refuses a deploy of a disabled image.

### Choose the primary storage group

>[!info] Applies to FOG 1.9 and later

On the image's **Storage Groups** tab, the **Primary** column of the table marks
the primary group. If no group is set as primary, FOG uses the lowest
associated group. To choose another one:

1. Tick one associated group that is not the primary group.
2. Click **Make primary**.
3. Read the question, then click **Make primary** again.

>[!warning]
>When no group has a newer copy (see [[#Newest copy]]), FOG copies this image
>from the new primary group to the other groups and replaces their files. Make
>sure that the new primary group has the right copy before you confirm.

The checkbox of the primary group is locked while another group is associated.
Make another group primary first, or use **Remove selected**.

A request that names a group that is not associated is refused with
`This storage group is not associated. Nothing was changed.`

### Newest copy

FOG 1.8 and later. On the image's **Storage Groups** tab, a **Newest copy**
badge names the group that holds the newest copy of the image, when that group
is not the primary group. In FOG 1.8, the badge is under the primary group
selector. In FOG 1.9 and later, it is in the **Newest Copy** card below the
Storage Groups table. The card is hidden when there is no newer copy. The image's info
card shows the same group as **Newest copy**. This happens after a host at a site captures the image
to its site's master node. That group sends the image to the primary group's
master. When the primary group holds the same copy, the badge goes away, and
the primary group sends the image to the other groups as before. FOG makes this
change only after the **FOGImageVerify** service has verified the copy on the
master of both groups. While that service is off on one of them, the badge
stays. See
[[management/web/network#Where a capture goes|Where a capture goes]].

While the badge shows, the primary group stays the default for deploys. The
**Storage Sync** page shows the same group in its **Newest Copy** column.

#### When the landing is not confirmed

A capture lands in two steps. FOG moves the upload into the image folder,
then it records the new generation. If the server stops between the two
steps, or the database refuses the second write, FOG cannot tell which copy
is newest. The capture's group then stays the only group that sends the
image, and the primary group does not copy it to the other groups.

FOG shows this state 15 minutes after the capture finished, when no capture
of the image is pending:

- The badge and the info card read **Newest copy: *group* (landing not
  confirmed)**. The **Newest Copy** column on **Storage Sync** shows the same
  text.
- The image replicator log on that group's master names the image, the
  group, and the node in each cycle.

To settle it, check the image folder on the named node. Then, on the
image's **Storage Groups** tab, click one of the two buttons. They show
only to a user with the `image.edit` permission.

| Button | Use it when | What happens |
|---|---|---|
| **Confirm branch copy** | The folder on the node holds the new capture. | That copy is the newest copy. The primary group's copy is replaced by it. Then the primary group sends the image to the other groups as usual. |
| **Use primary copy** | The folder on the node is old or incomplete. | The primary group's copy is the newest copy again. The copy in the branch group is replaced by it. |

Both buttons ask you to confirm first, and both are recorded in the audit
log. To capture the image again also settles it.

### Clickable counts

>[!info]
>Applies to FOG 1.8.x and later.

On **Images** → **Overview**, the **Hosts Assigned** tile is a button. Click it
to open a small dialog that lists the hosts the tile counts, sorted by name.
Each name links to the edit page of the host. The list is read-only and
scrolls. Close the dialog to stay on the page.

A count of 0 is not a button. The tile is a button only when you hold the view
permission for hosts (`host.view`). When site scoping is on, the list shows
only the hosts in your sites.

## Creating Image objects

-   Image objects in FOG are created in the Images section of the FOG
    management portal. In FOG 1.9 and later, to create a new image, open the
    image list and click **Add**. In earlier versions, click on the "New
    Image" button on the left hand menu. An image object requires a name and
    an image file path.

### Image Name and Path

-   **Image Name** is the friendly name used to identify the image
    throughout the FOG UI — when assigning it to hosts, scheduling tasks,
    and in reports. Use something descriptive (for example `win11-lab` or
    `ubuntu-2404-base`).

-   **Image Path** is the folder name, under the storage node's image
    directory (`/images` by default), where the image's files are stored.
    It must be unique. By convention it matches the image name, contains no
    spaces, and is lower-case.

-   **The path follows the name.** On **New Image**, FOG fills the path from
    the name while you type. It stops when you change the path yourself. When
    the path is empty, it follows the name again.

-   **Two images cannot have the same folder.** `win`, `win/`, `/win` and `Win`
    are one folder. The web page, the REST API (error 400) and the CSV import
    (the row fails) all refuse a folder that another image has. A script that
    copies an image over REST must send its own `path`. Images that already
    share a folder still save until you change the path. On `dev-branch` now,
    and in stable with the next release. See
    [[kb/troubleshooting/image-path-already-in-use|The Path Requested Is Already in Use]].

-   **Give each image its own folder.** On `dev-branch` now, and in stable
    with the next release, FOG refuses a path inside or around the folder of
    another image. See
    [[kb/troubleshooting/capture-refused-image-folder-holds-another-image|Capture or Image Path Refused]].

### Where a new image goes

>[!info] Applies to FOG 1.9 and later

When the master node of the storage group has two or more
[[installation/server/native-storage-pools|storage pools]] that a new image can
use, the form has the list **Storage pool**:

| Choice | Where the image goes |
|---|---|
| **Default pool (`<folder>`)** | The default pool of the master node. This is selected when the form opens. |
| **Automatic (most free space)** | The pool with the most free space above its minimum. FOG chooses it when you save the image. |
| A folder | That pool. |

![[image-create-automatic-pool.png|The Create New Image form with the storage pool Automatic (most free space), below the storage group]]

With **Automatic**, the form shows no folder in front of the image path. The
message after the save names the pool:

```
FOG chose the storage pool <folder> on <node>, because it has the most free space above its minimum.
```

[[management/web/storage-node#How FOG chooses a pool for a new image|How FOG chooses a pool for a new image]]
has the rules and an example.

- **The image shows its pool.** The **General** tab names the pool on the master
  node of the primary storage group. If FOG cannot use that pool, the tab gives
  the reason.
- **Automatic chooses once, when you save the image.** It never moves an image
  later. To use another pool later, see
  [[#Move an image to another storage pool|Move an image to another storage pool]].
- **Automatic chooses only on the master node of the storage group.** Other
  storage nodes use their own default pool.
- **FOG reserves no space.** Images that you create together, before their first
  capture, can all go to the same pool.
- **The pool can fill up before the first capture.** If the pool is below its
  minimum when the capture starts, FOG refuses the capture. It does not use
  another pool. Free some space or lower the minimum. For an image with no files,
  you can also delete the image and create it again.

**When FOG cannot choose.** FOG saves no image and shows this message:

```
FOG found no storage pool on <node> that can take a new image now. Choose a storage pool yourself, or ask an administrator to look at the Storage Pools tab of the storage node.
```

FOG must be able to read the storage node. If it cannot, it refuses
**Automatic**. Run the FOG installer on that node, or choose a pool yourself. The
FOG error log has the reason for each pool.

When the message says
`The storage node or its storage pools changed while FOG chose a storage pool. Try again.`,
save the image again.

### Operating System

-   The **Operating System** tells FOG which OS the image contains. Select
    the OS that matches the source machine.

-   FOG uses this setting to apply the right handling during capture and
    deploy (such as filesystem and bootloader fix-ups appropriate to that
    OS). Setting it incorrectly can leave a deployed image unable to boot,
    so make sure it matches the image's actual OS.

### Image Type

-   When creating images you have a few choices in how you want that
    image to 'act'. The possible partition types include:

>[!info]
>
>- Single Disk - Resizable
  >  - Multiple Partition Image - Single Disk (Not Resizable)
  >  - Multiple Partition Image - All Disks (Not Resizable)
   > - Raw Image (Sector By Sector, DD, Slow)

#### Single Disk - Resizable

-   This is the detault choice used by FOG as it works in most cases and
    allows for deployment to smaller size disks as well.

-   It takes a copy of every partition on the disk, and resizes
    partitions that has excessive free space to a smaller size where
    possible.

-   Each resizable partition will go through a "Resizing filesystem" process for each partition that is to be resized.

    -   This process can take some time depending on how severe disk
        fragmentation is.
    -   The partitions that are shrank will be shrunk down to only
        2GB of free space on their partition.
    -   This allows an image taken from a 6TB drive with only 20GB
        of used space to be deployable to a drive with a total
        capacity of 25GB roughly.
    -   When the partitions are laid onto the destination drive, all
        resized partitions are intelligently expanded to utilize the
        entire drive.
    -   On FOS builds with [[lvm-imaging|LVM resize support]], Linux
        LVM setups resize too — the logical volumes inside the
        volume group are shrunk and expanded to fit the target disk,
        so an all-LVM disk (EFI + LVM physical volume) works with
        this image type.

#### Multiple Partition Image - Single Disk (Not Resizable)

-   If you don't need to deploy to a smaller size disk you might
    consider using this image type, as it's less likely to cause an
    issue and image size on the server is still as small as with
    resizable image type.

-   Single Disk will back up all the supported partitions on the first
    disk drive detected by FOG, but the partitions are NOT resized by
    FOG.

-   This means that the image must be restored to a disk of the same or
    larger capacity.

-   It is possible to backup NTFS drives with vendor specific
    'restore' partitions with this type of image.

-   It is possible to capture Linux systems with this type of image given the following criteria

    -   There is a Grub boot loader present.
    -   LVM setups are supported on FOS builds that include
        [[lvm-imaging|per-LV LVM imaging]]; on older FOS builds LVM
        must not be used.
    -   The partitions include **ext2**, **ext3**, **ext4**,
        **reiserfs**, and/or **swap**.
    -   The swap partition should be moved out of the extended
        partition

#### Multiple Partition Image - All Disks (Not Resizable)

>[!danger] Data loss: a deploy can overwrite a data disk of the same size
>When the computer has more disks than the image, FOS uses the exact sizes. If they
>do not decide, the deploy stops before it erases anything. **One risk stays:** a
>data disk with exactly the size of a disk of the image can be overwritten. Name the
>disks by serial number in **Host Primary Disk**, or disconnect the data disk.
>See
>[[kb/how-tos/capture-linux#all-disks-how-fos-chooses-the-disks|How FOS chooses the disks]].
>
>With a FOS older than 2026-12-27, the deploy does not stop in time, so
>disconnect each disk that is not in the image.

-   A disk without partitions, such as a whole-disk LVM disk, is not in the image.
    The capture says so on the screen and in the task log.

-   This is what you should pick when you want all partitions from
    multiple disks to be captured.

-   The partitions are NOT resizable by FOG.

-   If you only wanted a particular partition captured or drive captured in a multi-drive system, you can define the disk or partition you want within a "Single Disk - Resizable" or "Multiple Partition Image - Single Disk (Not Resizable)" type image.

    -   This is done through the host's "General" area, in the
        "Host Primary Disk" field.

#### Raw Image (Sector By Sector, DD, Slow)

>[!warning]
>This should always be the last resort.


-   This takes an absolute exact copy of an entire disk and does not compress the data.

    -   i.e. If you take an image from a 6TB disk, the resultant
        image will be 6TB in size.

-   This image type also takes a **significant** amount of time to
    capture and deploy.

>[!note]
>All of these image types can be deployed using multi-cast or unicast to
>clients


### Partition

-   The **Partition** setting controls how much of the disk this image
    captures and deploys:
    -   **Everything** (the default) — all partitions on the disk.
    -   **Partition Table and MBR only** — just the partition table and
        master boot record, none of the partition contents.
    -   **Partition _N_ only** — a single specific partition (1 through 10).

>[!note] A deploy of one partition writes only that partition
>The partition table, and the types and identifiers of all partitions, stay as
>they are on the disk. A FOS older than 2027-01-01 also wrote the identifiers
>and the types of all partitions from the image. On a disk with another layout
>than the image, Windows can then hide a data partition. Its data is still
>there: set the partition type back, for example with `gdisk`, to see it again.

-   Most images use **Everything**; the other options are for special cases
    where you only need part of a disk.

### Image Manager

FOG comes with two different tools (a.k.a "managers") to create an
image of your disks/partitions: partclone and partimage. In early
versions partimage was the only tool. For historical reasons partimage
is still available but hardly anyone uses it anymore as partclone is the
more active project, supporting newer filesystems like APFS.

FOG 1.3.6 added the feature to compress (Gzip and Zstd) and split image
files as well. This might be useful if images are stored on storage not
able to handle huge files. Using compression will make the image files
smaller but imaging takes longer. Compression is done on the client
machine so depending on the CPU it is wise to use compression or not.
Recent generations of CPUs handle compression more efficienly making it
a great option to save image space and network transfer volume.

### Imaging Engine

>[!info] Applies to FOG 1.9 and later

The **Imaging Engine** field sets how FOG captures and deploys the image. It
has two choices.

- **Partclone** is the default. FOS captures and deploys the image.
- **WIM (WinPE)** captures and deploys the image as a Windows Imaging file.
  WinPE runs the task. See [[wim-imaging|WIM Imaging Through WinPE]].

When you choose **WIM (WinPE)**, the add form hides these fields, because they
do not apply: **Image Type**, **Image Partition**, **Image Manager**,
**Compression** and
[[management/web/images#Remove dead UEFI boot entries|Remove dead UEFI boot entries]].

It shows **WIM Compression** instead. This field sets how much WinPE compresses
the image at the next capture:

| Choice | Effect |
|---|---|
| **None** | No compression. The file is the largest. |
| **Fast (XPRESS)** | Less compression, and a faster capture than **Maximum**. |
| **Maximum (LZX)** | The default. The smallest file and the slowest capture. |

You can change it later on the edit page. The image that you have keeps its
compression until you capture it again.

A WIM image has these limits:

- A WIM image cannot use multicast.
- A save of the image cannot change the engine. The **General** tab shows the
  engine as text. To change it, see
  [[#Change the imaging engine|Change the imaging engine]].

The image folder of a WIM image holds two files: `image.wim` and `image.json`.
The `image.json` file records the sizes that the deploy needs. An image with an
[[management/web/wim-imaging#Import an existing WIM file|imported WIM file]] does
not need `image.json`.

An older FOS never sends `engine=wim`, so the server never gives it a WIM task.

#### Change the imaging engine

You can change the engine of an image between Partclone and WIM. For example,
you chose the wrong engine. You need the permission `image.edit`.

An image without data changes at once. For an image that has data, FOG first
deletes that data. See
[[#Change the engine of an image that has data|Change the engine of an image that has data]].

1. Open the image. On the **General** tab, click **Change engine** next to
   **Imaging Engine**.
2. Read the **Change imaging engine** dialog. FOG first checks the image and the
   storage nodes, and changes nothing yet. If FOG cannot change the engine, the
   dialog lists the reasons.
3. Click **Change engine** in the dialog. The page loads again, and you lose
   unsaved changes.

**The WinPE boot media warning.** A change to **WIM (WinPE)** can show one more
warning. FOG shows it when no complete WinPE boot media is set to
[[management/web/winpe-media#Use for WIM imaging (FOG 1.9)|Use for WIM imaging]].
This warning does not stop the change. The text is:

```
A WIM image needs WinPE boot media, and FOG found no complete one that is set to "Use for WIM imaging". Turn on that setting for one on the WinPE Boot Media page.
```

**The storage node check.** FOG asks each enabled storage node over SSH. Every
one of them must answer, because a node that does not answer can still hold
data of the image. A node that FOG cannot check refuses the change. These are
examples:

- The node does not respond.
- The sign-in to the node fails.
- The `.mntcheck` file is missing. See
  [[kb/troubleshooting/image-delete-waits-no-mntcheck|No .mntcheck on the Node]]
  for what this file does.
- FOG cannot read the folder.

FOG does not find files at an older **Image Path** of the image.

>[!warning] A disabled node is not checked
>FOG does not contact a disabled node, and the dialog names it. Old files of the image can still be there. Delete them before you enable the node again. FOG checks a disabled node that it still deploys from.

**What FOG resets.** The change does these things:

- It resets the image manager, the compression, the WIM compression, the
  recovery partition option, the boot entry cleanup, the sizes and the
  architecture to their defaults.
- It keeps the value of [[#Turn off Fast Startup|Turn off Fast Startup]].
- It revokes the [[#Deploy Image by PIN|boot PINs]] of the image.
- It stops the copies of the image that other FOG servers make now.

The dialog also lists the schedules that cannot run with the new engine. The
schedules stay, and FOG refuses them.

**Until the image has data again.** The **General** tab shows a warning, and:

- FOG refuses every deploy of the image. FOG allows a capture.
- Replication, pulls by storage nodes and pushes to other storage groups leave
  the image out.
- FOG refuses [[#Verify Image|Verify Image]]. The REST API answers 409.

Capture the image to give it data. A WIM image can also get its data from an
[[management/web/wim-imaging#Import an existing WIM file|imported WIM file]]. A
[[remote-fog-servers|pull from another FOG server]] also gives the image data.

The audit log records the change as `image.engine.changed`. The read-only
image field `dataState` is `1` after a change and `0` when the image has data
again. It is `2` while FOG
[[#Change the engine of an image that has data|deletes the data before a change]].

##### Change the engine of an image that has data

FOG cannot convert the files of one engine into the files of the other engine.
So it deletes the files of the image first, and then it changes the engine. You
must capture the image again. You need the permissions `image.edit` and
`image.delete`, and access to the image and to every host that uses it. The
image must not be protected.

>[!warning] You cannot undo this
>The files do not go to Recently Deleted, so you cannot restore them. To keep them, copy the image folder to another place first.

1. Open the image. On the **General** tab, click **Change engine**.
2. Read the dialog. It lists each folder and each archived generation that FOG
   deletes. FOG also deletes the data on an enabled storage node that is not in
   a storage group of the image, when you may see that node. The dialog says so
   beside that folder.
3. Type the name of the image in **Type the name of the image**.
4. Click **Delete files and change engine**. This button stays off until the
   typed name matches.

Without the permission `image.delete`, the dialog does not list the folders.
When the data or the archived generations are the only reasons that stop the
change, it also shows `You also need the permission to delete images.`

**Progress.** The **General** tab then shows a card with the title
**Imaging engine change:** and the two engines. It shows who started the
change, the time of the last change, and one of these steps:

- **Waiting to start**
- **Deleting files**
- **Deleting archived generations**
- **Last check**, which checks that no files came back
- **Stopped**

The card updates every 10 seconds. The change continues when you close the
page. The page loads again when the change is done or canceled. Everyone who
may view the image can see the card.

**While the change runs:**

- Nobody can deploy or capture the image.
- Its boot PINs are revoked, also when you cancel later.
- Do not copy files into the folder of the image. FOG can delete them.

The FOGFileDeleter service deletes the files. If FOG says that it
`was deleting files of this image and has not finished`, start the service if it
is stopped.

**Cancel change** stops the change, and the image keeps its engine. You need the
permission `image.edit`. FOG asks you to confirm in a browser dialog, where the
**Cancel** button keeps the change running. When FOG deleted files already, you
must capture the image again. FOG refuses a cancel while it deletes files. Try
again later.

**Retry** appears when the change stopped, for example because a storage node did
not answer. The card shows the reason. Correct it, click **Retry**, and confirm.
FOG deletes the files that are still in the folders that you confirmed at the
start, also files that came back. Retry needs the same permissions and access
as the start. It refuses when the data is now on a storage node that you
cannot see.

**What FOG does not delete:**

- Files at an older **Image Path** of the image.
- Copies on [[remote-fog-servers|Remote FOG servers]].
- Files on a disabled storage node. The dialog names the node. Delete the files
  before you enable the node again. FOG deletes the archived generations on that
  node when you enable it.

The audit log gets an entry when the change starts, on each retry and on a
cancel.

The REST API can also start, read, retry and cancel this change. See
[[#Change the engine through the REST API|Change the engine through the REST API]].

##### Change the engine through the REST API

A `PUT` or `PATCH` that names another engine gets a 400. To change the engine,
preview the change first. Then send the change. The REST API does the same check
as the button. Both requests need the permission `image.edit`, because the
preview and the change open an SSH session to the storage nodes. A change that
[[#Delete the data through the REST API|deletes the data]] needs more.

| API | Preview | Change |
|---|---|---|
| [[kb/integrations/api-v1\|Version 1]] and unversioned | `GET /image/{id}/engine` | `POST /image/{id}/engine` |
| [[kb/integrations/api-v2\|Version 2]] | `POST /images/{id}/actions/preview-engine` | `POST /images/{id}/actions/change-engine` |

The preview changes nothing. It answers 200 even when FOG cannot change the
engine. Its answer has these fields:

| Field | Meaning |
|---|---|
| `from`, `to` | The engine now, and the engine after the change: `partclone` or `wim` |
| `allowed` | `true` when the change can run. When `hasData` is `true`, the change also needs `deleteData` |
| `token` | The state that the preview saw. Send it with the change. It is empty when `allowed` is `false` |
| `refusals` | Every reason that stops the change, each with a `code` and a `text`. A client must accept a `code` that it does not know |
| `warnings` | What to check before the next capture. A warning stops nothing |
| `schedules` | The names of the active schedules that cannot run with the new engine |
| `notChecked` | The disabled storage nodes that FOG did not check. A node that you may not see has no name |
| `hasData` | `true` when the image has files or archived generations, also when the files are on a storage node that you cannot see |
| `willDelete` | The folders that a change with `deleteData` deletes. Each one has `node`, the name of the storage node, `folder`, the full path on it, and `outside`, which is `true` when the node is in no storage group of the image |
| `generations` | The numbers of the archived generations that a change with `deleteData` deletes |
| `job` | [[#Read the progress\|The change that deletes the data now]], or `null` |

`willDelete` and `generations` are empty without the permission `image.delete`,
and while `job` is not `null`. Without `image.delete`, an image with data gets a
refusal. An image with data on a storage node that you cannot see is also
refused.

For an image without data, the change needs two fields: `engine`, the new
engine, and `token`, from the preview. The answer is a 200. It has `engine`,
`from` and `generation`, the new generation of the image. Send an
[[kb/integrations/api-write-safety#Idempotency-Key|Idempotency-Key]] with the
change to make a retry safe.

This example changes image 7, which has no data, to `wim` with version 1. After
the first request, set `ENGINE_TOKEN` to the `token` from its answer. Then send
the second request.

```bash
curl -sS --fail-with-body -H "Authorization: Bearer $FOG_TOKEN" \
  "https://fog.example.com/fog/api/v1/image/7/engine"

curl -sS --fail-with-body -H "Authorization: Bearer $FOG_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"engine":"wim","token":"'"$ENGINE_TOKEN"'"}' \
  "https://fog.example.com/fog/api/v1/image/7/engine"
```

This example does the same with version 2:

```bash
curl -sS --fail-with-body -X POST -H "Authorization: Bearer $FOG_TOKEN" \
  "https://fog.example.com/fog/api/v2/images/7/actions/preview-engine"

curl -sS --fail-with-body -H "Authorization: Bearer $FOG_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"engine":"wim","token":"'"$ENGINE_TOKEN"'"}' \
  "https://fog.example.com/fog/api/v2/images/7/actions/change-engine"
```

These answers report a problem:

| Answer | When |
|---|---|
| 400 | Version 1 and unversioned: `engine` or `token` is missing or is not text, or `deleteData` is not `true` or `false`. Or FOG does not know the engine that you name |
| 422 | Version 2: a field of the change is missing or wrong |
| 404 | The image does not exist. Version 1 and version 2 also answer 404 for an image outside your sites |
| 403 | Unversioned: the image is outside your sites |
| 403 | A change with `deleteData`, or a retry: you do not have `image.edit` and `image.delete` |
| 409 | The change: the image has data and `deleteData` is not `true`, or it has no data and `deleteData` is `true`. Or it is in use, or it already has this engine. Or the image or a storage node changed after the preview. Or `deleteData` is `true` and a host outside your sites uses the image. Nothing changed. Version 1 puts every reason in `error` |
| 409 | A retry: the change is not stopped or is not there. Or a host outside your sites uses the image. Or the image has data on a storage node that you cannot see |
| 409 | A cancel: a delete runs at this moment, or there is no change |
| 409 | The preview: this version of FOG does not know the engine of the image |

###### Delete the data through the REST API

For an image with data, add `"deleteData": true` to the change. FOG deletes the
folders in `willDelete` and the archived generations in `generations`. Then it
changes the engine.

>[!warning] You cannot undo this
>The preview lists what FOG deletes in `willDelete` and `generations`. Read both before you send the change.

The change needs the permissions `image.edit` and `image.delete`, and every host
that uses the image must be in your sites. Send `deleteData` only when `hasData`
is `true`. The answer is a 202 with `job`. The change is not done yet.

| Action | Version 1 and unversioned | Version 2 | Answer | Permission |
|---|---|---|---|---|
| Read the progress | `GET /image/{id}/engine` | `POST /images/{id}/actions/preview-engine` | 200, with `job` | `image.edit` |
| Start the delete | `POST /image/{id}/engine` | `POST /images/{id}/actions/change-engine` | 202, with `job` | `image.edit` and `image.delete` |
| Retry | `POST /image/{id}/engine/retry` | `POST /images/{id}/actions/retry-engine-change` | 202, with `job` | `image.edit` and `image.delete` |
| Cancel | `POST /image/{id}/engine/cancel` | `POST /images/{id}/actions/cancel-engine-change` | 200, with `state` and `deleted` | `image.edit` |

An [[kb/integrations/api-write-safety#Idempotency-Key|Idempotency-Key]] also
works with the retry and the cancel. While `dataState` is `2`, a delete of the
image answers 409, and nothing is deleted.

###### Read the progress

Send the preview again. While the change runs, FOG asks no storage node.
`allowed` is `false` and `token` is empty. `warnings`, `schedules` and
`notChecked` are empty too. `job` has these fields:

| Field | Meaning |
|---|---|
| `from`, `to` | The engine now, and the engine after the change |
| `state` | `queued`, `files`, `archives`, `settling` or `failed`. A client must accept a state that it does not know |
| `started` | `true` when FOG started to delete, so files can be gone |
| `message` | What FOG does now, or why it waits or stopped |
| `needsHelp` | `true` when the change stopped. Retry it or cancel it |
| `createdBy` | The user who started the change |
| `created`, `updated` | When the change started, and when FOG last changed it |
| `canRetry`, `canCancel` | Whether a retry or a cancel can run now |

The two versions send some values in different forms:

| Value | Version 1 and unversioned | Version 2 |
|---|---|---|
| `created`, `updated` | `Y-m-d H:i:s`, in the server storage zone | A date and time in UTC, with `Z` |
| `createdBy`, `created` or `updated` that FOG does not have | Empty text | `null` |

When the change is done or canceled, `job` is `null` again.

###### Retry or cancel through the REST API

A retry and a cancel need no body. A retry works as **Retry** on the page does:
FOG deletes the files that are still in the folders that were confirmed at the
start, also files that came back. Then it changes the engine.

A cancel stops the change, and the image keeps its engine. Its answer has
`state`, the new `dataState` of the image, and `deleted`, which is `true` when
files can be gone.

###### Examples

Both examples delete the data of image 7 and change it to `wim`. Run one command
at a time. After the preview, set `ENGINE_TOKEN` to the `token` from its answer.

Version 1:

```bash
url="https://fog.example.com/fog/api/v1/image/7/engine"
auth="Authorization: Bearer $FOG_TOKEN"

# Preview. Read willDelete and generations.
curl -sS --fail-with-body -H "$auth" "$url"

# Delete the data and change the engine. The answer is a 202 with the job.
curl -sS --fail-with-body -H "$auth" -H 'Content-Type: application/json' \
  -d '{"engine":"wim","token":"'"$ENGINE_TOKEN"'","deleteData":true}' "$url"

# Read the progress in job.
curl -sS --fail-with-body -H "$auth" "$url"

# Retry, only when job.canRetry is true.
curl -sS --fail-with-body -X POST -H "$auth" "$url/retry"

# Or cancel, only when job.canCancel is true.
curl -sS --fail-with-body -X POST -H "$auth" "$url/cancel"
```

Version 2:

```bash
url="https://fog.example.com/fog/api/v2/images/7/actions"
auth="Authorization: Bearer $FOG_TOKEN"

# Preview. Read willDelete and generations.
curl -sS --fail-with-body -X POST -H "$auth" "$url/preview-engine"

# Delete the data and change the engine. The answer is a 202 with the job.
curl -sS --fail-with-body -H "$auth" -H 'Content-Type: application/json' \
  -d '{"engine":"wim","token":"'"$ENGINE_TOKEN"'","deleteData":true}' "$url/change-engine"

# Read the progress in job.
curl -sS --fail-with-body -X POST -H "$auth" "$url/preview-engine"

# Retry, only when job.canRetry is true.
curl -sS --fail-with-body -X POST -H "$auth" "$url/retry-engine-change"

# Or cancel, only when job.canCancel is true.
curl -sS --fail-with-body -X POST -H "$auth" "$url/cancel-engine-change"
```

### Turn off Fast Startup

>[!info] Applies to FOG 1.9 and later

A deploy can turn off Fast Startup in the deployed Windows, so a shutdown there
is a full shutdown. The **Turn off Fast Startup** box is on the create page, the
create dialog and the edit page, for both imaging engines. It is off by default.

![[image-turn-off-fast-startup.png|The General tab of an image, with the Turn off Fast Startup checkbox between Imaging Engine and Image Manager]]
*The box on the **General** tab of an image, not checked.*

The option affects Windows images only. It changes the deployed computer, not
the image and not the source computer.

For a Partclone image with the box checked, FOG sends FOS the kernel argument
`faststartupoff=1` with a deploy task, a multicast deploy and a deploy without a
task. A capture sends nothing.

>[!warning] Capture the image after a full shutdown
>When the image was captured after a Fast Startup shutdown, Windows can turn Fast
>Startup on again at its first start. FOS warns about it. See
>[[kb/troubleshooting/capture-fast-startup-windows-cache|Capture of a Windows That Used Fast Startup]].

A WIM image uses WinPE instead. See
[[management/web/wim-imaging#Turn off Fast Startup|Turn off Fast Startup]] on
the WIM imaging page.

### Remove dead UEFI boot entries

>[!info] Applies to FOG 1.9 and later

A deploy can leave UEFI boot entries that point to a partition or a boot file
that is gone. The **Remove dead UEFI boot entries** option tells FOS to remove
these entries after a deploy of the image. It is off by default. You can set it
when you create the image or on the edit page.

An older version of the image that you restore as a new image, and an image that
you pick from another FOG server, keep the choice of their source.

Choose **Remove dead UEFI boot entries** for the conservative cleanup:

- This deploy removed its partition.
- Its boot file is missing from the disk.

With this choice, FOS keeps every other entry. For example, an entry that an earlier deploy left
for a partition that is gone stays. FOS has no proof that such an entry is dead,
because the partition was not on the disk before this deploy.

Choose **Also remove disconnected disk entries** to include known
Windows Boot Manager, shim and GRUB entries whose short GPT path references
a partition on none of the disks FOS detects. This includes a system on a disk
that is unplugged during the deploy. Its firmware entry may need to be recreated
after reconnecting the disk. Use the conservative choice when those entries
must remain available.

Some entries always stay. Examples are a USB or network entry, a firmware entry
and the entry that started the host this time. FOS also removes nothing if no
entry that can start would remain in the boot order.

FOS checks the entries only after a deploy of the whole image. It does nothing
on a host that starts in BIOS mode. A WIM image does not have this option,
because FOS never deploys a WIM image.

The task log shows each entry that FOS checked, and why FOS kept or removed it.
See [[uefi-boot-entry-cleanup|Dead UEFI boot entry cleanup]] for the lines and
for every reason to keep an entry.

A FOS version with conservative cleanup and without the newer option runs
conservative cleanup for either enabled choice. Versions without UEFI cleanup
deploy as before.

## Disks and Partitions

The **Information** tab of an image starts with the **Disks and Partitions**
card. It shows what the image holds, as the last capture reported it. The data
comes from the captured computer itself, and the card says so under the table:
`The computer reported this at the capture.` It needs FOS 20261227-171200 or later.

![[image-partitions-windows-bitlocker.png|Disks and Partitions card of a Windows 11 image: partition 3 is ntfs with BitLocker, copied as used blocks, can be resized, and its stored data is not encrypted]]
*A Windows 11 with automatic BitLocker. The stored data of drive C: is not encrypted.*

![[image-partitions-linux-luks.png|Disks and Partitions card of an encrypted Linux image: partition 3 is an LVM2_member with LUKS, copied as used blocks, and its stored data is not encrypted]]
*An encrypted Linux with LVM. Someone typed the passphrase at the capture.*

The table has a heading row for each disk, such as **Disk 1** with its size in
parentheses. Under it is one row for each partition of that disk, in the order
of the partition numbers. A disk without any shows **No partitions**.

| Column | What it shows |
|---|---|
| **Partition** | The partition number. |
| **Size** | The size of the partition. |
| **File System** | The file system on the partition. An LVM partition shows **LVM**. |
| **Encryption** | **BitLocker**, **LUKS**, **None** or **Unknown**. |
| **Capture** | How the partition was copied. See the list below. |
| **Can Be Resized** | **Yes** or **No**. |
| **Stored Data Encrypted** | Whether the stored data is encrypted: **Yes** or **No**. |

The **Capture** column shows one of four capture methods:

- **Used blocks**
- **Raw copy**
- **Used blocks and raw copy**
- **UUID only**

When FOS sends a reason, the card shows it in muted text under the capture
method. Under **Raw copy**, the reason tells you why the partition was copied
raw.

A small partition without a file system shows **Unknown** and **Raw copy**. This is
normal. Examples are the Microsoft reserved partition (16 MiB) of Windows and a BIOS
boot partition of Linux.

A value that the report does not have shows **Not known**. When the image has
no report at all, the card shows this line in place of the table:

`Not known — FOG records this at the next capture, with a FOS version that sends it.`

It stays until you capture the image again with a FOS version that sends the
report. A report from an earlier capture does not count after a newer one. If
the newer capture sent no report, the card shows the same line.

A WIM image has no **Disks and Partitions** card. An edition image of a WIM
file has no card either.

## Adding Existing Image objects

-   To restore an image to the FOG database:

    -   Create a new Image definition through the management browser
    -   Specify image name (SampleXPImage)
    -   Specify storage group (default)
    -   Specify image file path (SampleXPImage)
    -   Specify image type
    -   Log into the box hosting FOG, and move/rename your image to
        match browser input
    -   Create hierarchy if necessary. FOG, by default, puts images
        in /images/, so for the above example, you would need to
        create a folder structure like so: /images/SampleXPImage
    -   Drop your image file into the folder (be sure it's named
        the same as image name above)

## Deploy Image by PIN

>[!info]
>Applies to FOG 1.7 and later.

A boot PIN lets a technician deploy one image at the iPXE boot menu without a
username and password. An administrator requests the PIN for the image. The
technician types only the PIN.

One PIN is for one image. It works for any number of hosts until it expires or
an administrator revokes it. The deploy does not change the assigned image of
the host. The task carries the image of the PIN, and the host keeps its own
assigned image.

### Request a PIN

You need the `task.task` permission and the **Deploy** task type. See
[[roles|Roles & Permissions]]. The image must be enabled. FOG refuses a PIN for
a disabled image.

1. Go to **Image Management** and open the image.
2. Open the **Boot PIN** tab. The tab shows only for a user with the
   `task.task` permission.
3. Click **Request PIN**. A window opens.
4. Optional: set how long the PIN works. See [[#PIN lifetime|PIN lifetime]].
5. Optional: tick **Unattended deploy: skip the image confirmation**. See
   [[#Unattended deploy|Unattended deploy]].
6. Click **Request PIN** in the window.
7. Read the PIN and its expiry time. Give the PIN to the technician.

FOG checks the PIN against a SHA-256 hash. FOG also keeps an encrypted copy of
an image PIN, so a user with the `bootpin.reveal` permission can show it again.
See [[#Show a PIN again|Show a PIN again]].

#### PIN lifetime

>[!info] FOG 1.7.0 and later
>The lifetime in human units needs FOG 1.7.0 or later (FOGProject/fogproject#2644).

The window has a **Lifetime** number and a unit list. The units are **Minutes**,
**Hours**, **Days**, **Weeks**, **Months**, and **Years**. The default unit is
**Minutes**. A month and a year follow the calendar: FOG adds them to the
current date and keeps the time of day. If the day does not exist in the target
month, FOG uses the last day of that month.

The window shows two help lines in human units, for example **Default: 1 hour**
and **Maximum: 1 day**. `FOG_BOOT_PIN_MINUTES` sets the default.
`FOG_BOOT_PIN_MAX_MINUTES` sets the maximum. FOG disables a unit that is longer
than the maximum. On a default install, **Weeks**, **Months**, and **Years** are
disabled.

To set an exact end time, fill in **Expires at**. This field is optional. It
replaces **Lifetime** and the unit list, and FOG disables both while it has a
value. The time is the clock of your computer.

A preview line shows the result before you click **Request PIN**, for example
`2880 min (48 h) · expires 2026-12-11 10:54 (this computer's clock)`. With both
fields empty, it shows **Default lifetime: 1 hour**.

The window shows an error, disables **Request PIN**, and sends nothing in these
cases:

| Case | Message |
|---|---|
| **Expires at** is not later than now | `Expires at must be later than now.` |
| The lifetime is under 1 minute, or the number is not valid | `A PIN must work for at least 1 minute.` |
| The lifetime is over the maximum | `That is longer than the maximum of <maximum>.` |

With both fields empty, the PIN expires after `FOG_BOOT_PIN_MINUTES` minutes.
The window shows the expiry time after FOG issues the PIN.

#### Unattended deploy

>[!info] FOG 1.7.0 and later
>The unattended PIN needs FOG 1.7.0 or later (FOGProject/fogproject#2646). It needs schema step 547. The web updater runs the step.

By default, the technician sees a confirm screen after the PIN. For a classroom
or a lab, you can skip it. Tick **Unattended deploy: skip the image
confirmation**. The box is off by default. The help line says: `The deploy
starts as soon as the PIN is entered. The disk checks still run.`

When you tick the box, a warning shows: `Any computer that boots this PIN is
erased and deployed with no confirmation, until <date>.` The date is the expiry
time of the PIN. The warning does not stop you, and FOG sets no limit on the
lifetime. A long lifetime gives more time to guess the PIN. The wrong-PIN
lockout still applies.

An unattended PIN skips the confirm screen only. It keeps every other check:

- The account that requested the PIN must still hold the `task.task`
  permission and the **Deploy** task type.
- The image checks still run. The image must be enabled, and the image checks
  that apply to a normal PIN apply here.
- The site check of the host still runs. See [[#Site of the host|Site of the host]].

A multicast session PIN has no unattended mode. The audit entries
`bootpin.issued` and `bootpin.used` add `unattended=1` for an unattended PIN.
**Imaging → Boot → Boot PINs** shows the mode of each PIN in the **Mode**
column.

#### How a deploy with a PIN ended

>[!info] Applies to FOG 1.9 and later

Each confirmed image PIN writes one `bootpin.used` entry. The entry says how the
deploy ended.

| Outcome | Text of the entry | Meaning |
|---|---|---|
| `allowed` | `matched, deploy requested by host` | FOG checks the deploy. |
| `allowed` | `used to deploy by host` | FOG started the deploy. |
| `denied` | `matched but the deploy was refused`, and the reason | FOG refused the deploy. For example, no storage node has a verified copy. |
| `failed` | `matched but the deploy failed` | A server fault stopped the deploy. |

In FOG 1.8 and earlier, the entry says `used to deploy by host` also when FOG
refused the deploy after the PIN.

### Use the PIN at the boot menu

1. At the iPXE boot menu, choose **Deploy Image by PIN**.
2. Type the PIN at the prompt.
3. Read the confirm screen. It shows the **Image**, the **OS**, and the action
   **After the deploy** (Reboot or Shutdown).
4. Choose **Deploy** to start the task. Choose **Back** to return to the boot
   menu.

An unattended PIN has no confirm screen. The deploy starts after step 2.

The task is owned by the administrator who requested the PIN.

### Site of the host

>[!info] FOG 1.7.0 and later
>The site check needs FOG 1.7.0 or later (FOGProject/fogproject#2641).

A boot PIN also checks the site of the host. FOG refuses a registered host that
is outside the sites of the account that requested the PIN. The boot menu shows
`This host is not in a site this account manages.`

This applies to an image PIN used at the menu and to an unattended image PIN.
The refusal does not count as a wrong PIN. The PIN stays usable on other hosts.
FOG does not refuse a pending or unregistered host for its site. See
[[management/fos/using-fog-boot-menu#Site scope of the console login|Site scope of the console login]].

### When a PIN stops working

FOG checks the PIN when the technician types it, and again when the technician
chooses **Deploy**. A PIN stops working when any of these happens:

- It expires.
- An administrator revokes it.
- The image is deleted or disabled.
- The administrator who requested it loses the `task.task` permission or the
  **Deploy** task type.
- The account of that administrator is deleted.

If FOG refuses a right PIN because the image is gone, the boot menu shows
`That image is no longer available.`

When an image is deleted, FOG also revokes its PINs. **Boot PINs** shows them
as revoked, and the audit log records each one with `image deleted`.

A PIN belongs to the image, not to the captured files. When you capture a new
version into the same image, the PIN keeps working and keeps its expiry, and
it deploys the latest capture. A new image with the same name and path is a
different image, so the old PIN does not work for it.

### Lockout

A wrong PIN counts toward the same lockout as a wrong multicast session PIN.
The two kinds of PIN share one budget:

| Limit | What happens |
|---|---|
| 5 wrong PINs from one IP address in 5 minutes | That IP address is locked for 5 minutes |
| 5 wrong PINs from one MAC address in 5 minutes | That MAC address is locked for 5 minutes |
| 50 wrong PINs on the whole server in 5 minutes | PIN entry is paused for every client for 5 minutes |

A PIN that is right but refused does not count as a wrong PIN. See
[[management/web/multicast#Lockout|Lockout]] for more.

### Show a PIN again

You need the `bootpin.reveal` permission. A role with full access (`*`) has it.
You can give it to other roles. See [[roles|Roles & Permissions]].

1. Go to **Imaging → Boot → Boot PINs**. In FOG 1.8.0 and earlier, go to **FOG Configuration → Boot PINs**.
2. Select the image PIN, then click **Reveal PIN** below the list on the left.
3. Read the PIN in the window.

FOG shows a PIN again only when all of these are true:

- The PIN is for an image. A multicast session PIN is stored only as a hash,
  so FOG cannot show it again.
- The PIN is active. FOG does not show an expired or revoked PIN. When you
  revoke a PIN, FOG erases its encrypted copy.
- FOG kept a copy. It keeps one only for a PIN requested after the update that
  added Reveal. An older PIN shows **Not recoverable**. Revoke it and request a
  new PIN.

The audit log records each reveal as `bootpin.revealed`. The row names the PIN
and the user. It never holds the PIN itself.

The key is `secrets/bootpin.key` in the FOG PKI directory (`/etc/fog/pki` by
default). The installer creates it and never replaces it. If you delete or
replace the key, FOG cannot show any PIN that it encrypted with the old key.
Those PINs still work at the boot menu.

>[!warning] Back up the key with the database
>The database holds only the encrypted copies. A database backup without the
>key cannot reveal a PIN. That is deliberate, so a leaked backup gives away no
>PINs. But it means:
>
>- Back up `bootpin.key` too, and keep that copy apart from the database
>  backup.
>- When you move FOG to a new server, copy `bootpin.key` to the same path on
>  the new server before you run the installer. Keep its owner and mode
>  (`0640`, owner `root`, group the web server user). If the file is not
>  there, the installer creates a new key, and every PIN issued before the move
>  shows **Not recoverable**.

### Revoke a PIN

Go to **Imaging → Boot → Boot PINs**. Select the PINs. Click **Revoke
selected**, then confirm. See
[[management/web/config#Boot PINs|Boot PINs]]. You can also revoke with the
API. See [[kb/integrations/api-v1#Boot PINs|Boot PINs in the API page]].

## Integrity verification

>[!info]
>Applies to FOG 1.7.0 and later.

FOG can check that the image files on each storage node are the files that
were captured. The check does not change any file.

### Generations and manifests

- A **generation** counts the captures of an image. Each capture that lands
  on the server adds 1. An image captured before this feature has generation 0.
- A **manifest** is the list of the files of one generation. For each file it
  holds the path, the size, and the SHA-256 checksum. The master node of the
  group that holds the newest copy records the manifest after a capture. That
  is the primary storage group unless a branch took the capture (FOG 1.8; see
  [[management/web/network#Where a capture goes|Where a capture goes]]). The
  manifest is the reference. Every other node compares its files with it.

A new capture makes the older manifest and the older results out of date.

### The FOGImageVerify service

**FOGImageVerify** runs on every storage node, master or not. It does these
things:

- It does a full pass every `IMAGEVERIFYSLEEPTIME` seconds. The default is
  3600. In a pass it hashes every file of every enabled image that belongs to
  the node's storage group. It reads a file again only when the size or a
  time stamp of the file changes.
- It checks for a Verify Image request every 60 seconds. A request does not
  wait for the next full pass. During a full pass, FOG looks for a request
  after each image (`dev-branch` after 2026-12-28; before, a request
  waited for the end of the pass).
- It checks a new capture within about a minute, on the node that has it. Before
  that version, it did so only when the node serves images over HTTPS or
  `IMAGEVERIFYREPAIR` is on. Otherwise the check came with the next full pass.
- It skips an image that has a capture queued or running. It does not hash a
  file that is less than 60 seconds old, because the file may still be in
  writing.

The first pass reads every image in full once. Expect a long first pass and
high disk use on a server with many images. Later passes read only the files
that changed.

The log file is `/opt/fog/log/fogimageverify.log`. Find the settings in
**FOG Configuration → FOG Settings**:

| Setting | Category | Default |
|---|---|---|
| `IMAGEVERIFYGLOBALENABLED` | FOG Linux Service Enabled | enabled |
| `IMAGEVERIFYSLEEPTIME` | FOG Linux Service Sleep Times | 3600 seconds |
| `IMAGEVERIFYLOGFILENAME` | FOG Linux Service Logs | `fogimageverify.log` |
| `IMAGEVERIFYDEVICEOUTPUT` | FOG Linux Service TTY Output | `/dev/tty7` |

### Old files of a failed capture (FOG 1.9)

When a capture over HTTPS fails, its files stay in `dev-https/<MAC>` in the
image store. The FOGImageVerify service looks for them once a day. It deletes
the files of a computer when both are true:

- nothing in the folder changed for 7 days;
- no capture of that computer is queued or running.

The 7 days count from the last change in the folder, not from the upgrade to
FOG 1.9. So files that are already older go when the service starts after the
upgrade. To keep them, copy them to another folder before you upgrade.

It writes one line in its log for each folder that it deletes. A folder that
holds anything other than regular files stays, and the log says so.

The service does not delete these files while image verification is turned off
(`IMAGEVERIFYGLOBALENABLED`). It never touches `dev/<MAC>`, the folder of a
capture over NFS.

### The states

| State | Meaning |
|---|---|
| Not Verified | The node has no result for the image. There is no manifest yet, or the service has not checked the node yet. |
| Pending | A Verify Image request is open, or the replicator replaced files of this copy, or is about to. The service has not answered yet. See [Repair from a verified copy](#repair-from-a-verified-copy). |
| Pulling | A pull from a remote server or a storage node is moving the files of this copy into place. See [Pulling images from another FOG server](#pulling-images-from-another-fog-server). |
| Verified | Every file of the node matches the manifest of the current generation. |
| Stale | The result is Verified or Failed, but for an older generation. The image was captured again after that check. |
| Failed | A file is missing, has a different size, has a different checksum, or is not in the manifest. |
| Unavailable | The service could not hash one or more files. They are unreadable or still being written. No result is better than a wrong one. |
| Expired | The copy is Verified, but its bytes were last fully read more than `IMAGEVERIFYVALIDDAYS` days ago. The state shows in the warning color. See [Validity period](#validity-period). |

### See the results

Open the image and click the **Integrity** tab. The table has one row for each
storage node. You can search and sort the table. Click **Refresh** to read the
list again. If FOG cannot read the list, the table says
`The list could not be read. Click Refresh to try again.`

| Column | Meaning |
|---|---|
| Storage Node, Storage Group | The node and its group. |
| State | One of the states above. |
| Generation | The generation that the node was checked at. |
| Last Attempt, Last Success | The time of the last check, and of the last check that passed. |
| Last Full Read | The time FOG last read every byte of the copy. See [Scheduled full re-read](#scheduled-full-re-read). |
| Duration | How long the last check took, in seconds. |
| Problems | For a Failed row: each file and its problem, **Missing**, **Size differs**, **Checksum differs**, or **Extra file**. The list shows the first 200 problems and says how many there are in all. |

**Images Overview** has an **Integrity** column in its **Storage** table. It
shows the same state for each node.

The **Image Integrity** list in **Reports** shows these rows for every image at
once. See [[management/web/reports#The Image Integrity list|Report Management]].

### A storage pool that is turned off

>[!info] Applies to FOG 1.9 and later

FOG does not copy an image to a
[[management/web/storage-node#Storage Pools|storage pool]] that is turned
off. The row of the storage node on the **Integrity** tab says so when both of
these are true:

- The pool that is selected for the image on that node is turned off.
- The node has no verified or expired copy of the current generation.

The row shows `The storage pool <path> is turned off.`, where `<path>` is the
path of the pool. A user who may not see the storage node reads
`The storage pool of the image is turned off.` instead.

This text takes the place of a recorded wait or refusal for that node, such as
the lines that the next section describes.

Turn on the pool. The text goes away the next time the tab reads the list.

The tab does not show this text in these cases:

- the node is an external storage node, or is turned off;
- the node is the master of the storage group that sends the image;
- the image is being moved, is not enabled, or is not set to replicate.

The **Background Operations** tab
[[management/web/storage-sync#A storage pool that is turned off|shows the same wait]]
as **Waiting to copy**.

### A storage pool that waits for the newest copy

>[!info] Applies to FOG 1.9 and later

Before FOG replaces an image in an
[[installation/server/native-storage-pools|extra storage pool]] of another
storage node, that node must confirm every file of the image that it has. While
one file is not confirmed, FOG deletes nothing and copies nothing of this image
there, also when a different file has another size. So the older copy stays
whole. When every file is confirmed, one cycle of the replicator sends all the
files that changed.

A pool that has no file of the image yet gets the whole image at once.

While FOG waits, the replicator log says
`the copy on <node> is not confirmed: <reason>`. If the wait does not end,
check these two causes:

- **FOGImageVerify does not run on the receiving node.** The pool gets no new
  version of an image that it already has. Start the
  [[management/web/images#The FOGImageVerify service|FOGImageVerify service]] on that node.
- **The sending node, or its storage account, cannot read a changed file.**
  Correct the owner or the mode of the file. When only the storage account
  cannot read it, the log names the file:
  `the storage account cannot read <file> on this node`.

>[!warning]
>Computers can still get the older copy from that storage node. Do not count on
>that node to give the newest capture until the wait is gone. To find the cause,
>see [[#The reasons|the reasons]].

>[!warning]
>A copy that stops halfway, or an old file that the storage node does not
>delete, can still leave the pool with files of two versions. A deploy from
>that pool can then use both.

FOG shows the wait in two places:

- **The Integrity tab.** From the first time the replicator reports the wait,
  the row of that storage node shows
  `Waits for the newest copy since <time>: <reason>`.
- **A banner above every page.** It shows when an image has waited 4 hours or
  more. See [[management/web/dashboard#Notices|Notices]]. Its title is
  `1 image has no newest copy in a storage pool`, or
  `N images have no newest copy in a storage pool`. A line below the title
  names the image that has waited longest, as a link to its page. The text
  gives the storage node and the reason:
  `On storage node <node>: <reason>. Computers can still get the older copy from there.`
  **Open the image** goes to that image.

You need the `image.view` permission to see the banner. It counts and names
only the images, storage groups and storage nodes that you may see.

FOG also shows the wait for a copy that was marked **Verified**, when one of its
files is now different and FOG cannot replace it yet.

Both go away when FOG no longer waits, or when the last report
of the wait is 24 hours old. The replicator renews the reason and the time of
the last report at most once an hour, so the reason shown can be out of date.

#### A copy with problems that FOG may not replace

*FOG 1.9 and later.*

A check can find problems in a copy, and FOG can also be stopped from replacing
that copy. An example is an image in **Recently Deleted** that still uses the
same folder. The row on the **Integrity** tab then keeps the result of the check
and its problems, and shows below it:

`Not copied to this storage node since <time>: <reason>`

Do what the reason says. The line goes away when nothing stops the copy any more,
when a check finds no problems, or when the image is captured again. The problems
stay until a check finds none.

#### The reasons

In these texts, `this node` and `this server` mean the one that sends the
image. `the target` is the storage node that must confirm the files. That is
also true in the banner, where the reason follows the name of the target node.

| Reason | What it means |
|---|---|
| `the target has no TLS pin` | The target has no valid [[management/web/storage-node#The TLS pin of a node\|TLS pin]]. |
| `this node is not registered by an IP address` | The address of the sending node is not an IP address. |
| `the name of a file has a character that cannot be sent` | FOG cannot ask the target about a file with that name. |
| `this server has no node key` | The sending server cannot sign its request. |
| `the target runs an older FOG version` | The target answered HTTP 400 or 404. |
| `the target refused the request, or runs an older FOG version` | The target answered HTTP 401 or 403. |
| `the target could not answer` | The target answered with an error or with an answer that cannot be used. |
| `the target did not answer` | No complete answer came from the target. |
| `the target is still reading its files` | The target has not finished reading its files. Check that the [[#The FOGImageVerify service\|FOGImageVerify service]] runs on that storage node. The banner says this too. |
| `a file on this node cannot be read, or changed less than a minute ago` | The problem is with a file on the sending node, not on the target. |

### Verify Image

Click **Verify Image** on the **Integrity** tab, or in the **Storage** card of
**Images Overview**. Every enabled node of the image checks it again within
about a minute. FOG does not ask a disabled node. The rows of the nodes that
FOG asks show **Pending** until each node answers. The table does not update by
itself. On the **Integrity** tab, click **Refresh** to see the result without a
page load. You need the `image.edit` permission to see the button. A user with
`image.view` can read the results.

### An image captured before this feature

An image captured before this feature has no manifest. Its nodes stay at
**Not Verified**, with the message "There is no manifest yet.", until an
administrator clicks **Verify Image**.

Click **Verify Image** only when you trust the copy on the master node of the
storage group that holds the newest copy. Without a newer capture, that is the
primary storage group. The click records that copy as the baseline. The
baseline is not proof that the original capture was good. It only lets FOG
find a later change. If you do not trust the copy, capture the image again.

A new capture records its manifest itself. No click is needed.

A scheduled full re-read (`IMAGEVERIFYSCHEDULE`) never records a baseline. Only
a **Verify Image** click does.

### Deploy policy

The `IMAGEVERIFYDEPLOYPOLICY` setting decides what a deploy does when the copy
of the image on its storage node is not verified. Find it in **FOG
Configuration → FOG Settings**, in the **Image Verification** category.

| Value | What a deploy does |
|---|---|
| Off (the default) | FOG does not check. Deploys work as before. |
| Warn | The deploy goes ahead on its usual node. If that copy is not verified, FOG writes one line: to the task log for a unicast deploy, and to the FOGMulticastManager log for a multicast session. |
| Require Verified | FOG deploys only from a node whose copy is verified, and picks the least loaded of those. If no node has a verified copy, FOG refuses the deploy. |

A copy is verified when its state is **Verified** for the image's current
generation. Every other state counts as not verified: Not Verified, Pending,
Stale, Failed, Unavailable, and Expired.

Under **Require Verified**:

- An image that was never verified is refused. This includes an image
  captured before this feature. Click **Verify Image** on a trusted copy
  first. See [An image captured before this feature](#an-image-captured-before-this-feature).
- A multicast session needs a verified copy on the master node of its storage
  group. The sender does not start without one.
- A named multicast session without a verified copy is refused when it is
  created, on the **Multicast Image** page and in the API. An API edit or bulk
  edit that changes its image or storage group is refused in the same way. An
  edit that changes neither is not checked, so you can still cancel a waiting
  session. When a site node sends a session that the API creates or edits, FOG
  checks the copy on that node. See
  [[management/web/multicast#Creating a session|Creating a session]].
- The server checks when the task is created and again when the client boots
  and checks in. At creation, FOG refuses the task only when no storage group
  of the image has a verified copy. A verified copy in another group can serve
  the client through its network scope, so the final check is at boot. A
  client outside that scope is refused at boot, not at creation.
- A refused client keeps its place as queued and retries. It starts when a
  verified copy is in place. It does not hold a place in the node's queue
  while it waits.
- While a storage group has more than one master node, FOG does not check a new
  capture. A deploy of that image is refused. Keep one master node and wait for
  the next check, or click **Verify Image**. See
  [[kb/troubleshooting/storage-group-two-master-nodes|A Storage Group Has More Than One Master Node]].
- A capture is never checked.
- An archived multicast is not checked against the current copy (FOG 1.9 and
  later). FOG checks each rebuilt file against the capture manifest of the
  generation before the transfer. If a file does not match, nothing is sent.
- FOG 1.8 and earlier: the Capone plugin offers an image only from a node with a verified copy. An
  image with no verified copy in its storage group is left out of the Capone
  image list. This needs the Capone plugin from the fog-plugins release that
  carries this change. An older Capone plugin hands FOS a node without the
  check.

FOS needs no change. The check runs on the server before FOS is given a node.

The refusal text is in
[[kb/troubleshooting/deploy-refused-no-verified-copy|Deploy Refused — No Verified Copy]].

### Scheduled full re-read

>[!info]
>Applies to FOG 1.7.0 and later.

The hourly pass reuses a stored hash when the size and the time stamps of a
file do not change. Only a full re-read of every byte can find silent disk
corruption. The `IMAGEVERIFYSCHEDULE` setting runs that re-read on a schedule.

All the settings in this section are in **FOG Configuration → FOG Settings**,
in the **Image Verification** category. Every default leaves the behavior
unchanged.

| Setting | Default | What it does |
|---|---|---|
| `IMAGEVERIFYSCHEDULE` | Empty (off) | A cron time with 5 fields. For example, `0 2 * * 0` is Sunday at 02:00. |
| `IMAGEVERIFYVALIDDAYS` | 0 (no limit) | The age in days after which a full read expires. |
| `IMAGEVERIFYMAXJOBS` | 0 (no limit) | The most verifications that run at the same time on all storage nodes. |
| `IMAGEVERIFYREADLIMIT` | 0 (no limit) | The read speed of each verification, in MB/s. |

At the scheduled time, the FOGImageVerify service of each storage node marks
every copy that it holds for a full re-read. Note these points:

- The state of a copy does not change while the re-read waits or runs. Deploys
  continue.
- A **Verify Image** click from an administrator runs before scheduled work.
- If the service is busy at the scheduled minute, it starts the scheduled check
  when it is next free. It does this within 7 days.
- FOG refuses an invalid value when you save the setting.

### Validity period

The `IMAGEVERIFYVALIDDAYS` setting limits the age of a full read. A copy whose
bytes were last fully read more than that many days ago shows **Expired**.

- Under **Require Verified**, FOG does not use an Expired copy for a deploy.
- Under **Warn**, FOG writes the log line for an Expired copy.
- Set the value longer than the interval of `IMAGEVERIFYSCHEDULE`. A shorter
  value expires a copy before the next scheduled read.

The **Last Full Read** column of the **Integrity** tab shows the age. After an
upgrade, a copy has no read time until the next hourly pass records one. While
`IMAGEVERIFYVALIDDAYS` is above 0, such a copy shows **Expired** until then.

### Limit the load

- `IMAGEVERIFYMAXJOBS` sets the most verifications that run at the same time
  across all storage nodes. For example, set it to 1 to stop every node that
  reads from a shared NAS from reading at 02:00 together. Each service already
  verifies one image at a time.
- `IMAGEVERIFYREADLIMIT` sets the read speed of each verification, in MB/s. It
  applies to image verification only. It does not apply to replication.

### Repair from a verified copy

>[!info]
>Applies to FOG 1.7.0 and later.

The replicator already repairs a replica. It deletes a file whose checksum
differs from the master and copies it again. It copies only those files. The
`IMAGEVERIFYREPAIR` setting makes that repair safe. The default is 0 (off).
The setting is in **FOG Configuration → FOG Settings**, in the **Image
Verification** category.

#### While files are replaced

This applies with `IMAGEVERIFYREPAIR` on or off, while Image Verify is on
(`IMAGEVERIFYGLOBALENABLED`):

- Before the replicator deletes or sends a file of an image on a node, the copy
  on that node shows **Pending**. This covers a file that differs, an extra
  file, and a file that is missing on the node.
- Under **Require Verified**, FOG does not deploy from that node's copy until
  Image Verify has read it again and it shows **Verified**. See
  [[kb/troubleshooting/deploy-refused-no-verified-copy|Deploy Refused — No Verified Copy]].
- For one full verification interval after the mark, the verification service
  records only a **Verified** result. A copy that does not verify stays
  **Pending**. After that, a Failed result is recorded as usual. A **Verify
  Image** click still records the real result.

With Image Verify off, the copy keeps its state while the replicator replaces
its files.

With `IMAGEVERIFYREPAIR` off, a master of a second storage group needs care: see the
warning in [[#The API|The API]].

With `IMAGEVERIFYREPAIR` off, there is no limit of attempts and FOG writes no
`image.repair.*` audit rows. A transfer that always stops part way shows
**Pending**, then **Failed**, then **Pending** again when the replicator next
sends to that node.

#### With `IMAGEVERIFYREPAIR` on

With the setting on, FOG also does this:

- An image replicates only from a master whose copy shows **Verified**. A copy
  that is Pending, Stale, Expired, Failed, Unavailable or never verified does
  not replicate. This includes an image captured before this feature. Click
  **Verify Image** on it first.
- An image with a capture in the queue or running does not replicate.
- A storage node with a deploy of the image that is checked in or running gets
  no files until the deploy ends.
- After 3 attempts at the same capture, the replicator stops repairing that
  node. The log says `repair stopped after 3 attempts`. The copy then shows
  **Failed**. Check the disk of that node. A transfer that ends with an error
  also counts, for example when the disk is full.
- A transfer that a restart of the replicator interrupts does not count. FOG
  continues the same attempt. Servers without the fix for
  [#4439](https://github.com/FOGProject/fogproject/issues/4439) count it, so
  three interruptions stop the repair. To start the repair again there, update
  FOG. Then set `IMAGEVERIFYREPAIR` to 0, wait until the copy shows
  **Verified**, and set it to 1 again.
- When a capture finishes, the new capture on the capture node is queued for
  verification at once. It does not wait for the next scheduled pass, so the
  image starts to replicate as soon as it verifies.

FOG never repairs a master copy from a replica. If the master shows **Failed**,
capture the image again, or replace the master files by hand. Then click
**Verify Image**.

### Chunk index

>[!info]
>Applies to FOG 1.7.0 and later. A FOG server from before this change has no `IMAGECHUNKINDEX`
>setting and builds no index.

The chunk index lists the chunks of each stored image file. A node that pulls
images over HTTPS uses the indexes to download only the chunks it does not
have. See
[[management/web/storage-node#Chunk replication|Chunk replication]].
The index changes nothing about capture, deploy or multicast. It also changes
nothing about the image size or the verify manifest.

The `IMAGECHUNKINDEX` setting turns the index on. The default is 0 (off). The
setting is in **FOG Configuration → FOG Settings**, in the **Image
Verification** category. It is a checkbox. FOG adds the setting in schema step
532. The Image Verify service builds the index, so `IMAGEVERIFYGLOBALENABLED`
must be on too.

With the setting on:

- The FOGImageVerify service of each storage node builds the index in the
  background. The service builds it after the hourly verification pass.
- An image gets an index only when its copy on that node shows **Verified**
  for the current capture. An image with a capture in the queue or running
  gets no index.
- Each service builds the index for one image at a time. The nodes of one
  machine take turns.
- The index runs as the storage account (`STORAGE_FTP_USERNAME`), never as
  root. If FOG has no storage account, it builds no index and writes the log
  line `Chunk index skipped: no storage account`.
- FOG builds the index again when the size or the time stamp of a file
  changes. An unchanged file keeps its index.
- If the index of an image fails, the service tries the next image first. It
  tries the failed image again when the node has nothing else to index.
- An image folder that is a link to another place gets no index. The log says
  `Chunk index skipped an image folder that resolves elsewhere`.

The index is in `<ftppath>/.chunks/index/<image path>/<file>.idx`, where
`<ftppath>` is the image folder of the storage node. It has one `.idx` file for
each image file. It uses about 1.4 MB for each GB of image.

The first line of an `.idx` file is a JSON header with the file name, size,
time stamp and SHA-256. Each other line holds the offset, the length and the
SHA-256 of one chunk. FOG cuts the chunks by content, from 16 KiB to 256 KiB
long. So a small change in an image file changes only a few chunks.

>[!note]
>`.chunks` is a reserved folder name. FOG refuses to save an image whose path
>starts with `.chunks`. The message says that the path is reserved for the
>chunk index.

The FOGImageVerify log (`fogimageverify.log`) shows the progress:

| Log line | Meaning |
|---|---|
| `Chunk index started for …` | A child process starts to build the index of an image. |
| `Chunk index done for …` | The child ends with no error. |
| `Chunk index failed for image … on node …` | The child ends with an error. The line gives the exit code. |

To turn the index off, clear the setting. FOG keeps the `.idx` files that
exist. It does not read them yet, so you can delete the `.chunks/index` folder.
Do not delete the `.chunks` folder itself. It also holds the
[[management/web/images#Image archive|image archive]], and other FOG servers can use it.

### Image archive

When a capture replaces an image, the old generation moves to a pending
folder on the storage node. FOGImageVerify turns each pending generation into
an archive. The archive holds the chunks of the generation once, in a chunk
store that all generations and images of the node share. This step only builds
the archive. To use an old generation, restore it on the
[[#Generations tab]] or [[#Deploy an archived generation|deploy it]].

#### What must be on

A default install does nothing new. All of these must hold:

- `IMAGEARCHIVEGENERATIONS` is above 0. With it above 0, a capture writes the
  replaced generation to the pending folder. A default install does not have
  this setting.
- `IMAGEVERIFYGLOBALENABLED` is on, and the FOGImageVerify service runs on the
  storage node.
- The node runs 64-bit PHP.

If one of these is not true, FOG archives nothing and writes no archive error.

#### The folders

All folders are below `<ftppath>/.chunks`, where `<ftppath>` is the image
folder of the storage node. For an image on an
[[installation/server/native-storage-pools#Older generations on a pool|additional storage pool]],
the generations stay in that pool, never in the main image folder.

| Path | Holds |
|---|---|
| `.chunks/pending/` | The generations that wait to be archived. |
| `.chunks/store/<aa>/<bb>/<sha256>` | One raw file for each chunk. FOG keeps one copy of each chunk. |
| `.chunks/archive/<imageID>/<gen>/<file>.idx` | One recipe for each file of the generation. It lists the chunks of the file in order. |
| `.chunks/archive/<imageID>/<gen>/.done` | The marker that the generation is archived. It records the bytes that the generation added to the store. |

FOG does not write a chunk again if the store has it. So generations of
the same image, and different images, share the chunks that are the same. FOG
checks each chunk against its SHA-256 before it writes the chunk. FOG deletes
the pending folder last.

If an archive step fails, FOG deletes the partial recipe folder. The
generation stays pending, and FOG tries it again later. FOG waits to try a generation that
failed until the node has no other generation to archive.

#### The archive states

Each archived generation has a state:

| State | Meaning |
|---|---|
| `pending` | The generation waits in `.chunks/pending`. |
| `archived` | The generation is in the chunk store. FOG read its `.done` file. |
| `deleting` | The generation is older than the newest `IMAGEARCHIVEGENERATIONS` generations. The sweep deletes its recipe folder. |
| `broken` | The pending folder is gone and the generation was never archived. |

When a new generation is archived, FOG sets the older archived generations of
that image beyond the newest `IMAGEARCHIVEGENERATIONS` to `deleting`. If the
setting is 0, FOG trims nothing. FOG drops a `deleting` generation, with its
verify manifest rows, after its recipe folder is gone.

If `.chunks/pending` does not exist, for example when the storage is not
mounted, FOG marks no generation `broken`. The generation waits.

#### The sweep

The sweep keeps every generation that is not `deleting`. It keeps them for
every node that uses the same `<ftppath>`, disabled nodes included. It
deletes:

- The recipe folders that no generation uses.
- The pending folders of generations that are archived.
- The pending folders that no generation names and that are more than 24
  hours old.
- Every chunk in the store that no kept recipe lists.

The sweep stops before it deletes a chunk if it cannot read a recipe, or if
the kept recipe folders hold a symbolic link. The sweep runs again only when
the list of kept generations or the list of pending folders to delete
changes, or after FOG archives a new generation.

The archive child processes run as the storage account, never as root. They
share the one child process of the [[#Chunk index]]. So at most one child
process runs on a machine. No step follows a symbolic link.

>[!note]
>Replication never copies `.chunks`. A node that pulls images does not copy the
>archive of another node.

The FOGImageVerify log (`fogimageverify.log`) shows the progress:

| Log line | Meaning |
|---|---|
| `Archive started for generation … of image ID … on …` | A child process starts to archive a generation. |
| `Archived generation … of image ID … on …: … bytes stored` | The generation is archived. |
| `Archive failed for generation … of image ID … on …; the next pass tries again` | The child ended with an error. |
| `Archive of generation … of image ID … on … is broken: its pending folder is gone` | FOG set the generation to `broken`. |
| `Archive sweep started for …` | A sweep starts. |
| `Archive sweep done for …` | The sweep ends with no error. |
| `Archive sweep failed for …` | The sweep ends with an error. |
| `Deleted archived generation … of image ID … on …` | FOG dropped a `deleting` generation. |

#### Generations tab

Open the image and click the **Generations** tab. The tab comes after the
**Integrity** tab. It loads its rows each time you open it. It does not
refresh by itself, so open the tab again to see a change. A link that ends
in `#image-generations` opens the tab directly.

The tab has two tables.

**Archived Generations** lists the generations that FOG kept when the image
was captured again. Each row shows these columns:

| Column | What it shows |
|---|---|
| Generation | The generation number. |
| State | The state of the generation. See the table below. |
| Size | The size of the generation. A generation that waits to be chunked has no size. |
| Checked against | `capture manifest` or `no capture manifest`. In FOG 1.9 and later, `recorded manifest` or `no recorded manifest`. |
| Created | When the row was created. |

| State on the tab | Meaning |
|---|---|
| Waiting to be chunked (full size) | The generation is `pending`. It still waits in the pending folder at its full size. |
| Archived | The generation is in the chunk store. |
| Broken | The pending folder is gone and the generation was never archived. |
| Deleting | The generation is older than the newest `IMAGEARCHIVEGENERATIONS` generations. The sweep deletes it. |

An image with no generations shows "No archived generations."

**Restore Requests** lists the requests to restore a generation. Each row
shows the generation, the **New image**, the **State**, **Checked against**,
the **Message** and **Created**. The **New image** is a link to the image
that the restore made. A restore request has one of these states: Queued,
Running, Placing, Done or Failed. An image with no request shows "No restore
requests."

>[!info] Applies to FOG 1.9 and later
>The two tables are standard tables, and no row has buttons of its own. Tick
>rows of **Archived Generations**, then use **Delete selected**, **Restore
>selected** or **Protect selected** below the table. See
>[[management/web/image-archive#Buttons below the table (FOG 1.9)|Buttons below the table]].
>If a list cannot be read, both tables show "Unable to load the generations of
>this image."

In FOG 1.8 and earlier, the buttons are in each row. These two act on a
generation:

- **Restore** shows only on an Archived row, and only for a user with the
  `image.create` permission. It makes a new, disabled image from the
  generation.
- **Delete** shows on an Archived row or a Broken row, and only for a user
  with the `image.delete` permission. FOG asks you to confirm first: "Delete
  generation {generation} of this image? It cannot be restored afterward."
  The delete cannot be undone.

After either button, the table loads again. The table also loads again after
a refused action, because the row has usually changed state.

If the `IMAGEARCHIVEGENERATIONS` setting is 0, or the setting does not
exist, the tab shows this note with the list: "Generation history is off. Set
IMAGEARCHIVEGENERATIONS under FOG Configuration." The note is a link to the
`IMAGEARCHIVEGENERATIONS` setting. Generations that FOG already kept still
show in the list. If the list does not load, the tab shows "Unable to load
the generations of this image."

#### Deploy an archived generation

>[!info] Applies to FOG 1.9 and later

You can deploy an old generation to a host and keep the current image as it is.
The deploy uses the image settings that FOG recorded with that generation.
A generation marked "(settings not recorded)" was archived before FOG recorded
them. For that one, the deploy uses the present settings of the image.

- **One host:** open the host, start a **Deploy** task, and pick the generation
  in **Image generation**.
- **Two or more hosts:** select them on the Hosts list and use **Queue Task**.
  **Image generation** shows only when all the selected hosts have the same
  image. If FOG refuses one host, it names that host and starts no task.
- **Multicast:** pick the generation on a host, a group or a named session. See
  [[management/web/multicast#Multicast an archived generation|Multicast an archived generation]].
- **The API:** send `generation` when you start the task. See
  [[kb/integrations/api-v1#Deploy an archived generation|the API page]].
- **The boot menu:** when `FOG_PXE_ARCHIVE_DEPLOY` is on. See
  [[management/fos/using-fog-boot-menu#Deploy an archived generation from the boot menu|Deploy an archived generation from the boot menu]].

**Current** is the default, and it deploys the image as before. The list shows
only the generations in the state Archived.

An archived generation works only for a task that starts now. A unicast task
takes one host. You cannot pick a generation for a capture or a scheduled task.
FOG refuses a generation whose imaging engine is not Partclone.

The rest of this section describes a unicast deploy.

**The first boot can wait.** The storage node rebuilds the files of the
generation before the host can read them. Until they are ready, the boot menu
shows "Preparing archived generation {generation}" and tries again. FOG removes
the rebuilt files after the task ends.

**One storage node holds each archived generation**, and the host images from
that node. If the node is disabled or has no client slots, FOG refuses the
deploy. A host at another site reads the image across the link between the
sites.

After the deploy, the task log shows which generation it used. See
[[management/web/tasks#Which image a deploy used|Which image a deploy used]].

| Message | Cause and fix |
|---|---|
| `No eligible storage node has the archived generation` | No storage node of the image holds the generation. Pick another generation. |
| `The storage node with the archived generation is disabled or has no client slots` | Turn on the storage node, or set its **Max Clients** above 0. |
| `Archived deployment source is unavailable` | The files of the generation could not be prepared or read. Read `fogimageverify.log` on the storage node. |
| `The archived generation does not support native unicast deployment` | The generation is not a Partclone image. |
| `Image is not compatible with this host: image is {architecture}, host is {architecture}` | FOG checks the architecture that it recorded with the generation, not the one of the present image. Pick a generation that was captured from the architecture of the host. |
| `Choosing the target disk at the client does not support a multiple-disk image` | The generation was captured as a multiple-disk image. Clear the target disk option, or pick another generation. |
| `The host no longer uses the selected image` | The image of the host changed after you opened the page. Open the host again and pick the generation. |

### Audit events

The audit log records these events for an image. The FOG services write their
rows as `(system)`.

| Event | When |
|---|---|
| `image.verify.requested` | A user clicks **Verify Image**, or calls `POST /image/{id}/verify`. |
| `image.verify.failed` | A copy on a storage node changes to **Failed**. |
| `image.baseline.created` | FOG builds the manifest of a new capture. |
| `image.repair.started` | The replicator starts to repair a copy (`IMAGEVERIFYREPAIR` on). |
| `image.repair.succeeded` | A repaired copy verifies. |
| `image.repair.failed` | A copy is still **Failed** after 3 repair attempts. |
| `task.deploy.source` | A deploy finishes (FOG 1.9 and later). The text names the image by its ID, and the current or archived generation, for example `Image 12: Archived generation 0`. The event belongs to the task. |
| `image.repair.nosource` | The replicator does not copy an image because the master copy is **Failed**, or because it has stayed unverified for one full verification interval (`IMAGEVERIFYSLEEPTIME`). |
| `image.move.requested` | A user starts or retries a [[#Move an image to another storage pool\|move to another storage pool]] (FOG 1.9 and later). |
| `image.move.canceled` | A user cancels a move, or keeps the old files. The text names each folder that can stay. |
| `image.move.completed` | A move is done, and the old files are gone. |
| `image.move.failed` | A move stopped. The text has the reason. |
| `image.move.kept` | FOG ended a move and kept the old files. The text has the reason and the folder. |

Each event is written once for each condition, not on every cycle. A new
capture that waits for its first verification writes no
`image.repair.nosource` row. If the FOGImageVerify service is stopped on the
master, the row is written after one interval.

### The API

| Route | What it does | Permission |
|---|---|---|
| `GET /image/{id}/integrity` | Returns one row for each storage node of the image. Each row has `readAt`, the time of the last full read. The `state` can be `expired`. | `image.view` |
| `POST /image/{id}/verify` | Asks the FOGImageVerify service on every enabled storage node to verify the image. It answers 202. The rows show the nodes as pending. | `image.edit` |

Each route answers 404 for an image that does not exist. Stale is not stored.
The API derives it: a verified or failed row whose `generation` differs from
`imageGeneration` is stale.

The replicator uses the same hashes to compare image files. See
[[management/web/storage-sync#How the replicator compares files|Storage Sync]].

The replicator does not copy an image from a node whose copy shows **Failed**
for the current capture. Without this rule, a damaged master would overwrite
every good replica. The FOGSyncReplicator log shows "the copy on this node
failed verification; it is not replicated until it verifies". Fix or capture
the master copy again, then click **Verify Image**. Replication starts again when
the master verifies.

>[!warning]
>With `IMAGEVERIFYREPAIR` off and Image Verify on, the master of a second
>storage group can show **Pending** instead of **Failed** from the time another
>group's master changes its files until Image Verify records a result again. The
>rule above does not stop replication from it in that time. A damaged file there
>can reach replicas of that group that are not **Verified**, and replicas of an
>image at generation 0. Do not count on the rule then: check on the
>**Integrity** tab that the master shows **Verified**.

## Move an image to another storage pool

>[!info] Applies to FOG 1.9 and later

The **Move Image** tab of an image moves its current files to another
[[installation/server/native-storage-pools|storage pool]] of the same storage
node. Use it when a disk gets full, when you replace a disk, or when an image
must go to a faster disk.

FOG copies the files, checks the copy, and records the new pool. Then it checks
the new files again and deletes the old ones. The image keeps its ID, its hosts
and its settings.

The tab shows when a storage node of the image has two or more storage pools.
It is not there for an image that uses the WIM file of another image. Move that
other image.

### Before you move an image

- **Run the FOG installer on the storage node.** The installer puts the copy
  program there.
- **Mount the disk of each pool, on each storage node.** Two storage node
  records can use one shared disk. If that disk was not mounted when FOG first
  read the [[management/web/storage-node#Image stores and their IDs|store ID]]
  of a record, FOG has the ID of the wrong folder.
- **Check the free space of the new pool.** It needs the size of the files, plus
  1 GiB or 5% of that size, the larger one. The minimum free space of the pool
  comes on top. The old pool keeps the old files until the end of the move.
- **Wait for tasks of the image, or cancel them.** FOG does not start a move
  while the image has an active task or a multicast session.
- **Check your backups.** After the move, a backup of the old pool only does not
  have the image any more. Add the new pool to the backup.

- **Check that no snapins are in the image folder.** FOG refuses the move when the
  folder of the image also has the snapin folder or the SSL folder of a storage
  node in it. Move that folder to another place first, and change its path on the
  storage node.

>[!warning] Do not move an image in a pool that another FOG server uses
>This FOG server does not know the images of that server.

### Move the image

You need the permission `image.edit`. You must also see the storage node and
each storage group of the image. With `image.view` only, you can read the tab.
A user who cannot see the storage node, or a storage group of the image, does
not see the move.

1. Open the image, and click the **Move Image** tab. The list shows each storage
   node and the storage pool that has the image now.
2. Choose the new pool in **Destination storage node and pool**.
3. Click **Move current image**.

![[image-move-choose-pool.png|The Move Image tab: the storage node has the image in /images, and /srv/zz3128b is chosen as the new pool]]

The move runs in the background, and you can close the page. The tab shows the
state, who started the move, and the time of the last change. The FOGFileDeleter
service does the steps of the move, so it must run on the main server.

![[image-move-running.png|The Move Image tab during a move: the state Copies the files, who started it, and the red button Cancel move]]

**What you cannot do during a move:**

- That storage node cannot deploy or capture the image from the start of the
  move until FOG records the new pool. Other storage nodes can still deploy it.
  Multicast has one sender, and a capture goes to one storage node. When that is
  the node of the move, FOG refuses them.
- Until the move ends, FOG refuses a delete of the image, a change of its path,
  a change of its imaging engine and a second move. It also refuses to turn off
  or remove the two storage pools.

**Limits:**

- A storage node copies one image at a time. The next move can start when the
  image is in its new pool.
- An image has one move at a time, also when it is on several storage nodes.
- FOG does not move images on an
  [[management/web/storage-node#External storage (no FOG software)|external storage node]].
- A move does not go to another storage node.
- [[management/web/image-archive|Archived generations]] stay in the old pool. FOG
  refuses to remove a pool that has archived generations.

### The states of a move

`<pool>` is the folder of the pool, and `<ID>` is the ID of this FOG server.
`<token>` is a name of 32 characters that FOG makes for each move.

| State on the tab | What FOG does | Pool of the image | Where files can stay after a cancel |
|---|---|---|---|
| Waits for earlier writes to end | Waits two minutes, then reads the list of the files. | Old | Nowhere |
| Copies the files | The storage node copies the files and reads the copy again. | Old | New pool: `<pool>/.chunks/fog-<ID>/move/<token>-new` |
| Changes the pool | Checks the copy, puts it in its place and records the new pool. It waits for a task of the image on this node. | Old | New pool: the `<token>-new` folder and the image folder |
| Checks before the old files are removed | Waits two minutes, then checks the new files, the old files, and who else uses the old folder. | New | Old pool: the image folder |
| Removes the old files | Gives the old folder the name `<token>-old`, checks all again and deletes it. | New | Old pool: the image folder and `<pool>/.chunks/fog-<ID>/move/<token>-old` |
| Stopped | The move failed. The tab shows the reason. | Old | New pool: the same folders as for **Changes the pool** |

FOG deletes the old files only after it checked the new ones. When the files in
one of the two pools changed, FOG keeps the old files and ends the move. It also
keeps them when another FOG server can use the old pool. It never deletes an old
folder that also has the snapins of a storage node. When FOG kept the
old files, the tab shows `The last move, <time>, on storage node <node>:` with the
reason and the folder. The text stays until the next move. The
[[#Audit events|audit log]] has it as the event `image.move.kept`.

After the move, the [[#The states|state on the Integrity tab]] can be
**Pending** or **Not Verified**. A **Verified** copy stays **Verified** only when
the copied files match its check. The [[#Deploy policy|deploy policy]] says what a
deploy does with a copy that is not verified.

### Cancel a move, or keep the old files

The red button has two names:

- **Cancel move** shows before FOG records the new pool, and for a stopped move.
  The image stays in its old pool.
- **Keep the old files** shows after that. The image stays in its new pool, and
  FOG deletes no more files.

FOG asks you to confirm, and the dialog names each folder where files can stay.
The tab shows the folders again after the cancel, and the audit log keeps them.

>[!warning] FOG never deletes these folders later
>After **Cancel move**, delete each named folder by hand, if it is there. After **Keep the old files**, first check that the image deploys and that no other image uses the folder. Then delete the folder by hand. When the text says `This folder can be incomplete.`, FOG deleted a part of its files already.

>[!warning] Snapins in the old folder
>When the text says that a folder `also has the snapins of a storage node. Do not delete it.`, keep the folder. Move the snapins to another folder first, and change the snapin path of that storage node.
>
>When the text starts with `FOG could not see whether`, FOG got no answer from the storage node, or could not look at a snapin folder. Look in the old folder on the storage node before you delete it.

When the move went on after you opened the page, a click on the red button or on
**Retry** can answer `The move has changed. Look at its state again.` FOG then
changed nothing. Read the state on the tab, and click again if you still want it.

While FOG works on the files, you cannot cancel. The tab says
`FOG works on the image files now, so you cannot cancel the move. Try again in a minute.`

### When a move does not go on

A user without the permission `storagenode.view` reads a shorter reason, for
example `The storage pool cannot be used now.` The tables have the full texts.

**The move waits.** The text starts with `FOG tries again in a minute.` Correct
the cause, and the move goes on by itself.

| Text on the tab | What to do |
|---|---|
| `The disk of the storage pool <pool> is not mounted, or it is another disk, or a .mntcheck file is missing.` | Mount the right disk. See [[kb/troubleshooting/image-delete-waits-no-mntcheck\|No .mntcheck on the Node]] for the file. |
| `The storage node gives no answer about the storage pool <pool>.` | Start the storage node, and check SSH and the disk. |
| `A task, a multicast or a capture uses the image on this storage node. FOG waits until it ends.` | Wait, or cancel the task. |
| `The address of the storage node changed during the move. Cancel the move, then start it again.` | Do what the text says. |
| `Another image uses the folder <folder>, or FOG cannot tell whether it does.` | Read the log of FOGFileDeleter. It names the image or the storage node. Or click **Keep the old files**. |
| `FOG does not delete the old folder, because it also has the snapins of a storage node. Move them to another folder and change the snapin path of that storage node.` | Do what the text says. The image is in its new pool and works. |
| `The storage node gives no answer about the snapin folder <folder>, so FOG cannot tell whether it is in the folder of the image.` | Check the disk of that folder on the storage node. |
| `The mount point <mount> is at the folder <folder>, in it or above it. FOG does not move an image there.` | Look at the mount. Unmount it when it is not needed there. |
| `The new files are missing. The folder <folder> can be the only copy. Do not delete it.` | Do not delete the folder. Look for the new files on the storage node. If they are gone, copy the folder to the path of the image in the new pool, and keep the times of the files (`cp -a`). Do not do that when the text also says `This folder can be incomplete.` Restore a backup then. |

>[!warning]
>When a text says `can be the only copy. Do not delete it.`, keep that folder until the image deploys.

**The move stopped.** The image is still in its old pool and works as before.
Correct the cause. Then click **Retry**, which starts from the beginning, or
**Cancel move**.

| Text on the tab | What to do |
|---|---|
| `The copy was stopped three times before it ended.` | See [[kb/troubleshooting/image-move-copy-stopped-three-times\|The Copy Was Stopped Three Times]]. |
| `The files do not match the check that Image Verify recorded. Run Verify Image.` | Click **Verify Image** on the **Integrity** tab. Repair the image or capture it again before you retry. |
| `A new capture came in. Retry the move.` | Click **Retry**. |
| `The files of the image changed during the copy.` | Find out what writes to the image folder. Then click **Retry**. |
| `The storage node could not start the copy. Check that the new storage pool is mounted.` | Mount the disk of the new pool. |
| `The storage node could not read a file of the image. Check the disk of the old storage pool.` | Check the old disk, and that the storage account can read the files. |
| `The storage node could not write the copy. Check the disk of the new storage pool and its free space.` | Check the new disk and make space on it. |
| `The storage node could not read the copy again. Check the disk of the new storage pool.` | Check the new disk. |
| `The copy was not the same as the files of the image. Check both disks.` | Check both disks before you retry. |
| `The folder of the image also has the snapins of a storage node. FOG does not move it.` | Move the snapin folder or the SSL folder out of the image folder, and change its path on the storage node. |
| `Something is at <folder>. FOG does not use this folder. Delete it by hand before you retry the move.` | Make sure that the image still deploys. Then delete the folder. |

**The move does not start.** The image did not change. The message gives the reason.

| Message | What to do |
|---|---|
| `The storage node cannot copy an image to another storage pool yet. Run the FOG installer on this storage node first.` | Run the installer on the node. |
| `FOG has no filesystem UUID for the storage pool <pool>. Run the FOG installer on this storage node first.` | Run the installer on the node. |
| `The storage pool <pool> does not have enough free space for this image. The move needs <size>.` | Make space, or lower the minimum of the pool. |
| `This storage node moves another image now. Try again when that move is done.` | Wait for the other move. |
| `Something is at <folder> already. Look at it, then move it away by hand.` | Look at the folder in the new pool. It can be from an earlier move. |
| `The folder of the image also has the snapins of a storage node. FOG does not move it.` | Move the snapin folder or the SSL folder out of the image folder, and change its path on the storage node. |
| `The folder of the image has a link, a special file or a name that FOG cannot move.` | Look in the image folder. FOG moves only files and folders. It refuses a name with `%`, a backslash or a control character. |

**The API.** `GET /api/v1/image/{id}/pools` shows the pools and the move, and
`POST` to `/pools/move`, `/pools/retry` and `/pools/cancel` below the image does
what the buttons do. Version 2 has the same actions. See
[[kb/integrations/api-openapi-reference|the API Documentation page]].

## Pulling images from another FOG server

>[!note] FOG 1.7.2 and later
>This section applies to FOG 1.7.2 and later, and to `dev-branch` now. Both
>servers need it. An older source server lists no images.

An independent FOG server can pull an image from this server. See
[[remote-fog-servers|Remote FOG Servers]] for the puller and
[[image-transfer-between-fog-servers|Image transfer between FOG servers]] for the
source setup.

### Allow remote pull

The image edit page has an **Allow remote pull** box. The box is off for every
image. Tick it and click **Update** to let a remote server list and pull the
image. An image without the box is not listed, and a grant for it answers 404.

The remote server still needs an API token with the `imagetransfer.pull`
permission. The image must also be verified at its current generation on a node
that serves images over HTTPS.

In FOG 1.9 and later, a [[wim-imaging|WIM image]] has the box too. Both servers
need FOG 1.9 or later. See
[[remote-fog-servers#WIM images|WIM images on Remote FOG Servers]].

### Pulled from

An image that this server pulled shows a **Pulled from** line on its edit page.
It names the remote server and the name of the image on that server.

The page refuses to enable the image while its files move, and before its first
pull finishes. A picked image starts disabled. FOG enables it when the first pull
finishes, if it was enabled on the source. During a move, the **Integrity** tab
shows the state **Pulling**. The API reports that state as **Not Verified**.

## Deleting an Image object (1.6)

>[!info] FOG 1.6
>1.5 already cancels tasks and cleans up host/storage-group/Windows-key
>references on image delete — the change here is centralizing that cascade
>so every deletion path (not just the model's own delete method) is
>guaranteed to run it, and clearing a task's image reference rather than
>canceling the task outright. See the
>[1.5 version](https://docs.fogproject.org/en/1.5/management/web/images/) of this page.

Deleting an image definition no longer leaves anything pointing at it:

- **Hosts assigned that image are unassigned.** The host survives with no
  image rather than naming one that is gone.
- Scheduled tasks and any running task lose the image reference the same way.
- The image's storage-group associations are removed with it, as are Windows
  key associations if that plugin is installed.

A protected image cannot be deleted. From FOG 1.8.1 that is also true when you
select it in the list with other images: FOG refuses the whole request with
`Unable to remove protected items` and deletes nothing. Clear **Protected** on
the image first. The same rule covers snapins.

FOG 1.8.1 also refuses every capture onto a protected image, because a capture
replaces its files. That covers a capture from a host, the host list, a group, a
schedule and the REST API, which answers `400` with `Image is protected`. A
schedule that you made before you set **Protected** is skipped when it is due,
and the scheduler log says why. A capture that waits in the queue already still
runs: cancel its task if you do not want it. Deploys are not affected.

>[!note]
>This removes the image *definition* from the FOG database. It does not
>delete the image files on the storage node — see [[kb/reference/referential-integrity|Referential Integrity]] for the full set of delete rules.

>[!note] Two images that use one folder
>When you delete an image with its files, FOG 1.8.1 keeps the folder while
>another image still uses it, or uses a folder inside it. See
>[[kb/troubleshooting/capture-refused-image-folder-holds-another-image#The file deleter keeps a folder|The file deleter keeps a folder]].

## Image archive

>[!info]
>Applies to FOG 1.7.2 and later, and to `dev-branch` now.

FOG can keep older generations of an image as an archive. An admin restores one
as a new image. See [[management/web/image-archive|Image Archive]].
