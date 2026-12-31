---
title: WIM Imaging Through WinPE
aliases:
    - WIM Imaging Through WinPE
    - WIM Imaging
    - Windows Imaging File Capture and Deploy
description: Capture and deploy a Windows computer as a WIM file with WinPE, from the media build to the disk layouts
context_id: wim-imaging
tags:
    - 1_9-changes
    - management
    - web-management
    - windows
    - images
    - boot-menu
---

# WIM Imaging Through WinPE

>[!info] Applies to FOG 1.9 and later

A WIM image holds a Windows volume as one `image.wim` file. WinPE captures and
deploys it with DISM, so FOS does not run the task. This page shows the steps
from the media build to the first deploy. It also shows how to
[[#Import an existing WIM file|import an existing WIM file]] and how to make
[[#Several images from one WIM file|several images from one WIM file]]. It also
lists the disk layouts and the limits.

An older FOS never sends `engine=wim`, so the server never gives it a WIM task.

## What you need

- A WinPE media with the PowerShell packages. See [[winpe-media#Build a media for WIM imaging|Build a media for WIM imaging]]. A WIM task needs a complete WinPE media that is set to **Use for WIM imaging**. FOG refuses a new WIM task without one.
- A storage node with HTTPS settings. See [[1.6/management/web/storage-node#WIM imaging needs HTTPS|WIM imaging needs HTTPS]].
- An https web address and a TLS pin for the FOG server.
- A computer that boots in UEFI or in BIOS mode. It is an x86_64 computer.
- A registered host, for a capture. A deploy also works for an unregistered or
  pending computer. Start it from the boot menu, with a login or a boot PIN. The
  deploy must start from the main FOG server.

## Set up WIM imaging

Do these steps once.

1. Build the WinPE media with the steps in [[winpe-media#Build a media for WIM imaging|Build a media for WIM imaging]].
2. Upload the files as a WinPE media. Edit the media, check **Use for WIM imaging** and save it. The media must show **Ready**.
3. Open the storage node. Give the node an IP address and a TLS pin. Make the FTP path equal the image path. Check **Serve images over HTTPS** and **Accept captures over HTTPS**. You can also turn on these two settings later with [[#Turn on for WIM imaging|Turn on for WIM imaging]], on the **WinPE Boot Media** Overview or on the edit page of a WinPE media or a WIM image.
4. Open the image list and click **Add**. Set **Imaging Engine** to **WIM (WinPE)**. Enter a name and a path, choose the **Operating System** and save. See [[1.6/management/web/images#Imaging Engine|Imaging Engine]].
5. Register the host. A computer that only deploys from the boot menu can stay unregistered. See [[#What you need|What you need]]. If a registered host has more than one disk, set its **Host Primary Disk** to the serial or the WWN of the target disk. As an alternative, [[#Choose the target disk at the computer|choose the target disk at the computer]].

## Check that WIM imaging is ready

The **WIM imaging readiness** box shows what is missing before a task needs it.
The box is on **Boot** → **WinPE Boot Media** → **Overview**. It is also on the
edit page of a WinPE media and of a WIM image:

| Page | Where the box is | Storage nodes in the box |
|---|---|---|
| **WinPE Boot Media**, [[management/web/winpe-media#Overview\|Overview]] | At the top of the page | Every enabled storage node |
| **WinPE Boot Media**, edit page of a media | Below the media form | Every enabled storage node |
| **Images**, edit page of a WIM image | The **WIM imaging readiness** tab | The enabled nodes of the storage groups of the image |

For an edition image, the tab shows the nodes of the
[[#Several images from one WIM file|image that holds the file]], for a deploy
only. You see this tab only if you can see that image.

### What each line means

Each line has one of these labels. A line that is not **Ready** can also give
the reason.

| Label | Meaning |
|---|---|
| **Ready** | The setting is correct. |
| **Missing** | A setting is not set or is not correct. |
| **Unknown** | FOG cannot tell. `Could not check` means that the check failed. |
| **Information** | A note. |

A **Missing** or **Unknown** line can have an **Open the page** link to the page
that fixes it. You see the link only if you can open that page.

The first lines are about the FOG server. They include the https web address
and the TLS pin of the server. The **Use for WIM imaging** setting of a WinPE
media can also change what the box shows.

The other lines are about each storage node. A node with the
**Takes captures** mark also has the checks for a capture:

| Check | Nodes |
|---|---|
| **Serve images over HTTPS** is on. | All |
| The node has a TLS pin. | All |
| The node has an IP address. | All |
| **Accept captures over HTTPS** is on. | **Takes captures** |
| The FTP path of the node is its image path. | **Takes captures** |

If a node has no IP address or no TLS pin, the box says what to set first.
The button does not change such a node. If the node is the FOG server, set up
HTTPS for the server first.

The box can also show these lines for **Storage nodes**:

- `There is no enabled storage node.`
- `There is no enabled storage node for this image.`
- `No enabled storage node takes captures.` An edition image does not show this line.

`Other storage nodes are not shown` means that your account cannot see every
node.

The box cannot see everything. A deploy can still be refused because the node
has no verified copy of the image. A plugin can also choose another node at
boot. When the box loads, FOG does not contact a storage node.

### Turn on for WIM imaging

The **Turn on for WIM imaging** button turns on the missing settings on the
storage nodes. It shows only when there is something to turn on.

1. Click **Turn on for WIM imaging**. The dialog lists each storage node and each setting that will change.
2. Click **Turn on** to make the changes, or **Cancel**.

The button changes only these settings:

- It turns on **Serve images over HTTPS** on a node with a TLS pin.
- It turns on **Accept captures over HTTPS** only on a node that takes captures.

It turns nothing off. It does not change a path, a pin or a certificate. It
does not check **Use for WIM imaging** on a WinPE media.

>[!warning] The settings apply to the whole storage node
>They apply to every image, snapin and boot file on the node, not only to WIM images.

If the settings change after the dialog made its list, FOG changes nothing. It
shows `The settings changed after the list was made. Nothing was changed. Check
the new list.`

FOG saves one node at a time and writes one audit entry for each node
(`storagenode.wim.turnedon`). A node that fails does not stop the others. The
message names the nodes that changed and the nodes that did not.

### Permissions for the box and the button

| To do this | You need |
|---|---|
| See the box on the WinPE Boot Media Overview or on a media | `winpe.view` |
| See the box on an image | `image.view` |
| See the lines of storage nodes | `storagenode.view`. The box shows only the nodes that your storage node list shows. |
| Use the button on the WinPE Boot Media Overview or on a media | `winpe.edit` and `storagenode.edit` |
| Use the button on an image | `image.edit` and `storagenode.edit` |

The button changes only the nodes that you can edit.

### The warning on a new WIM task

With a complete WinPE media set to **Use for WIM imaging**, FOG still creates a
WIM task when the server or its nodes are not ready. The message that confirms
the new task then adds a warning. This applies to a task for one host, for
several hosts, and for a group.

If you have `image.view` and can see the image, the warning has a link to the
box. That message stays until you close it. The warning names no storage node.

The host boots later. So the warning checks the site nodes of every network,
and it can warn about a site that the host does not use.

## Capture

1. Boot the source computer into Windows and shut it down with `shutdown /s /t 0`. A restart or a Fast Startup shutdown leaves the volume hibernated.
2. Disable BitLocker on the source computer before the shutdown.
3. Assign the WIM image to the host and start a **Capture** task.
4. Boot the host from the network. WinPE starts, the script runs, and the progress shows in FOG. A host with the FOG Agent can do this step itself, see [[#Start WinPE without a network boot|Start WinPE without a network boot]].

The capture writes `image.wim` and `image.json` to the image folder on the
storage node. The Windows volume needs free space for the capture. The free
space must be 70 % of the used bytes of the volume.
With less, the capture stops before it writes anything. For a computer that is
almost full, use an image with the Partclone engine: it needs no local copy.

## Import an existing WIM file

You can import an existing `install.wim` into a WIM image and choose the
edition to deploy. You do not need a capture. You need the permission
`image.edit`.

1. Create a WIM image, as in [[#Set up WIM imaging|Set up WIM imaging]]. Give the image its own folder.
2. Open the image and click the **WIM File** tab. The tab shows the **Storage Node** and the **Folder** of the image.
3. Copy the file to that folder on that node, which is a master storage node. Name the file `image.wim`.
4. Click **Read file**. The tab lists each edition, with its **Index**, **Name**, **Edition**, **Architecture** and **Size**.
5. Select one edition and click **Import**.

An edition that FOG cannot import has no selection button. The list shows the
reason below its name.

The import stores the index, the applied size and the architecture of the
edition. The tab then shows `This image uses index <index> of the imported file.`
A deploy applies that index, and it uses the applied size for its disk check.

You can deploy the image after the **FOGImageVerify** service verifies it on
the storage node. The service does this at its next
[[1.6/management/web/images#The FOGImageVerify service|full pass]]. Check the **Integrity** tab. If `image.wim` changes before
that, the image stays not verified. Import the file again.

If the web server cannot read the file, the import gives read access to the
file on the node. If the import then fails, FOG puts the old file mode back. If
that also fails, the log names the node, the path and the mode.

### When a WIM image is Not Verified

FOG must know which edition `image.wim` holds. So a WIM image can deploy only
after a FOG capture or an import. The **Integrity** tab gives the reason:

| Message | What to do |
|---|---|
| `FOG did not capture this WIM image, and has no record of an import. This image cannot be deployed until you click Read file and then Import on its WIM File tab.` | Import the file. You see this after you copy an `image.wim` into the folder without an import. |
| `image.wim changed after it was imported, or its storage group has another master node now. This image cannot be deployed until you import the file again.` | Import the file again. |

A restore of an archived generation can show the same messages. The restore
gives the files back, but you must import the file before you can deploy it.

### When FOG refuses the file

A refusal changes nothing. FOG shows the reason in these cases:

- The file is an ESD file, a split file or an incomplete file. See [[kb/troubleshooting/wim-import-refuses-esd-split-incomplete|WIM import refuses an ESD, split or incomplete file]].
- The file is a link.
- The file changed while FOG read it.
- Another image uses the folder. Put one image in each folder.
- The image has an active task, or a capture of the image is still landing.
- A capture, a WIM import or a remote pull is changing the files of the image. Try again when it is done.
- The image, its path or its storage node changed during the import. Nothing was imported. Try again.
- The folder or the file is not the one that **Read file** showed. Click **Read file** again.
- FOG cannot open the file or the folder. The message names the path. Give the FOG user of the node read access to it.

The reason stays on the tab until the next **Read file** or **Import**.

## Several images from one WIM file

One `install.wim` can hold several editions, for example Home and Pro. You can
make one image for each edition. All these images use the one `image.wim` file
on disk. You copy the file one time.

This page uses two names:

- The **image that holds the file** has the folder with `image.wim`.
- An **edition image** has its own name and its own index of that file. It has no folder, no storage group and no files.

### Make an edition image

You need the permissions `image.create` and `image.edit`.

1. [[#Import an existing WIM file|Import an existing WIM file]] into an image. This image now holds the file.
2. Wait until the **FOGImageVerify** service verifies that image. Check the **Integrity** tab.
3. Click the **WIM File** tab of that image.
4. Click **Read file**.
5. Select one edition.
6. Type a name in **Name of the new image**.
7. Click **New image from this edition**.

FOG answers `Image added!`. The tab lists the new image with its **Index**.

The name field and the button show only when the image has an imported file.

If you click **New image from this edition** after an import and before the
verification, FOG refuses and answers:

`FOG has not verified the imported file yet. Try again in a few minutes.`

The verification is part of a
[[1.6/management/web/images#The FOGImageVerify service|full pass]]. Check the
**Integrity** tab, and try again after the verification. If
`image.wim` is not the imported file, the answer is different:

`image.wim is not the file that was imported and verified. Import it and wait for the verification.`

**Use this edition** can give the same two answers. See
[[#After a new import or capture|After a new import or capture]].

The edition must have the same processor architecture as the image that holds
the file. The new image starts with the same operating system and WIM settings
as that image.

The edit page of an edition image has fewer tabs: **General**, **WIM File**,
**WIM imaging readiness**, **Associations** (only **Hosts**) and **Information**. You can change its
**Image Name**, **Image Description**, **Image Protected** and
**Image Enabled**. The **General** tab shows `Uses the WIM file of image %s.`

Assign an edition image to a host and deploy it, as in [[#Deploy|Deploy]].

### Unicast deploy only

An edition image deploys by unicast only. You cannot capture to it. You cannot
use it for multicast. You cannot pull an edition image from another FOG server.

An unregistered or pending computer can also deploy an edition image, as it can
any WIM image. Start the deploy from the boot menu, with a login or a boot PIN.
The deploy must start from the main FOG server.

| Action | Message |
|---|---|
| A capture to an edition image | `Image %s uses the WIM file of another image, so only a unicast deploy can use it.` |
| A multicast of an edition image | `WIM images do not support multicast.` |
| A change of the type of an edition deploy task to a type that is not a unicast deploy | `This task deploys one edition of a WIM file. Its type cannot change to %s.` |

### Access to an edition image

A deploy of an edition image sends the file of another image. So when a limit
controls which images a user sees, the user needs both images:

- the edition image, and
- the image that holds the file.

Without both, FOG refuses the deploy. The user also cannot give the edition
image to a host. [[1.6/management/web/site-scoping|Site scoping]] alone does
not limit images.

A user who cannot see the image that holds the file sees
`Uses the WIM file of another image.` on the edition image.

### After a new import or capture

A new file can have another Windows edition at the same index. So after a new
import or capture of the file, choose the edition of each edition image again.
The **WIM File** tab of the image that holds the file marks each one with
`Choose the edition again`.

A capture or a new **Image Path** removes the import. Import the file again
first. Then wait for the **FOGImageVerify** service.

Do these steps for each edition image:

1. Open the edition image and click the **WIM File** tab.
2. Click **Read file**.
3. Select the edition.
4. Click **Use this edition**. FOG answers `Image updated!`.

A deploy before you choose again is refused:

`The WIM file changed after %s chose its edition. Choose the edition again on the WIM File tab of this image.`

A task that waited while the file changed is refused at boot:

`The WIM file changed after this task was created. Create the task again.`

Cancel that task, and create it again after you choose the edition.

### Other refused deploys

| Message | Cause |
|---|---|
| `Image is not enabled` | The edition image is not enabled. This also applies when its task was already queued. The boot menu also shows it when the image that holds the file is disabled after the task was queued. |
| `The image that holds the WIM file of %s is missing or not enabled.` | Enable the image that holds the file. |
| `The image that holds the WIM file of %s has no imported file.` | Import the file into the image that holds it. |

### An import while a task waits

A queued or running task of an edition image blocks an import on the image that
holds the file. It also blocks a new **Image Path** on that image. FOG shows:

`This image has an active task. Wait for it or cancel it, then import again.`

Wait for the task, or cancel it.

### Delete

When you delete an edition image, FOG cancels its queued and running tasks. The
file stays, because it belongs to the other image.

You cannot delete only the image that holds the file while an edition image
uses it.
You have two options:

- Delete the edition images first. Then delete the image that holds the file.
- Select that image and all its edition images, and delete them in one delete.
  FOG deletes the edition images first.

If one edition image is not in the selection, FOG refuses the delete and
deletes nothing. An edition image that your account cannot see also blocks the
delete, and FOG does not name it. FOG shows one of these messages, with the
name of the image that holds the file:

- `%1$d image uses the WIM file of image %2$s. Delete it first.`
- `%1$d images use the WIM file of image %2$s. Delete them first.`

If you deleted the image that holds the file and its edition images in one
delete, restore that image first. Use
[[1.6/management/web/config#Recently Deleted|Recently Deleted]]. Then restore
the edition images.

### Windows product keys

With the [[1.6/management/web/plugins|Windows Key plugin]], a deploy of an
edition image gives the host the key of that edition image. FOG does not use
the key of the image that holds the file. Associate one key with each edition
image: open the key, click **Associations**, then **Images**. When an image has no
key, or more than one key, the host keeps its key. This needs fog-plugins
v1.6.51 or later.

## Change the imaging engine of an image

An image can change from **Partclone** to **WIM (WinPE)**, or back. Use the
**Change engine** button on the **General** tab of the image. FOG resets the
settings of the old engine, such as **WIM Compression** and the recovery
partition option. **Turn off Fast Startup** keeps its value. For an image that
has data, FOG first
[[1.6/management/web/images#Change the engine of an image that has data|deletes its files]].
You cannot restore the deleted files.

FOG first checks every enabled storage node. It does not check a disabled node
that it does not deploy from. Delete the old files on such a node before you
enable it again. See
[[1.6/management/web/images#Change the imaging engine|Change the imaging engine]]
for the steps, the `.mntcheck` file and the other limits.

After a change to **WIM (WinPE)**, capture the image or
[[#Import an existing WIM file|import a WIM file]] before you deploy it.

## Change the path of a WIM image

A verified copy belongs to the files in one folder. So after you change the
**Image Path**, the old copy does not count:

- A captured image can deploy again after the **FOGImageVerify** service verifies it in the new folder. The service does this at its next full pass.
- An imported image also loses its import. Import the file again.

A change of only the slashes at the start or the end of the path keeps the import.

FOG refuses a new path while the image has an active task:

```
This image has an active task. Wait for it or cancel it, then change the path again.
```

## Deploy

1. Assign the WIM image to the host.
2. Start a **Deploy** or a **Deploy - No Snapins** task.
3. Boot the host from the network, or let the FOG Agent start WinPE.

Quick Registration with a WIM image restarts the computer once and then
deploys.

The deploy erases the target disk. The script checks that the disk is large
enough before it changes the disk.

### Choose the target disk at the computer

A WIM deploy can ask for the target disk at the computer. Tick
**Choose the target disk at the client** when you create the task. See
[[management/web/tasks#Choose the target disk at the client|Choose the target disk at the client]].

>[!warning] Use this option only when a person is at the computer
>Each stop of the menu leaves the computer at a command prompt. This also applies when the FOG Agent started the task.

The WinPE script shows the menu by these rules:

| The task sends | The script shows the menu |
|---|---|
| `diskselect=1` | Always, also with one disk. It overrides the **Host Primary Disk**. |
| `diskselect=multi` | Only with two or more disks and no **Host Primary Disk**. |
| no `diskselect` | Never. The script picks the disk. |

The checkbox sends `diskselect=1`. The boot menu **Deploy Image** sends
`diskselect=multi` when `FOG_DISKSELECT_CONSOLE` is on. See
[[management/web/tasks#Ask for the disk at the boot menu|Ask for the disk at the boot menu]].
A capture never shows the menu.

The boot menu **Deploy Image** also asks on an unregistered or pending computer.
`FOG_DISKSELECT_CONSOLE` must be on, and `FOG_NONREG_DEVICE` must be empty. An
unattended boot PIN does not ask.

The menu lists the disks that have a size, are not read-only and are not the
WinPE boot disk. External and removable disks are at the end of the list. The
menu numbers start at 1. They are not the Windows disk numbers.

```text
Choose the disk for image <image name>:
  1) Disk <number>  <size> GiB  <model>  S/N <serial>  [<connection>]
WARNING: Everything on the selected disk will be erased.
Type the number of the disk, or c to cancel (5 minute timeout):
```

- Type the number of the disk, or type `c` to cancel.
- You have 5 minutes to answer. Three wrong answers stop the task.
- An external or removable disk needs a second answer. Type `yes` in lowercase.

The script stops before it changes any disk in these cases:

| Cause of the stop | Message |
|---|---|
| You type `c`. | `The target disk selection was canceled. No disk was changed.` |
| You give no disk number in 5 minutes. | `No target disk was selected in 5 minutes. No disk was changed.` |
| You give three wrong answers. | `Three wrong answers at the target disk menu. No disk was changed.` |
| You do not type `yes` for an external or removable disk. | `The deploy to the external disk was not confirmed. No disk was changed.` |
| The script cannot read the keyboard. | `The target disk menu has no keyboard input. No disk was changed.` |

### The disk layouts

The script partitions the disk by the firmware of the host.

| Firmware | Partition table | Partitions |
|---|---|---|
| UEFI | GPT | EFI system, 260 MiB, FAT32, letter `S:`. MSR, 16 MiB. Windows, NTFS, letter `W:` |
| BIOS | MBR | System, 100 MiB, NTFS, active, letter `S:`. Windows, NTFS, letter `W:` |

The script also makes a temporary partition at the end of the disk. Its label
is **FOG staging**, and its letter is `T:`. The deploy downloads `image.wim` to
this partition. DISM applies the image from it to `W:`. The script then deletes
the partition and gives its space to Windows. The final disk has no staging
partition.

The deploy makes no recovery partition, unless you
[[#Create a recovery partition|turn that option on]].

### Create a recovery partition

A WIM image can add a recovery partition with the Windows Recovery Environment
(WinRE). The option is off by default. To turn it on, open the image, check
**Create a recovery partition** and save. The option is also on the page that
creates a WIM image.

The deploy then adds one partition directly after the Windows partition:

| Firmware | Recovery partition |
|---|---|
| UEFI | NTFS, GPT recovery type, hidden, no drive letter |
| BIOS | NTFS, partition type 27, hidden, no drive letter |

- **Size:** the size of `winre.wim` plus 270 MiB, and 990 MiB or more.
- **Disk check:** the deploy reserves 2048 MiB or more at the end of the disk
  while it runs. So a very small image can need a slightly larger disk.
- **Source:** the deploy copies `\Windows\System32\Recovery\winre.wim` from the
  image. With the option on, a capture puts this file into the image. See
  [[#winre.wim at capture|winre.wim at capture]].

#### winre.wim at capture

Windows can keep `winre.wim` on the recovery partition and not on the Windows
volume. With **Create a recovery partition** on, a capture then takes the file
from a recovery partition of the same disk. You do not have to move the file
first.

- The script copies the file to `\Windows\System32\Recovery` on the source
  computer. It removes the copy when the capture ends, also after a failure.
- The file on the recovery partition does not change.
- When the script makes the copy, `\Windows\System32\Recovery\ReAgent.xml` is
  not in the image. The `ReAgent.xml` file on the source computer stays.

In the cases below, the capture puts a warning in the task log and continues
without the file. A deploy of that image then makes no recovery partition.

| Warning | Cause |
|---|---|
| `This Windows volume has no winre.wim, so a deploy of this image makes no recovery partition.` | No recovery partition of the disk has a `winre.wim` that the script can read. A file on a locked BitLocker volume is an example. `X:\fogwinpe.log` gives the reason for each partition that the script could not read. The BitLocker check comes later and can stop the capture. See [[kb/troubleshooting/wim-capture-bitlocker\|WIM capture finds a BitLocker signature]]. |
| The same warning, followed by `<N> recovery partitions of the disk have one, and FOG cannot tell which one is right.` | More than one recovery partition has the file. |
| `The Windows volume has no room for a copy of winre.wim (<N> bytes) from the recovery partition, so a deploy of this image makes no recovery partition.` | The volume does not have room for the copy in addition to the [[#Capture\|free space that the capture needs]]. |
| `winre.wim could not be copied from the recovery partition (<reason>), so a deploy of this image makes no recovery partition.` | The copy failed. The warning gives the reason. |

After the deploy:

- **State:** the deploy enables WinRE, with or without Sysprep. To see the
  state, run `reagentc /info` in Windows.
- **Permissions:** only administrators and the system can open or change the
  files of WinRE.

A failed recovery step does not fail the deploy, because Windows is already
installed. The task log shows one of these warnings.
Windows works in each case:

| Warning | What to do |
|---|---|
| `No recovery partition was made: the image has no winre.wim in \Windows\System32\Recovery. Windows is installed.` | Capture the image again with **Create a recovery partition** on. If the capture puts a [[#winre.wim at capture\|warning]] in its task log, remove the cause and capture again. |
| `No recovery partition was made: drive letter R: is in use in WinPE. Windows is installed.` | Remove the device that uses the letter `R:` and deploy again. |
| `No recovery partition was made: winre.wim is too large for the reserved space. Windows is installed.` | Use an image with a smaller `winre.wim`. |
| `No recovery partition was made: diskpart failed (exit <code>). Windows is installed.` | Deploy again. The cause shows on the screen of the computer during the deploy. |
| `No recovery partition was made: winre.wim could not be copied. Windows is installed.` | Deploy again. The cause shows on the screen of the computer during the deploy. |
| `No recovery partition was made: reagentc failed (exit <code>). Windows is installed.` | Deploy again. The cause shows on the screen of the computer during the deploy. |
| `The recovery partition was made, but FOG could not confirm that Windows uses it. Run reagentc /info in Windows.` | Run `reagentc /info` in Windows. If WinRE is disabled, run `reagentc /enable`. |
| `The recovery partition was made, but Windows RE was not enabled (exit <code>). Run reagentc /enable as administrator in Windows.` | Run `reagentc /enable` in a command prompt as administrator. |
| `The recovery partition was made, but it could not be hidden (diskpart exit <code>).` | Windows can show the partition with a drive letter. Remove the letter in Disk Management. |

A warning can end with `Some disk space was not given back to Windows.` Extend
the Windows partition in Disk Management to use that space.

### Turn off Fast Startup

A WIM deploy can turn off Fast Startup in the deployed Windows. A shutdown there
is then a full shutdown. The option is off by default. To turn it on, open the
image, check **Turn off Fast Startup** and save. The option is also on the page
that creates an image. An
[[#Several images from one WIM file|edition image]] uses the option of the image
that holds the file.

A Partclone image has the same option. For that image, see
[[1.6/management/web/images#Turn off Fast Startup|Turn off Fast Startup]] on the
Images page.

With the option on:

- **Deploy:** as its last step, the deploy sets `HiberbootEnabled` to 0 in the
  deployed Windows. This works for a captured image and for an imported WIM
  file.
- **Source and file:** the source computer and `image.wim` do not change.
- **Capture:** the script does not check whether Fast Startup is on, so it gives
  no warning about it. The [[#Capture|capture steps]] stay the same.

A failure to turn off Fast Startup does not fail the deploy, because Windows is
already installed. The task log shows this warning:

`Fast Startup was not turned off in the deployed Windows: <reason>`

Turn off Fast Startup in Windows, or deploy again.

## Start WinPE without a network boot

A Windows host that runs the FOG Agent v0.1.53 or later can start WinPE from
its own disk. The host needs no PXE and no DHCP options for the task. There is
no setting for this. The **Task Reboot** module must be on for the host.

1. The agent downloads the WinPE media and the FOG script while Windows runs.
2. The agent checks the size and the SHA-256 of each file against the values in
   its own task reply. It then adds the FOG files to its copy of `boot.wim`.
3. The agent checks its copy again and restarts the computer into WinPE once.

The storage node is chosen when WinPE asks for its task, by the same rules as
in the boot menu. This includes the site of the host.

**Shared network adapters:** the server tells the agent the MAC address of its own
host, so WinPE starts only the task of that host. This needs FOG 1.9 and a FOG Agent
newer than v0.1.57. With an older agent, WinPE asks with the address of the
network adapter, which can belong to another host.

**The host uses the network boot instead** when one of these is true:

- The host has no MAC address that FOG can use. The boot screen then says why, see
  [[task-does-not-start-mac|The Task Does Not Start]].
- BitLocker protects or encrypts the Windows volume.
- The volume does not have free space for twice the size of `boot.wim` plus
  2 GiB.
- The computer is not an x64 computer with x64 Windows.
- The computer is in BIOS mode and starts from the network first. The files
  are ready, but the computer never reads them.
- A user can replace or rename a folder above the staged files, or one of these
  folders is a link.
- A file does not match its SHA-256.
- WinPE started from the disk but stopped before the task began. The computer
  returns to Windows, and the agent tries the network boot once.

The server offers the local start only when the WinPE media is ready. If the
server is still checking a new capture, the agent uses the network boot first.
If the task still waits when the media is ready, the agent then tries the local
start once. A task gets no more than three restarts: network, local, network.

The agent writes the reason to its log. See
[[management/web/fog-agent#Reboots into an imaging task|Reboots into an imaging task]].

## Limits

- The task is unicast. A WIM image cannot use multicast.
- The forms that make a multicast session do not offer a WIM image. The
  **Deploy** form of a group still offers every image.
- The page of a WIM image has no **Multi-Cast** button. On the image list, FOG
  disables the button for a WIM image.
- The task types are **Deploy**, **Deploy - No Snapins** and **Capture**.
- A capture needs a registered host. An unregistered or pending computer can
  only deploy, from the boot menu. It cannot capture, join a multicast, run a
  debug deploy or deploy a WIM image by hardware model.
- A WIM image can allow remote pull. Another FOG server can then pull it. See
  [[remote-fog-servers#WIM images|WIM images on Remote FOG Servers]].
- **Update firmware first** is not offered.
- The Host Primary Disk is a serial or a WWN. A Linux name such as `/dev/sda` is refused.
- Files that exist only in the cloud, such as OneDrive Files On-Demand, stop the capture.

See [[tasks#Tasks for a WIM image|Tasks for a WIM image]].

## Fix a refused task

FOG shows a message when it refuses a WIM task. Each message has an entry.

**FOG refuses to create the task**

| Message | Entry |
|---|---|
| `WIM images do not support multicast.` | [[kb/troubleshooting/wim-no-multicast\|WIM images do not support multicast]] |
| `WIM images support only deploy and capture tasks.` | [[kb/troubleshooting/wim-only-deploy-and-capture\|WIM images support only deploy and capture tasks]] |
| `A WIM task needs a registered host.` | [[kb/troubleshooting/wim-needs-registered-host\|A WIM task needs a registered host]] |
| `WIM tasks do not support firmware-first deploys.` | [[kb/troubleshooting/wim-no-firmware-first\|WIM tasks do not support firmware-first deploys]] |
| `No complete WinPE media is set to "Use for WIM imaging".` | [[kb/troubleshooting/wim-no-media-flagged\|No WinPE media is set to Use for WIM imaging]] |

**The boot menu refuses the task**

| Message | Entry |
|---|---|
| `No complete WinPE media is set to "Use for WIM imaging".` | [[kb/troubleshooting/wim-no-media-flagged\|No WinPE media is set to Use for WIM imaging]] |
| `A WIM task needs a registered host.` | [[kb/troubleshooting/wim-needs-registered-host\|A WIM task needs a registered host]] |
| `WIM images support only deploy and capture tasks.` | [[kb/troubleshooting/wim-only-deploy-and-capture\|WIM images support only deploy and capture tasks]] |
| `A WIM deploy to an unregistered computer cannot use the kernel argument %s. Register the computer, or remove the argument.` | [[kb/troubleshooting/wim-needs-registered-host#A kernel argument stops the deploy\|A kernel argument stops the deploy]] |
| `A WIM deploy to an unregistered computer must start from the main FOG server.` | [[kb/troubleshooting/wim-needs-registered-host#Other refusals for an unregistered computer\|Other refusals for an unregistered computer]] |
| `WIM imaging needs an https web address with a TLS pin for the FOG server.` | [[kb/troubleshooting/wim-needs-https-web-address\|WIM imaging needs an https web address]] |
| `WIM imaging needs "Serve images over HTTPS" on the storage node %s.` | [[kb/troubleshooting/wim-node-needs-serve-https\|WIM imaging needs Serve images over HTTPS]] |
| `WIM capture needs "Accept captures over HTTPS" on the storage node %s.` | [[kb/troubleshooting/wim-node-needs-accept-captures-https\|WIM capture needs Accept captures over HTTPS]] |
| `WIM capture needs the FTP path of the storage node %s to be its image path.` | [[kb/troubleshooting/wim-node-ftp-path-not-image-path\|WIM capture needs the FTP path to be the image path]] |
| `WIM imaging needs a TLS pin for the storage node %s.` | [[kb/troubleshooting/wim-node-needs-tls-pin\|WIM imaging needs a TLS pin for the node]] |
| `WIM deploy needs a verified copy of the image on the storage node %s.` | [[kb/troubleshooting/wim-deploy-no-verified-copy\|WIM deploy needs a verified copy of the image]] |
| `WIM imaging needs an IP address for the storage node %s.` | [[kb/troubleshooting/wim-node-needs-ip-address\|WIM imaging needs an IP address for the node]] |
| `WIM imaging found no usable storage node for this task.` | [[kb/troubleshooting/wim-no-usable-storage-node\|WIM imaging found no usable storage node]] |

**The WinPE script stops**

| Message | Entry |
|---|---|
| `Found a BitLocker signature on <volume>. Disable BitLocker before capturing an image.` | [[kb/troubleshooting/wim-capture-bitlocker\|WIM capture finds a BitLocker signature]] |
| `Windows is hibernated or shut down with Fast Startup; shut it down with "shutdown /s /t 0" and capture again.` | [[kb/troubleshooting/wim-capture-hibernated\|WIM capture finds a hibernated Windows]] |
| `The disk is too small for this image: it has <N> bytes and the image needs <M>. The disk was not changed.` | [[kb/troubleshooting/wim-deploy-disk-too-small\|WIM deploy finds the disk too small]] |
| `Host Primary Disk names a Linux device (<spec>); set a serial or WWN for a WIM deploy.` | [[kb/troubleshooting/wim-deploy-linux-primary-disk\|WIM deploy refuses a Linux Host Primary Disk]] |
| `This WinPE media has no PowerShell storage cmdlets; add WinPE-StorageWMI.` | [[kb/troubleshooting/wim-media-no-storage-cmdlets\|WIM task stops, no PowerShell storage cmdlets]] |
| `<N> files on the Windows volume are only in the cloud ...` | [[kb/troubleshooting/wim-capture-cloud-only-files\|WIM capture finds files that are only in the cloud]] |
| `The Windows volume has <F> GiB free, and the capture needs <N> GiB (70 % of the <U> GiB used) for a temporary copy.` | [[kb/troubleshooting/wim-capture-not-enough-free-space\|WIM capture needs more free space]] |

When the script fails, it opens a command prompt. The full log is
`X:\fogwinpe.log`. The script also reports the failure to the server, and the
text shows in the task log.
