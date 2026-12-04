---
title: Image Management
aliases:
    - Image Management
description: index page for images
context_id: images
tags:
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
>Applies to FOG 1.6.2 and later.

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


## Creating Image objects

-   Image objects in FOG are created in the Images section of the FOG
    management portal. To create a new image click on the "New Image"
    button on the left hand menu. An image object requires a name and a
    image file path.

### Image Name and Path

-   **Image Name** is the friendly name used to identify the image
    throughout the FOG UI — when assigning it to hosts, scheduling tasks,
    and in reports. Use something descriptive (for example `win11-lab` or
    `ubuntu-2404-base`).

-   **Image Path** is the folder name, under the storage node's image
    directory (`/images` by default), where the image's files are stored.
    It must be unique. By convention it matches the image name, contains no
    spaces, and is lower-case.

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
>Applies to FOG 1.6 and later.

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
4. Optional: in **Expires after (minutes)**, type how long the PIN works, from
   1 minute to the maximum that `FOG_BOOT_PIN_MAX_MINUTES` sets. Leave the box
   empty to use the default. The window shows both, for example
   **Default expiry is: 60 minutes** and **Maximum: 1440 minutes**.
5. Click **Request PIN** in the window.
6. Read the PIN and its expiry time. Give the PIN to the technician.

FOG checks the PIN against a SHA-256 hash. FOG also keeps an encrypted copy of
an image PIN, so a user with the `bootpin.reveal` permission can show it again.
See [[#Show a PIN again|Show a PIN again]].

The PIN expires after the minutes you typed. With an empty box, it expires
after `FOG_BOOT_PIN_MINUTES` minutes. The window shows the expiry time.

### Use the PIN at the boot menu

1. At the iPXE boot menu, choose **Deploy Image by PIN**.
2. Type the PIN at the prompt.
3. Read the confirm screen. It shows the **Image**, the **OS**, and the action
   **After the deploy** (Reboot or Shutdown).
4. Choose **Deploy** to start the task. Choose **Back** to return to the boot
   menu.

The task is owned by the administrator who requested the PIN.

Only a registered host can use this item. If the host is not registered, FOG
refuses it before it reads the PIN.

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
[[1.6/management/web/multicast#Lockout|Lockout]] for more.

### Show a PIN again

You need the `bootpin.reveal` permission. A role with full access (`*`) has it.
You can give it to other roles. See [[roles|Roles & Permissions]].

1. Go to **FOG Configuration → Boot PINs**.
2. Find the image PIN. Click **Reveal** in its **PIN** column.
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

Go to **FOG Configuration → Boot PINs**. Select the PINs. Click **Revoke
selected**, then confirm. See
[[1.6/management/web/config#Boot PINs|Boot PINs]]. You can also revoke with the
API. See [[1.6/kb/integrations/api#Boot PINs|Boot PINs in the API page]].

## Deleting an Image object (1.6)

>[!info] FOG 1.6
>1.5 already cancels tasks and cleans up host/storage-group/Windows-key
>references on image delete — the change here is centralizing that cascade
>so every deletion path (not just the model's own delete method) is
>guaranteed to run it, and clearing a task's image reference rather than
>canceling the task outright. See the
>[[1.5/management/web/images|1.5 version]] of this page.

Deleting an image definition no longer leaves anything pointing at it:

- **Hosts assigned that image are unassigned.** The host survives with no
  image rather than naming one that is gone.
- Scheduled tasks and any running task lose the image reference the same way.
- The image's storage-group associations are removed with it, as are Windows
  key associations if that plugin is installed.

>[!note]
>This removes the image *definition* from the FOG database. It does not
>delete the image files on the storage node — see [[1.6/kb/reference/referential-integrity|Referential Integrity]] for the full set of delete rules.
