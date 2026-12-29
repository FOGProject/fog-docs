---
title: WinPE Boot Media
aliases:
    - WinPE Boot Media
    - WinPE Media
    - WinPE Boot Media Management
    - Boot Windows PE from FOG
description: Upload the three files that wimboot needs, then boot Windows PE from an iPXE menu entry
context_id: winpe-media
tags:
    - 1_8-changes
    - 1_9-changes
    - management
    - web-management
    - boot-menu
    - windows
---

# WinPE Boot Media

>[!info] Applies to FOG 1.8 and later
>WinPE boot media does not exist in FOG 1.7 and earlier. In those versions,
>use the manual `wimboot` recipe in
>[[kb/customization/ipxe#Adding a WindowsPE based image|Adding a WindowsPE based image]].

A **WinPE boot media** is a name, a description and three files. FOG stores the
files on the server. An iPXE menu entry can then boot Windows PE from them.
You type no iPXE lines.

FOG ships `wimboot` with the server. `wimboot` is the program that loads a
Windows PE image over the network. It works on BIOS and UEFI clients. FOG does
not export a Windows installation share. To run Windows Setup, see
[[#Customizing startnet.cmd]].

## Permissions

The page uses the `winpe` permission. Set it on a role. See
[[roles|Roles & Permissions]].

| Permission | What it allows |
| --- | --- |
| `winpe.view` | See the Overview, the list and the edit page |
| `winpe.create` | Upload a new set of media |
| `winpe.edit` | Change the name or the description, and replace files |
| `winpe.delete` | Delete a set of media |

No role has `winpe` after an upgrade. Only a role with full access has it until
an administrator grants it. Grant it with care: a user who can upload media
chooses what a client boots, with no login.

The **WinPE media** choice on an iPXE menu entry needs only the iPXE menu
permissions. It lists names and states, and it gives no access to the files.

## Overview

**Boot** → **WinPE Boot Media** → **Overview** is the first entry of the
**WinPE Boot Media** menu. The page shows the **WIM imaging readiness** of the
server and a summary of one media at a time. It needs `winpe.view`.

The **WIM imaging readiness** box is at the top of the page. It is about the
whole server, so it does not change when you select a media. Its
**Turn on for WIM imaging** button needs `winpe.edit` and `storagenode.edit`.
See [[management/web/wim-imaging#Check that WIM imaging is ready|Check that WIM imaging is ready]].

The list of media is on the left:

- Type in **Search boot media** to filter the list by name. `%` and `_` are
  ordinary characters in the search.
- The list shows at most 200 media.
- A yellow badge shows the number of files that a media does not have. A media
  that is **Ready** has no badge.

Click a media to show its summary on the right: its name, which opens the edit
page, its description, and these items:

| Item | What it shows |
| --- | --- |
| **Status** tile | **Ready** or **Incomplete** |
| **WIM imaging** tile | **On** or **Off** |
| **Total size** tile | The size of the stored files together |
| **Files** card | The **Size** and the **SHA-256** of each of the three files. A missing file shows `Not uploaded yet.` |
| **Used by** card | The iPXE menu entries that boot the media, and whether a WIM task boots it now |

In the **Used by** card:

- The entry that FOG added for the media has an **Automatic** mark. See
  [[#The WinPE submenu (FOG 1.9)|The WinPE submenu]].
- The entry names are links only if you have `ipxe.view`.
- With no entry, the card shows `No iPXE menu entry boots this media.`
- The last line is about WIM tasks. It shows
  `A WIM deploy or capture task boots this media now.` or
  `A WIM deploy or capture task does not boot this media now.` An ARM client and
  a 32-bit UEFI client cannot run a WIM task. See
  [[#Use for WIM imaging (FOG 1.9)|Use for WIM imaging]].

The summary refreshes every 10 seconds. If the media is deleted while its
summary is open, the page shows `This boot media no longer exists.` and the
refresh stops.

## Which files to upload

`wimboot` needs three files. FOG stores them under fixed names and never uses
the name of the file that you upload.

| Form field | Stored as | Where it comes from |
| --- | --- | --- |
| **BCD store (bcd)** | `bcd` | `boot/bcd` in a Windows ISO. `media\Boot\BCD` in a WinPE folder that the Windows ADK made with `copype`. |
| **boot.sdi** | `boot.sdi` | `boot/boot.sdi` in a Windows ISO. `media\Boot\boot.sdi` in a `copype` folder. |
| **boot.wim** | `boot.wim` | `sources/boot.wim` in a Windows ISO. `media\sources\boot.wim` in a `copype` folder. A WinRE image also works. |

Extract the ISO on your workstation and upload the three files. FOG does not
take the ISO. Take all three files from the same media: the BCD store has to
match the `boot.wim`.

An installed Windows 10 or 11 also has a set that boots Windows RE:

| Form field | Path on the installed Windows |
| --- | --- |
| **BCD store (bcd)** | `C:\Windows\Boot\DVD\EFI\BCD` |
| **boot.sdi** | `C:\Windows\Boot\DVD\EFI\boot.sdi` |
| **boot.wim** | `C:\Windows\System32\Recovery\Winre.wim`, or `\Recovery\WindowsRE\Winre.wim` on the recovery partition |

FOG's own tests booted Windows RE on a UEFI client from this set. If your media
has a different layout, find the three files by name.

## Create a set of media

1. In the sidebar, click **WinPE Boot Media**, then
   **List All WinPE Boot Media**.
2. On the list, click **Add**. The **Create New WinPE Boot Media** dialog
   opens.
3. Enter a **Name** and, if you want, a **Description**.
4. Choose the **BCD store (bcd)**, **boot.sdi** and **boot.wim** files.
5. Save the form.

In FOG 1.9 and later, the sidebar has no **Create New WinPE Boot Media**
entry, but a bookmark to that page (`?node=winpe&sub=add`) still works. In FOG
1.8, the entry opens the same form as a page. The dialog and the page check the
name and the files in the same way. Both show the progress of a large upload.
After a create from the dialog, the list is read again.

FOG refuses a set that has fewer than three files:
`Choose all three files: the BCD store, boot.sdi and boot.wim.`

The list shows each set with a **Status**:

| Status | Meaning |
| --- | --- |
| Ready | All three files are stored. |
| Incomplete: upload all three files | A file is missing. An iPXE entry that uses this set is hidden. |

### What FOG checks

FOG reads the first bytes of each file. It does not use the file name.

| File | The file must start with |
| --- | --- |
| BCD store | `regf` (a Windows registry hive) |
| boot.sdi | `$SDI0001` |
| boot.wim | `MSWIM` |

A file that fails the check is refused with this message. The file name is
`BCD store (bcd)`, `boot.sdi` or `boot.wim`:

```
The file for boot.wim is not the right kind of file. Its first bytes do not match.
```

A file that the web server or PHP will not accept fails with:

```
The upload of boot.wim failed. The file may be larger than the server accepts.
```

The installer sets the web server and PHP to accept request bodies up to 3000
MiB. The form sends the files you choose in one request, so their total must
fit. A `boot.wim` is often several hundred MiB. If a custom web server in front
of FOG has a lower limit, raise it.

If FOG says `Choose all three files` although you chose them, PHP has a lower
limit. See [[upload-refused-php-limit|Upload Refused by the PHP Limit]].

## Where FOG stores the files

FOG sends the files to the storage host over SFTP, with the same login as the
Kernel Update page. The files are at:

```
/opt/fog/winpe/<id>/bcd
/opt/fog/winpe/<id>/boot.sdi
/opt/fog/winpe/<id>/boot.wim
```

`<id>` is the number of the set. The row in the database holds the SHA-256 hash
and the size of each file. FOG writes the hashes last, so a half-written set
shows **Incomplete** and is never offered to a client.

The web server serves this folder at `service/ipxe/winpe/`, with PHP off. It
needs **no login**, like the FOS kernels. iPXE cannot sign in.

>[!warning] Anyone who can reach the boot URL can download these files
>Do not put a password, a key or any secret in the `boot.wim`, in the BCD store
>or in a script inside the image. See [[#Security]].

## Edit and delete

Open a set from the list to change its **Name** and **Description**. A file
input that you leave empty keeps the stored file. A file that you choose
replaces the stored one. You can replace one, two or all three files. The page
shows the size and the SHA-256 hash of each stored file.

When you click **Update** with a new file, the edit page stays open. It shows
the new size and SHA-256 hash under each file input, and it clears the file
inputs. A large upload shows its progress.

While a replace runs, the set shows **Incomplete**, and an entry that uses it
is hidden from the boot menu. If the replace fails, FOG puts the old files
back. If it cannot, the set stays **Incomplete**, and you upload all three
files again. Only one change to a set can run at a time. A second change shows
`Another change to this WinPE media is in progress. Try again when it finishes.`

**Delete** removes the folder from the storage host and the row.

To delete several sets, select them on the list and click **Delete selected**.
FOG deletes them one after the other, and the list is read again. See
[[#Delete several sets]].

In FOG 1.9 and later, the delete also removes the set's own entry in the
**WinPE** submenu. See [[#The WinPE submenu (FOG 1.9)]].

FOG refuses to delete a set that another iPXE menu entry uses. The message
names the entry:

```
This WinPE media is used by the iPXE menu entry <name>. Change or delete that entry first.
```

See [[kb/troubleshooting/winpe-media-delete-refused|WinPE Media Delete Is Refused]].

### Delete several sets

A set that FOG cannot delete does not stop the others. When FOG deletes every
selected set, the answer is titled **Delete Success** and names them. When at
least one set is not deleted, the answer is titled **Remove Fail**, even if FOG
deleted the other sets. Read the lines of the message:

```
Deleted: <names>.
Not deleted: <name>. <reason>
```

The first line names the sets that are gone. It is left out when FOG deleted
none. Each **Not deleted** line names one set and gives the reason:

| Reason | What it means |
| --- | --- |
| The message above, which names the entry | An iPXE menu entry uses the set. |
| `Another change to this WinPE media is in progress. Try again when it finishes.` | For example, an upload to the set is running. |
| `It does not exist any more.` | The set was deleted before FOG reached it. The line names it as `ID <number>`. |
| `A plugin refused the delete.` | A plugin took the set out of the delete. |
| `Its files on the storage host, or its record, could not be removed.` | The delete failed on the storage host or in the database. |

The audit log entry of the request also records which sets were deleted and
which were not, by ID.

## The WinPE submenu (FOG 1.9)

>[!info] Applies to FOG 1.9 and later
>In FOG 1.8, you add each entry by hand. See [[#The iPXE menu entry]].

FOG adds a boot menu entry for each set by itself. You do not open
**iPXE Menu**. The boot menu shows the sets in a **WinPE** submenu inside the
**Imaging** submenu:

```
Imaging
  Deploy Image
  ...
  WinPE
    <name of each set>
```

- **When you create a set**, FOG adds its entry. The entry is named
  `fog.winpe.<id>`, and its description is the name of the set. All hosts see
  it, as they see the other Imaging entries.
- **When no set can boot**, the **WinPE** submenu is not shown. A set that is
  **Incomplete** does not count, and neither does any set on an ARM or 32-bit
  UEFI client. See [[#When the entry is hidden]].
- **When you rename a set**, the entry's description changes too. If you
  changed the description yourself, FOG keeps your text.
- **When you delete a set**, FOG deletes its entry. An entry that you made by
  hand still blocks the delete.
- **You can edit the entries** on **iPXE Menu**, like any other entry: the
  order, the description, a password, a network limit, or the submenu they
  are in. A password or a network limit on the **WinPE** submenu covers every
  entry in it. If you move or delete an entry, FOG does not put it back.

If the menu has no single **Imaging** submenu, the **WinPE** submenu goes on the
top menu.

On an upgrade to FOG 1.9, FOG makes the **WinPE** submenu. It adds an entry for
each set that no entry boots yet. A set that you already put on the menu by
hand in FOG 1.8 keeps its entry, and FOG does not add a second one.

>[!warning] Hiding the entry does not hide the files
>The files are served with no login. A client that does not see the entry can
>still download the files by their URL. See [[#Security]].

## Use for WIM imaging (FOG 1.9)

>[!info] Applies to FOG 1.9 and later
>A WIM deploy or capture task boots a media that has this box checked. See
>[[wim-imaging|WIM Imaging Through WinPE]].

The create and edit forms have a **Use for WIM imaging** checkbox. A WIM
deploy or capture task boots a media that has this box checked. The
[[#Overview|Overview]] and the edit page of a media also show whether the server
and the storage nodes are ready. See
[[management/web/wim-imaging#Check that WIM imaging is ready|Check that WIM imaging is ready]].

- Check the box only on a media that holds the WinPE PowerShell components.
  FOG's WIM script runs in PowerShell inside WinPE.
- When more than one media has the box checked, FOG uses the oldest one that
  shows **Ready**.
- A media that is **Incomplete** is never used. A media whose files are being
  replaced is **Incomplete** until the replace ends, so FOG uses the next
  checked media.
- No media is used on an ARM client or a 32-bit UEFI client. See
  [[#When the entry is hidden]].
- The box is off for every media after an upgrade.

### Build a media for WIM imaging

>[!info] Applies to FOG 1.9 and later

A WIM task runs a PowerShell script in WinPE. The default WinPE image from the
Windows ADK has no PowerShell. Build the media with the steps below. Run them
in the **Deployment and Imaging Tools Environment** as an administrator. The
Windows ADK and its WinPE add-on must be installed.

>[!note] No network in WinPE with ADK 10.1.28000
> One user had no network in a WinPE from ADK and add-on 10.1.28000.3481. The
> network adapter, a VMware E1000E (Intel 82574L), showed code 18 in Windows.
> A WinPE from the 26100 version of the ADK worked on the same virtual machine.
> If your WinPE gets no IP address, build the media with the 26100 version.

Create the working folder.

```
copype amd64 C:\WinPE_amd64
```

Mount the image.

```
Dism /Mount-Image /ImageFile:"C:\WinPE_amd64\media\sources\boot.wim" /Index:1 /MountDir:"C:\WinPE_amd64\mount"
```

Add each package, then its language pack. The packages are in
`C:\Program Files (x86)\Windows Kits\10\Assessment and Deployment Kit\Windows Preinstallation Environment\amd64\WinPE_OCs`.
Add them in this order, because a package needs the ones before it.

| Package | Needed | Why |
|---|---|---|
| `WinPE-WMI.cab` | yes | The base for the packages below |
| `WinPE-NetFX.cab` | yes | The .NET Framework that PowerShell uses |
| `WinPE-Scripting.cab` | yes | Windows script support |
| `WinPE-PowerShell.cab` | yes | PowerShell runs the FOG script |
| `WinPE-StorageWMI.cab` | yes | The disk cmdlets (`Get-Disk`, `Get-Partition`) |
| `WinPE-DismCmdlets.cab` | no | The DISM PowerShell cmdlets |

```
Dism /Add-Package /Image:"C:\WinPE_amd64\mount" /PackagePath:"<WinPE_OCs>\WinPE-WMI.cab"
Dism /Add-Package /Image:"C:\WinPE_amd64\mount" /PackagePath:"<WinPE_OCs>\en-us\WinPE-WMI_en-us.cab"
```

Repeat the two commands for each package in the table. The language pack of a
package is in the `en-us` folder and is named `<package>_en-us.cab`. Use the
language folder of your WinPE if it is not `en-us`.

Add the network and storage drivers that your computers need. FOG needs the
network driver to reach the server. DISM needs the storage driver to see the
disk.

```
Dism /Add-Driver /Image:"C:\WinPE_amd64\mount" /Driver:"C:\Drivers" /Recurse
```

Save the image and write the files.

```
Dism /Unmount-Image /MountDir:"C:\WinPE_amd64\mount" /Commit
```

Then upload the files from `C:\WinPE_amd64\media` as a WinPE media. See
[[#Which files to upload]]. Edit the media and check **Use for WIM imaging**.
Check that the media shows **Ready**.

If **WinPE-StorageWMI** is missing, the script stops with this message:

```
This WinPE media has no PowerShell storage cmdlets; add WinPE-StorageWMI.
```

See [[kb/troubleshooting/wim-media-no-storage-cmdlets|WIM Task Stops — No PowerShell Storage Cmdlets]].

## The iPXE menu entry

Open **iPXE Menu**, then add or edit an entry. The **WinPE media** select lists
each set as `Name (Ready)` or `Name (Incomplete)`.

When you choose a set, the entry becomes a WinPE entry:

- The boot menu runs `wimboot` from the server, then loads the three files of
  the set. FOG writes the iPXE lines for BIOS and UEFI.
- The **Parameters** of the entry are not used. Do not put lines there.
- The menu shows the **Menu Description** of the entry. If the description is
  empty, it shows the name.
- The usual entry options still apply: who sees the entry (all hosts,
  registered hosts or unregistered hosts), the order, a password and the
  limits to a network.

If the WinPE boot fails, the menu returns to the main menu.

Choose **(none)** to turn the entry back into a normal entry. A normal entry
with no Parameters boots FOS. Add the Parameters that you want before you
choose **(none)**.

### When the entry is hidden

FOG hides a WinPE entry from the boot menu when:

- The media is **Incomplete**, or the set no longer exists.
- The client is ARM (arm64). `wimboot` is an x86 program.
- The client is 32-bit UEFI. The shipped `wimboot` runs on BIOS and on 64-bit
  UEFI only.

A hidden entry makes no error. See
[[kb/troubleshooting/winpe-entry-not-in-boot-menu|The WinPE Entry Is Not in the Boot Menu]].
The form says the same: `An entry whose media is not Ready is not shown in the boot menu. WinPE boots on x86 clients only.`

FOG tells a 32-bit UEFI client by the iPXE build that it runs, which the boot
script sends with each menu request. A server whose installer has not run
since FOG 1.8 keeps an older `default.ipxe`: its first menu still shows the
entry to a 32-bit UEFI client, and choosing it returns to the menu.

### Export, import and the Recycle Bin

- The iPXE menu export leaves out the media of an entry. The set and its files
  stay on this server. An entry that you import has no media. Choose the media
  on its edit page.
- **Clone** copies the media choice with the entry.
- The Recycle Bin does not restore an entry whose media was deleted. It shows
  `Not restored: the WinPE media of <name> no longer exists.`
- A set that an entry uses cannot be deleted, so deleting a set never leaves an
  entry that falls back to FOS. In FOG 1.9 and later, the set's own entry in
  the **WinPE** submenu is deleted with the set. It does not go to the Recycle
  Bin.

## Customizing startnet.cmd

Windows PE runs `startnet.cmd` when it starts. It is inside the `boot.wim`, at
`Windows\System32\startnet.cmd`. FOG does not change or read it. Customizing
it is a Windows task, outside FOG. Use it to map a share and start a script or
`setup.exe`.

Do this on a Windows machine with the Windows ADK, in an elevated Command
Prompt:

```
mkdir C:\mount
dism /Get-WimInfo /WimFile:C:\winpe\boot.wim
dism /Mount-Image /ImageFile:C:\winpe\boot.wim /Index:1 /MountDir:C:\mount
notepad C:\mount\Windows\System32\startnet.cmd
dism /Unmount-Image /MountDir:C:\mount /Commit
```

Mount the index that your BCD store boots. Use `/Discard` in place of
`/Commit` to throw the changes away. Then upload the new `boot.wim` on the
edit page of the set.

A short `startnet.cmd`. Start with `wpeinit`, because it starts the network:

```
wpeinit
net use Z: \\fileserver\install
Z:\setup.exe
```

To run your own script from the share, replace the last line with
`call Z:\run.cmd`.

Rules for the file:

- Keep `wpeinit` on the first line. Without it, the network does not start.
- The share must allow the access that you give it. `net use` with no user
  tries the current WinPE session. A password in `startnet.cmd` can be read by
  anyone who downloads the `boot.wim`, so use a share that needs none, or ask
  for the password at the console.
- The WinPE client needs a network driver for its NIC. Add one to the image
  with `dism /Add-Driver` if `wpeinit` finds no network.
- Setup's install files are on your share. FOG does not serve them.

## Booting other things without this feature

A custom iPXE menu entry can boot any kernel and initrd that iPXE can load. You
do not need a WinPE media for that. Add an entry on **iPXE Menu**, and put
iPXE commands in **Parameters**:

```
kernel ${boot-url}/os/vmlinuz initrd=initrd.img console=tty0
initrd ${boot-url}/os/initrd.img
boot
```

`kernel` loads the kernel, `initrd` loads the initial RAM disk and `boot`
starts them. Use `${boot-url}` for files on the FOG server. It keeps the
protocol of the menu (HTTP or HTTPS). For a file on another server, write its
full `http://` or `https://` address. The kernel's own arguments, such as
`initrd=initrd.img`, depend on that kernel.

To boot an ISO, iPXE has `sanboot`:

```
sanboot http://yourwebserver/images/tools.iso
```

How well an ISO boots depends on the ISO and the firmware. `memdisk` works only
on BIOS clients. For a Windows ISO, use WinPE boot media. See
[[kb/customization/ipxe|Customizing FOG iPXE Settings]] for the rest of the
entry options, and [[kb/customization/ipxe-menu-variables|iPXE Menu Variables]]
for the values that FOG sets before the menu.

The `kernel`, `initrd`, `boot` and `sanboot` lines are standard iPXE examples.
FOG does not test them with each payload.

## Security

- **Plain HTTP is not safe for boot files.** Over HTTP, the files cross the
  network unsigned and unencrypted, like the FOS kernels. Anyone on the network
  path can change a file that iPXE fetches, and a changed `boot.wim` runs on
  the client. Secure Boot does not close this gap. The firmware checks the
  boot manager, not scripts such as `startnet.cmd` inside the image. Use HTTPS
  boot where you can. See
  [[kb/how-tos/lets-encrypt-setup|Set up Let's Encrypt on a FOG server]] and
  [[certificates|The Certificates Page]].
- **No login.** The files are served without a login. Put no secret in them.
- **Who can write them.** A user with `winpe.create` or `winpe.edit` can
  change what clients boot. So can an administrator of the server or of a
  storage node, who hold the storage account's password. This is the same trust
  as the FOS boot files.
- **Secure Boot.** The installer countersigns `wimboot` with the server's
  signing key, like the FOS kernels, when Secure Boot signing is on. Without
  signing, a Secure Boot client refuses `wimboot`. FOG's WinPE boot tests ran
  with Secure Boot off, so test one Secure Boot client before you rely on it.
  See
  [[1.6/kb/how-tos/secure-boot-signing|Secure Boot - signing FOS with your own key (1.6)]].
- **Old Windows media and the dbx.** Windows PE has its own boot manager
  inside the image, and the firmware checks it against Microsoft's keys. A
  client whose `dbx` list revokes old Windows boot managers can refuse media
  that was built from an old Windows version. Build the media from a current
  ADK or Windows ISO.

## Site nodes

A site storage node can serve the three files to clients of its network. See
[[management/web/network#WinPE media from site nodes|WinPE media from site nodes]].
