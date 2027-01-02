---
title: Fog Configuration
aliases:
    - Fog Configuration
    - Fog Config
    - 1.6/management/web/config
    - config-versions
description: Documentation on the configuration settings in the web ui
context_id: config
tags:
    - 1_7-changes
    - 1_9-changes
    - in-progress
    - management
    - web-management
    - web-ui
    - config
---

# Fog Configuration

much more content is needed here

>[!info] Applies to FOG 1.8.1 and later, and to `dev-branch` now
>**FOG Configuration** holds **Versions & Updates**, formerly **Home** (the FOG
>servers and their versions), **Certificates**, **MAC Address List**, **FOG
>Settings** and **Database Backup & Restore**. In FOG 1.8.0 and earlier, it also held the pages in the table
>below. The old links redirect to the new pages. Who can open each page did not
>change.

| Page | FOG 1.8.1 and later | FOG 1.8.0 and earlier |
| --- | --- | --- |
| License | **Resources → License** | **FOG Configuration → License** |
| API Tokens | **Administration → API → API Tokens** | **FOG Configuration → API Tokens** |
| Webhooks | **Administration → API → Webhooks** | **FOG Configuration → Webhooks** |
| API Documentation | **Administration → API → API Documentation** | **Resources** |
| Kernel Update and Initrd Update | **Imaging → Boot → Kernels & Inits** | **FOG Configuration → Kernel Update** and **Initrd Update** |
| Secure Boot | **Imaging → Boot → Secure Boot** | **FOG Configuration → Secure Boot** |
| Boot PINs | **Imaging → Boot → Boot PINs** | **FOG Configuration → Boot PINs** |
| iPXE Menu and WinPE Boot Media | **Imaging → Boot** | **Imaging** |
| Deleted Menu Items (iPXE) | **Imaging → Boot → iPXE Menu → Deleted Menu Items** | **FOG Configuration → Recently Deleted** |
| iPXE Menu Configuration | removed. The settings are on **FOG Configuration → FOG Settings**. | **FOG Configuration → iPXE Menu Configuration** |
| Configuration Save | **FOG Configuration → Database Backup & Restore** | **FOG Configuration → Configuration Save** |

The sidebar shows **API Tokens** to users with `apitoken.view`, **Webhooks** to
users with `webhook.view`, **Boot PINs** to users with `task.task`, and
**Deleted Menu Items** to users with `ipxe.view`.

## Settings that show and hide

>[!info] Applies to FOG 1.9 and later

**FOG Configuration → FOG Settings** hides a setting that has no effect because
another setting is off or empty. For example, the ping settings show only while
`PINGHOSTGLOBALENABLED` is on.

- A hidden setting keeps its value. It shows again when you turn the other
  setting back on.
- When every setting of a category is hidden, the category names the setting
  to turn on.
- The number next to a category counts only the settings that show.
- A search also finds the hidden settings. Each one has a note that names the
  setting it depends on.

## FOG Version Information

>[!info] Applies to FOG 1.9 and later
>The expanded version overview and the FOS channel selector are new in FOG 1.9.

Open **FOG Configuration → Versions & Updates** to see the installed FOG version
and the installed FOS kernels and initrds. Before, the page
name was **Home**. The page address is the same. FOG shows each boot file's version and release tag when
it can identify them. A file can be present even when its metadata is
unavailable.

The table lists the available FOG server version in each channel.

| Channel | Version shown |
| --- | --- |
| **Stable** | The published FOG release. |
| **Patches** | The stable release base and patch build from the development branch. |
| **Release Candidate** | The newest release candidate (FOG 1.9 and later). |
| **Beta** | The build on the newest numbered Beta branch. |

**Update available** means FOG found a newer comparable version. Stable and
Patches use release versions, while Beta uses Beta versions. A comparison
across these families leaves the status blank. A server on a release candidate
is also compared with Stable and Patches, so it sees the final release. A server
on another channel gets no **Update available** for a release candidate, because
that update is one-way. FOG reports **Version
comparison unavailable** when it cannot identify or parse a version needed
for the comparison. **Not published** means there is no version for that
channel. **Unavailable** means the lookup did not supply a version.

Users with `remoteserver.view` also see **Paired FOG Servers**, with installed
FOG and FOS versions, applicable update notices and the time of the last
successful check in the current page view. The local overview loads separately
from the peer requests. See [[management/web/remote-fog-servers#Version information|Version information for paired servers]].

FOG reuses a usable GitHub response for up to 15 minutes. The next request
after it expires checks GitHub again. The FOG channel versions and each FOS
catalog selection are cached separately. Failed lookups are eligible for
another attempt on the next request.

### Update command

Each row of **Available versions** has an **Update command** with a **Copy**
button.

| Channel | Update command |
| --- | --- |
| **Stable** | `./updatefog.sh --channel stable --fos-channel release -y` |
| **Patches** | `./updatefog.sh --channel patches --fos-channel latest -y` |
| **Release Candidate** | `./updatefog.sh --channel rc --fos-channel latest -y` |
| **Beta** | `./updatefog.sh --channel beta --fos-channel latest -y` |

Run the command as root, in the `bin` folder of the FOG source on this server.
In FOG 1.9 and later, it installs nothing when nothing is new. Add `--force` to
install anyway.
**Copy** only copies the text. The page does not run the command or start an
update. After a copy, the page shows **Copied.** If the copy fails, it shows
**Could not copy. Select and copy the value manually.**

### Installed FOS boot files

The table has one row for each FOS boot file. You can search, sort and filter
it, and choose the columns that show. **Installed**, **FOS Release** and
**Latest** sort by version, so 6.6.9 comes before 6.12.35. In ascending order,
unknown versions come last.

| Column | What it shows |
| --- | --- |
| **File** | The name of the file. |
| **Role** | **FOS Kernel** or **FOS Init**. |
| **Installed** | The version and the **Release tag** of the file on this server. |
| **FOS Release** | The version and the release tag of the FOS Release build for the file. |
| **Latest** | The version and the release tag of the Latest build for the file. |
| **Backups** | The [[#Backup boot files\|backup copies]] of the file. |

The **FOS Release** and **Latest** cells can show these messages instead:

- **Not published**: the channel has no build for this file.
- **Unavailable**: FOG could not get the information.
- **Not a FOS release file**: the file has a custom name. The FOS file names are
  `bzImage`, `bzImage32`, `arm_Image`, `init.xz`, `init_32.xz` and
  `arm_init.cpio.gz`.

**Update available** shows in the **FOS Release** or **Latest** cell when that
build is newer than the installed file:

- FOG compares two release tags of the same form directly. For example, it
  compares two tags such as `1.8.1`, or two tags such as `20261219-124953`.
- For two different forms, FOG compares the kernel or Buildroot version. If the
  versions are the same, FOG compares the build dates.
- If FOG does not know a version, a tag or a needed date, it shows no update.

### Backup boot files

A backup is the file from before an update. You keep it so that you can go back
to it. An update can leave these old files beside the new ones, for example
`bzImage.20260806-111046` or `bzImage.prev`.

The **Backups** column lists the backups of each file, newest first, with the
full name, the version and the release tag of each one. If the file itself is
missing, its backup has a row of its own with the badge **Backup**.

To go back to a backup, note its name. Then open **Imaging → Boot → Kernels &
Inits**, tab [[#Local boot files|Local files]]. When there is a backup, a line below the table
links to **Kernels & Inits**.

>[!warning] The next install removes a backup
>To keep a backup, mark it with
>[[management/server/supported-customizations#Marking a boot file to keep|Keep selected]]
>before you run the next install.

A file that a boot setting or a host uses is not a backup file. It stays in its
own row. The version tab of a Storage Node still lists the backup files in a
closed section named **Backup boot files**.

### Automatic updates

>[!info] Applies to FOG 1.9 and later

Open **FOG Configuration → Versions & Updates**. The **Automatic updates** box shows what
automatic updates are set to and what the last unattended run did. The page only
shows this. It cannot start or change an update. To see the page, you need
`settings.view`.

| Line | What it shows |
| --- | --- |
| **Automatic updates** | **On** or **Off**. |
| **FOG channel** | **Stable**, **Patches** or **Beta**. |
| **FOS channel** | **FOS Release** or **Latest**. |
| **Schedule** | When automatic updates are on: **Daily, between 03:00 and 04:00 server time. A missed run starts after the next boot.** When they are off: **None**. |
| **Next window** | The start and end of the next window, or **None** when automatic updates are off. |
| **Last run** | When the last unattended run ended. |
| **Result** | **Success**, **Failed** or **Skipped**. A reason can follow, for example `1 imaging task(s) active`, `another FOG installation or update is running`, or `already up to date` when nothing was new and nothing was installed. |
| **Version before the last run** | The FOG version when the run started. **No information** when another FOG installation was running. |
| **Version after the last run** | The FOG version when the run ended. **No information** when another FOG installation was running. |
| **Last successful update** | When the last successful run ended. |
| **Version of the last successful update** | The FOG version after that run. |

FOG shows times in your time zone and date format.

**No information** means that FOG has no value that it can trust. The file that
holds the value is missing or damaged, or does not hold a known value.

A server with no `/etc/fog/update.conf` is different, because nothing runs
without that file. It shows **Off** for **Automatic updates**, and **None** for
**Schedule** and **Next window**. **FOG channel** and **FOS channel** show
**No information**.

When automatic updates are on and the server is off at the time of a run, that
run starts after the next boot.

To turn automatic updates on, run `installfog.sh --auto-update=<channel>` as
root on the FOG server. The channel is `stable`, `patches` or `beta`. To turn
them off, run `installfog.sh --no-auto-update`.

#### Automatic updates on a storage node

You turn automatic updates on for each storage node by itself. Run the same
command as root on that node. The update does not run while an imaging task is
active, as on the main server.

A storage node never gets ahead of its main server. It installs an update only
when the main server runs the same version or a newer one. When the main server
updates later in the same night, the node updates the next night. So turn
automatic updates on for the main server too, or update it first by hand.

The result of a run is on the node, in `/var/lib/fog/update-status.json`:

| `result` and `detail` | Meaning |
| --- | --- |
| `skipped`, `the main server runs an older version` | Update the main server. The node follows the next night. |
| `skipped`, `could not read the version of the main server` | The node could not open `service/getversion.php` on the main server. Check **FOG_WEB_HOST** and the web server there. |
| `skipped`, `could not compare with the version of the main server` | The node could not compare the two versions. The full output of the run has the cause. |

A main server that was installed from a shallow copy (`git clone --depth 1`) or
from a source archive reports only the plain release number, for example
`1.8.1`. A node on the **Beta** channel then waits for it. Use a full
`git clone` on the main server. For a shallow copy, run `git fetch --unshallow`
in its FOG checkout, then run `installfog.sh` again.

An update that you start by hand on a node does not check the main server.

#### Update log

Open **Update log** at the bottom of the box. It shows the log of the last
unattended run. **Copy** copies the text. **Download** saves it as
`fog-update-log.txt`. Both need only `settings.view`.

The log holds step lines and results only. FOG leaves all other output out on
purpose, because that output can hold passwords and other secrets.

Only unattended runs write this log and the lines about the last run. A run of
`updatefog.sh` or `installfog.sh` by hand does not change them.

>[!note] After the first update to this version
>The log shows **No information** until the next unattended run. The older
>updater runs that first update, and it writes no log.

The full output of the last `updatefog.sh` run is on the server, in
`bin/error_logs/fog_update_error.log` in your FOG checkout. Only root can read
it, so use `sudo`:

    sudo less /root/fogproject/bin/error_logs/fog_update_error.log

In earlier versions, every user on the server could read this file.

## Choose a FOS channel

Open **Imaging → Boot → Kernels & Inits**, then **Kernel Update** or **Initrd
Update**. Under **Available downloads**, choose a **FOS channel**.

| Selection | Catalog |
| --- | --- |
| **FOS Release** | The FOS tag matching the three-part FOG release. On a build with a longer version, it uses the three-part release base shipped with that build. |
| **Latest** | The current release returned by the FOS project's Latest endpoint. FOG displays its concrete tag. |
| **Release history** | The available catalog of earlier releases. |

The initial selection is **FOS Release** for a three-part FOG release and
**Latest** for a version with a build suffix. The web selection is independent
of the installer's channel preference.

>[!note] Four-part Stable versions
>On a four-part Stable build, choosing **FOS Release** in the web UI uses
>the shipped three-part base tag. For example, a build of `1.8.1.30` based on
>`1.8.1` uses FOS tag `1.8.1`. The current installer falls through to Latest
>for a four-part version even when invoked with `--fos-channel release`.

Choose a row for the client architecture and check the tag and component
versions in the confirmation. Keep **Also download the matching initrd from
this release** or **Also download the matching kernel from this release**
selected to install a pair. FOG offers the companion only when its release
tag and architecture match. If it is unavailable, choose a release that
contains both files before replacing the pair used by clients.

Installing boot files requires `settings.edit` and uses the existing FOS
download, signing and upload paths. When installing a pair, FOG downloads both
files before either enters installation. The version overview and channel
selector leave FOG server updates to the administrator. The overview never
changes a paired server.

## Local boot files

This section describes the tab in FOG 1.9 and later, where the list is a
standard table and the buttons are below it. In FOG 1.8 and earlier, each row
has its own buttons.

Open **Imaging → Boot → Kernels & Inits**, then **Kernel Update** or **Initrd
Update**, and the **Local files** tab. It lists the files in the boot directory
on the FOG server, and says what each file is for. Both pages show the same list.
To see the list, you need `settings.view`.

You can search and sort the list, choose the columns that show, and use
**Refresh**.

| Column | What it shows |
| --- | --- |
| **File** | The name of the file. It also names the other files with the same contents. |
| **Role** | **FOS Kernel**, **FOS Init**, **Boot Payload** or **Unclassified**. |
| **Version** | The version of the file, when FOG can read it. |
| **FOS Release** | The release tag of the file, or the reason that there is none. |
| **Size** | The size of the file. |
| **Modified** | When the file last changed. |
| **In use as** | The settings that use the file as a default. Each setting has its own badge. |
| **Keep** | **Kept** when the file is [[management/server/supported-customizations#Marking a boot file to keep\|marked to keep]]. |

When FOG cannot read the boot directory, the tab shows this message in place of
the list, with the folder in it:
`The boot directory cannot be read. <folder> Check FOG_TFTP_PXE_KERNEL_DIR.`
When the list does not load, the table says so. It does not show an empty
directory.

### Work on the ticked files

Tick one or more files, then use the buttons below the table. With only
`settings.view`, the list has no ticks and no buttons.

| Button | What it does |
| --- | --- |
| **Delete selected** | Deletes the ticked files. A dialog names them first. |
| **Keep selected** | Marks the ticked files to keep. |
| **Stop keeping selected** | In the menu of **Keep selected**. Removes the mark from the ticked files. |
| **Set as default** | Makes one file the default for a setting. A dialog offers only the settings that fit the role of the file. |

- **Delete selected** is off when a ticked file is kept, is in use as a default,
  or is a file that FOG ships for the boot menu. A hint says why.
- **Set as default** needs exactly one ticked file. It is off for an
  **Unclassified** file, and a hint says why.

FOG sends the files to the server one at a time:

- When FOG refuses a file, it shows the reason. That file keeps its tick, and
  FOG continues with the other files.
- When the server gives no answer, FOG sends no more files.

After the work, the table loads again. You stay on the tab, and your place in
the list and the search text stay.

>[!warning] Cancel does not bring back deleted files
>**Cancel**, Esc or a click beside the delete dialog stops the files that FOG
>has not sent yet. The files that are already deleted stay deleted. The file
>that FOG is deleting at that moment can still be deleted.

## iPXE settings

In FOG 1.8.1 and later, the **iPXE Menu Configuration** page is gone. Its 16
settings are on **FOG Configuration → FOG Settings**. Search for `ipxe` to find
them. The settings that hold several lines (the colors, `cpairs` and the
advanced menu) are text areas there. In earlier versions, they are on
**FOG Configuration → iPXE Menu Configuration**.

## Certificates

The Certificates tab has its own page: [[management/web/certificates|The Certificates Page]].

## MAC Address List

**FOG Configuration → MAC Address List** holds the list of MAC vendors, under
the title **MAC Address Manufacturer Listing**. **Current Records** is the number
of makers in the list. FOG downloads the list from
`https://standards-oui.ieee.org/oui/oui.txt`, so the FOG server must reach that
site over HTTPS.

The page has two buttons, one to update the list and one to delete it. Each
opens a dialog that asks you to confirm:

| Dialog | Button that starts the work | Text while it runs |
| --- | --- | --- |
| **Update MAC Listing** | **Update MAC List** | `FOG downloads the list and imports it. This can take a minute or two. Keep this page open.` |
| **Delete MAC Listings** | **Delete MAC List** | `FOG deletes the list.` |

While the work runs, the dialog shows a spinner and both of its buttons are off.
Esc, **Cancel** and a click beside the dialog do not close it until the server
answers.

### Success

The dialog closes, the count changes, and a green message shows the result.

| Title | Message |
| --- | --- |
| `MAC vendor list updated` | `FOG imported <number> makers.` |
| `MAC vendor list deleted` | `The MAC vendor list is empty now.` |

### Failure

The dialog stays open and shows the reason in red, next to the normal error
message. You can try again or cancel. The title of the message is
`MAC vendor list not updated` or `MAC vendor list not deleted`. The audit log
shows the action as failed.

| Message | Meaning and what to do |
| --- | --- |
| `Another update of the list runs now. Try again when it is done.` | Another update or delete is running. Wait for it to end, then try again. |
| `The site standards-oui.ieee.org did not answer. The old list stays.` | The download got no complete answer. FOG gives it 90 seconds. Check that the server reaches the site over HTTPS. See [[update-mac-list-shows-nothing\|Update MAC List shows nothing]]. |
| `The site standards-oui.ieee.org answered with the error <number>. The old list stays.` | The site answered with that HTTP status, not with the list. Try again later. |
| `The answer of the site had no list in it. The old list stays.` | The site answered, but FOG found no maker in the answer. |
| `The database could not save the list. The old list stays. The PHP error log has the cause.` | Search the PHP error log for `MAC vendor list:`. |
| `The database could not delete the list. The PHP error log has the cause.` | Search the PHP error log for `MAC vendor list:`. |

If the server gives no answer that the page can read, the title is
`No answer from the server` and the message is
`The server gave no answer. Reload this page to see the count.`

## Multicast Settings

The settings under **FOG Settings → Multicast Settings**
control how many multicast sessions may run at the same time, which ports and
addresses they use, and how long a session waits for its clients before it starts
transmitting.

`FOG_MULTICAST_PORT_OVERRIDE` in particular used to force every session onto a
single port; it is now a comma separated pool of base ports, and **each port in
the list is one session that can run concurrently**. A single port still works
and behaves as a pool of one. (This changed on both the 1.6 and current 1.5.x
lines — it is not something that distinguishes them.)

These are documented in full, with their upgrade implications, on the
[Multicast Sessions](multicast.md) page.

## Boot PINs

**Imaging → Boot → Boot PINs** (**FOG Configuration → Boot PINs** in FOG 1.8.0
and earlier) lists every PIN requested for a multicast
session or for an image. It shows the scope (**Multicast session** or
**Image**), the target (the session or the image), who requested the PIN, when
it was created and expires, its state, and its mode. The **Mode** column shows
**Unattended** or **Interactive** for an image PIN. It is blank for a session
PIN. An unattended PIN skips the image confirmation. See
[[management/web/images#Unattended deploy|Unattended deploy]]. You can
revoke PINs here. The page
needs the `task.task` permission. A user with the `bootpin.reveal` permission
can also select one active image PIN and click **Reveal PIN**, below the list
on the left, to show it again. See
[[management/web/images#Show a PIN again|Show a PIN again]]. See
[[management/web/multicast#Join by PIN|Join by PIN]] and
[[management/web/images#Deploy Image by PIN|Deploy Image by PIN]].
The **Created** and **Expires** times show in your display time zone. The length
of a PIN and its default lifetime are set by `FOG_BOOT_PIN_LENGTH` and
`FOG_BOOT_PIN_MINUTES` under **FOG Settings → Multicast Settings**. The person
who requests a PIN can give it a different lifetime, up to
`FOG_BOOT_PIN_MAX_MINUTES` (default 1440).

## Recently Deleted

>[!info] Applies to FOG 1.9 and later
>**Administration → Recently Deleted** keeps a copy of each item that you
>delete. You can restore the item from its copy, or delete the copy
>permanently. FOG 1.8 and earlier keep a copy of iPXE menu items only. See
>[[management/web/config#Deleted Menu Items|Deleted Menu Items]].

FOG makes the copy when you delete the item from its page, from a list, or
through the API. The copy holds the item and the rows that belong to it.

A copy stays for the number of days in `FOG_RECYCLEBIN_RETENTION_DAYS`. The
default is 30. The setting is under **FOG Settings → Logging Settings**. Set it
to `0` to keep each copy until somebody deletes it permanently. Each delete,
restore and permanent delete writes an audit entry.

### Types that go to Recently Deleted

| Type | The copy also holds |
| --- | --- |
| Host | Its MAC addresses and its assignments. See [[management/web/hosts#Recover a deleted host\|Recover a deleted host]] |
| Printer | Its host, group and bundle assignments. See [[management/web/printers#Recover a deleted printer\|Recover a deleted printer]] |
| iPXE menu item | Its password and its network restrictions |
| Bundle | Its items, and its host, group and hardware model assignments |
| Software | Its bundle items, and its host and group assignments and status |
| Client module | Its host and group settings |
| Hardware model | Its match rules and bundle assignments, and the hosts set to it |
| Hardware manufacturer | Its aliases |
| Sync path | Its storage group assignments |
| Architecture | The hosts and images set to it |
| OS, image type, image partition type, key sequence | Only the item |
| Group | Its hosts, sites and registration profiles, and its bundle, snapin, printer, software, module and power settings |
| Registration profile | Its groups, and the network scopes set to it |
| Storage group | Its image, snapin and sync path assignments, and the network scopes and remote servers set to it |
| Image | Its storage groups, archived generations and integrity records, and the hosts, registration profiles and schedules set to it |
| Snapin | Its storage groups, its host and group assignments, and the software set to install or remove it |
| Storage node | Its paths, addresses and approved node key, and its sealed password and key as they were stored |
| User | Its roles, user groups and sites, its preferences, its saved filters, and its sign-in IDs from OIDC providers and LDAP servers |
| User group | Its members, roles and sites |
| Role | Its permissions, and the users and user groups that hold it |
| Site | Its hosts, users, user groups, roles and grants |
| LDAP (plugin) | Its LDAP groups, and their role and user group mappings, its sealed bind password as it was stored, and the sign-in IDs of its accounts |
| OIDC (plugin) | Its groups and their mappings, and the sign-in IDs of its accounts |
| LDAPGroup (plugin) | Its role and user group mappings |

Set **Object type** to filter the list by type. The list shows a type only
if you have its view permission, for example `image.view`. The list shows
only the items in your sites.

These items never reach the list:

- A submenu that still has items. FOG refuses to delete it.
- A storage group that still has storage nodes. Move or delete its nodes
  first.
- A protected image or snapin. Remove the protection first.
- A built-in sync path. FOG refuses to delete it.
- A plugin's links and sign-in IDs. They are not types of their own. For
  example, an OIDC sign-in ID that you unlink from a user is gone. The copy of a
  deleted user, OIDC provider or LDAP server does hold them.
- Items of other kinds, for example API tokens and webhook endpoints. FOG
  deletes them at once.

### Who can restore and delete permanently

| Item | Restore needs | Delete permanently needs |
| --- | --- | --- |
| User, user group, role, site, storage node | `*` | The delete permission of the type, for example `user.delete` |
| OIDC provider, LDAP server | `*` | The delete permission of the type, for example `ldap.delete` |
| A plugin item whose copy holds a role or user group mapping | `*` | The delete permission of the type, for example `ldap.delete` |
| An item of a plugin that is removed | Nobody can restore it | `*` |
| Every other item | The create permission of the page that manages it, for example `image.create` | The delete permission of that page, for example `image.delete` |

- A restore of a user, a user group, a role or a site gives access back. A
  storage node comes back with its approved key. So the create permission is not
  enough.
- A plugin mapping gives a role or a user group to the people that the plugin
  signs in. So the create permission is not enough for a copy that holds one.
  An LDAP group with a mapping needs `*`.
- **Restore** is off for an item that you cannot restore. **Delete
  permanently** is off for an item that you cannot delete.
- The lookup types use the permission of the page that manages them. For
  example, an OS needs `image.create`.
- Your sites apply to the copy. FOG refuses to restore an item outside your
  sites.
- If the plugin that owns a type is removed, an administrator sees its copies
  under **Object type → Unavailable types**. FOG refuses to restore them, and
  names the plugin.

### Restore

Select one or more items and click **Restore selected**. The items can be of
different types. Then read the message.

- The message says how many items came back. Then it names each item that did
  not, with the reason, and it shows the restore notes.
- An item that FOG refuses does not stop the others. It stays selected, so you
  can try again.
- FOG restores the last deleted item first. So a host that you deleted after its
  image gets the image again, when you select both.
- FOG tries a refused item again when another item came back. So a submenu comes
  back with its parent menu, when you select both.
- **Stop** ends the run. The items that FOG did not restore yet stay in the
  list.
- A restore puts the item back with its original id.
- FOG refuses the restore, and changes nothing, when a live item now has the
  same name, id or path. The message names that item if you can see it, and it
  names the field, not the database column. For example:
  `Not restored: user #4 (lab) already uses the saved name.`
- A row that belongs to an item that no longer exists, or to an item outside
  your sites, is not restored. The restore notes list each row that was
  skipped.
- A host or image that was set to the deleted item is set to it again, if
  nobody set a different value in the meantime. A host that was pinned to a
  hardware model is pinned again.
- Work that was waiting to run is not restored: tasks, scheduled tasks and
  snapin jobs. The restore notes count what was left out.
- A restored host, image or snapin sends its `.created` webhook with
  `restored: true`.
- If you deleted a host and then its group, select both, or restore the group
  first. The copy of the host holds its group membership.
- A restored group gets back each host that still exists and that you can
  see. It comes back in the sites it was in. Its schedules are not restored.
- A restored registration profile makes its boot menu entry again, after
  Quick Registration, as a save does. Changes made by hand to the old entry
  are not kept. The restore notes say so.

### Delete permanently

Select one or more items and click **Delete permanently**. The dialog names each
item that goes, also an item that a search hides. Then confirm. FOG removes the
copies one after the other. You cannot undo this.

An item that you may not delete stays, and the message at the end names it.
**Cancel** during the run stops it. The items that FOG did not delete yet stay in
the list.

The retention sweep does the same to each copy that is older than
`FOG_RECYCLEBIN_RETENTION_DAYS`. For an image or a snapin, this is the time
when FOG removes the files. See the next section.

>[!warning] Scripts of a storage group (FOG 1.9 and later)
>When a storage group is deleted permanently, by hand or by the retention sweep,
>FOG also deletes its scripts in `/opt/fog/fos-scripts/<group ID>/`. Copy the
>scripts that you want to keep before that.

### Images and snapins with their files

>[!note] Changed in FOG 1.9
>When you delete an image or a snapin and select the box that removes its
>files, FOG no longer removes the files at once. The files stay on the storage
>nodes while the item is in Recently Deleted. The disk space comes back when
>you delete the item permanently, or when its copy is older than
>`FOG_RECYCLEBIN_RETENTION_DAYS`.

- The file delete is queued with the item, and the copy holds it.
  **FOGFileDeleter** skips a held file delete. The **Queued Path Deletions**
  tab of the task list shows it as queued.
- **Restore** cancels the queued file delete, so the files stay. The
  restore notes say so.
- **Delete permanently**, or the retention sweep, releases the file delete.
  **FOGFileDeleter** removes the files on its next cycle.
- If a live image names the same folder, **FOGFileDeleter** does not remove
  it. This happens when you make a new image with the same path while the old
  one is in Recently Deleted. The service log names that image. FOG refuses a
  capture of the new image. See
  [[kb/troubleshooting/capture-refused-deleted-image-folder|Capture Refused — An Image in Recently Deleted]].
- If two deleted images use the same folder, the folder stays until you delete
  both permanently. The same is true for two snapins with the same file. The
  service log names the item that still needs it.
- A damaged copy of an image or a snapin normally blocks only its own folder or
  file. If FOG does not know where its files are, it removes no files of that
  type, because the damaged copy can name them. The service log names the copy.
  Delete it permanently to continue.
- The image archive keeps the archived generations of an image that is in
  Recently Deleted. A restore brings them back.
- The delete cancels the tasks and boot PINs of an image, and the tasks and
  jobs of a snapin. A restore does not bring them back. The restore notes say
  so.
- A snapin with no file goes to Recently Deleted with nothing queued.
- A restored image is set again on each host that was set to it, if nobody set
  a different image in the meantime. A host outside your sites keeps no
  image, and the restore notes count it.

### Users, user groups, roles and sites

A restore of these types needs `*`. See
[[management/web/config#Who can restore and delete permanently|Who can restore and delete permanently]].

- A restored user comes back turned off, with no password and no API token.
  Set a new password, then turn on **Enabled** on the **General** tab. A user
  that signs in through a directory (LDAP or OIDC) needs no new password. The
  restore notes say which applies. See
  [[management/web/users#Disabling an account|Disabling an account]].
- The copy keeps no sign-in credential of a user: API tokens, OAuth clients,
  remember-me logins and boot PINs are not restored. The restore notes count
  them. Create them again if the user needs them.
- The user's sign-in IDs come back, so the same person can sign in through the
  directory again after you turn the user on. See
  [[management/web/config#Sign-in IDs|Sign-in IDs]].
- The user's webhook endpoints are not restored either, because each holds a
  signing secret. The restore notes count them.
- Plugin grants of a user (LDAP and OIDC role grants) are not restored. The
  restore notes count them.
- If another site is the catch-all site now, a restored catch-all site comes
  back without the catch-all flag. The restore notes say so.

### Sign-in IDs

A sign-in ID is the number or text that an OIDC provider or an LDAP server gives
to one person. FOG keeps it with the user, so it can tell that person from
somebody who gets the same username later.

- A restored user gets its sign-in IDs back. A restored OIDC provider or LDAP
  server gets back the sign-in IDs of all its accounts.
- If you deleted both the user and the provider, restore them in any order.
- FOG leaves a sign-in ID out in these cases, and the restore notes say so:
  - the OIDC provider or the LDAP server is gone, or another one took its place.
    FOG compares the issuer and the client ID of a provider, and the address of an
    LDAP server;
  - the account is gone, or its name or its sign-in source is different now;
  - the sign-in ID belongs to another account now, or the account has another
    sign-in ID for that provider or server.
- The copy of a provider or a server holds up to 25,000 sign-in IDs. With more,
  the delete works, but the copy holds none of them. The restore notes count
  them.
- A copy from before this change holds no sign-in IDs.

### Storage nodes

A restore of a storage node needs `*`.

- A storage node comes back with its sealed password and key exactly as they
  were stored, and with its approved node key. The node does not have to
  enroll again.
- If the storage group of a master node has another master node now, the node
  comes back as a normal node. The restore notes say so.
- FOG 1.8 and earlier: if deleting the node cleared a Location's storage-node setting, FOG puts the
  link back when the copy includes the link, the Location is still in your
  scope, and the setting is still empty. The permission to restore the storage
  node covers this step. Older copies that lack the link can still restore the
  node, with the Location setting left empty.
- The sync state of a storage node is not restored. The restore notes count
  it.

### Plugin types

A plugin item that has its own delete permission goes to Recently Deleted
when you delete it. For example, an LDAP server or an LDAP group.
**Object type** shows the plugin's own name for the type, for example `LDAP`
and `LDAPGroup`. Other plugins that register a delete permission add their
types the same way.

- A restore needs the create permission of the plugin's page. An OIDC provider,
  an LDAP server, and a copy that holds a role or user group mapping or a sign-in
  ID need `*`. See
  [[management/web/config#Who can restore and delete permanently|Who can restore and delete permanently]].
- An LDAP server comes back with its bind password exactly as it was stored.
  You do not have to enter it again.
- A mapping to a role or a user group that no longer exists is not restored.
  The restore notes name the item that is missing.
- FOG stops the restore and keeps the copy when a live plugin record already
  uses a unique value or combination of values from the copy. For example,
  this happens when another LDAP group on the same LDAP server has taken the
  saved group's name. The restore returns HTTP 409. The message identifies
  the record and fields when FOG can identify the record and it is in your
  scope. A generic conflict message covers records outside your scope and
  conflicts detected only by the database.
- The plugins must be from fog-plugins v1.6.39 or later. An older plugin
  still deletes the item, but its mappings are not kept in the copy.

### Deleted Menu Items

**Imaging → Boot → iPXE Menu → Deleted Menu Items** lists the iPXE menu items
that were deleted. In FOG 1.8.0 and earlier, this page is **FOG Configuration
→ Recently Deleted**, and it is the only list of deleted items. In FOG 1.9 and
later, the same copies also show in **Administration → Recently Deleted**.
Both views use the same retention setting.

**Restore selected** and **Delete permanently** are below the list on the left,
because both act on the ticked rows.

- **Restore selected** puts the item back with its original id, password and
  networks. FOG refuses the restore, and changes nothing, when another item
  now has the same name or id, or when the parent menu or a network no longer
  exists. Restore the parent menu first. If another item is now the default,
  the restored item comes back as not default.
- **Delete permanently** removes the copy. You cannot undo this.

The page needs `ipxe.view`. **Restore selected** needs `ipxe.create`, and
**Delete permanently** needs `ipxe.delete`.

## Network

>[!info] Applies to FOG 1.7.0 and later
>The Network Services, DHCP Leases and Network Settings pages moved out of
>**FOG Configuration**. They are now in the **Network** menu.

See [[management/web/network|Network]] for these pages. The old links redirect to the new
pages.

## Email Settings

FOG can send an email when an image task completes. The settings are in:

> FOG Configuration → FOG Settings → FOG Email Settings

| Setting | What it does |
| --- | --- |
| `FOG_EMAIL_ACTION` | Turns the image task completion email on or off. |
| `FOG_EMAIL_ADDRESS` | The recipients. Separate addresses with commas. `${user-name}` becomes the user who created the task, and `${server-name}` becomes the storage node name. |
| `FOG_FROM_EMAIL` | The address on the From line. `${server-name}` becomes the storage node name. If it is empty, FOG uses `noreply@fogserver.com`. |

### Mail command

The **Mail command** row shows the command that PHP uses to send all FOG
email. It is `sendmail_path` in the `php.ini` that PHP-FPM reads, for example
`/usr/sbin/sendmail -t -i`. The row is read-only, because PHP reads that value
only at startup. To change it, edit `php.ini`, then restart PHP-FPM. A PHP-FPM
pool file can also set it, with `php_admin_value[sendmail_path]`. A pool value
overrides `php.ini`.

If the command is not installed, the row shows a red message under the value.
Install a mail server, such as postfix, or point `sendmail_path` at a command
that is installed.

>[!note] FOG_EMAIL_BINARY is removed
>Older builds had a `FOG_EMAIL_BINARY` setting. It never had an effect: PHP
>always used `sendmail_path`. The schema update removes the setting, and the
>**Mail command** row replaces it.

### Bounce address

Each email also has a hidden bounce address (the envelope sender). The mail
server sends failure notices to it, and some relays use it to accept or
refuse a message. FOG does not set it, so it is the mail command's default:
usually the web server account, for example `apache@yourserver`.

To use a different bounce address, add `-f` to `sendmail_path`, then restart
PHP-FPM:

```ini
sendmail_path = /usr/sbin/sendmail -t -i -f fog@example.com
```

### Send a test email

Under the email settings, **Send a test email to** sends one message through
the same path as the image task completion email. Type one or more addresses,
separated by commas, then click **Send test email**. The form shows only to a
user with the `settings.edit` permission. Each send writes an `email.test` row
to the audit log.

| Result | Meaning |
| --- | --- |
| **Test Email Sent** | The local mail server accepted the message. This does not mean it was delivered. Check the inbox. If the message does not arrive, read the mail server log, for example `journalctl -u postfix`. |
| **Test Email Queued, Not Sent** | The mail command is postfix, exim or sendmail, and it accepted the message, but nothing listens on port 25 on this server. The mail server is probably stopped, so the message waits in the queue. Start it, for example `systemctl enable --now postfix`. The same warning shows under **Mail command**. |
| **The mail command ... is not installed or is not executable** | `sendmail_path` names a command that is not there. See [[#Mail command]]. |
| **The mail command refused the email.** | The command ran and failed. The text after it is PHP's reason. |

>[!warning] The test From can differ from the real From
>Both emails leave from the main FOG server, because every client reports
>its task to that server. But `${server-name}` in `FOG_FROM_EMAIL` fills in
>differently. A real image task email uses the name of the storage node that
>served the task, for example `noreply@node1.com`. The test has no task, so
>it uses `fogserver`, for example `noreply@fogserver.com`. A relay can accept
>one and refuse the other. To make the two the same, set `FOG_FROM_EMAIL` to
>a fixed address on your own domain, such as `fog@example.com`.

For more help, see [[kb/troubleshooting/troubleshoot-email|Troubleshooting email]].

## Other Settings

### Technician confirmation for intermediate reboots

>[!info] Applies to FOG 1.9 and later with a compatible FOS build

In **FOG Configuration → FOG Settings → FOG Boot Settings**, the
`FOG_REGISTRATION_SB_CONFIRM_REBOOT` setting defaults to off. An upgrade
keeps its saved value. If registration confirmation was already enabled, firmware
updates and firmware preparation before a deployment also wait after
upgrading to compatible Core and FOS versions.

With compatible Core and FOS versions, an affected client waits for a
technician to press **Enter** before a required FOS reboot during
Secure Boot enrollment, a Firmware Update task, or firmware preparation
before deployment. This includes Full Registration, Quick Registration,
Quick Registration Profiles, and a Firmware Update task that starts after
a deployment. The prompt explains when to enter UEFI Setup or select PXE
again. FOS prepares a pending MOK request before reboot. The technician
still completes it in MokManager on the next boot.

The wait has no timeout and applies separately to each affected computer,
including individual, scheduled, and group tasks. A multicast client
that waits before deployment has yet to join its session. Leave the
setting off for unattended work. Other multicast participants still use
the session's configured wait time. A client that returns after the
session has started may have missed that deployment. Normal capture and deployment
completion, including the task's shutdown choice, follows the existing
flow.

Pressing Enter only requests a restart. If a task was canceled while FOS
was waiting, the next PXE boot follows the server's current task state.
A capsule already staged on the computer can still be applied by the
firmware at restart. Canceling the task does not remove that capsule.

A FOS build that only supports registration confirmation still prompts
only after successful Setup Mode registration enrollment. Older builds
without confirmation support keep their existing reboot behavior.

### Firmware approval

>[!info] Applies to FOG 1.7 and later

The setting `FOG_FIRMWARE_APPROVAL` is in the **Firmware** category of **FOG Settings**. It has two values. The default is `off`.

| Value | What the Firmware Update task installs |
|---|---|
| `off` | Every update that fwupd offers, except a release that is excluded on the **Firmware** page. |
| `required` | Only a release that is approved on the **Firmware** page. |

Any other stored value, or a missing value, acts as `required`. The page refuses to save a value that is not `off` or `required`.

An older FOS sends no credential, so the server refuses its firmware inventory post, and the host's Firmware tab stops updating until FOS is updated.

### Firmware update window and limit

>[!info] Applies to FOG 1.7 and later

Two settings in the **Firmware** category hold a Firmware Update task, a Secure Boot dbx Update task, or a Deploy task with **Update firmware first**, before it starts. A Deploy task that does not update firmware first is never held. With [[management/web/config#Firmware updates before or after every deploy|FOG_FIRMWARE_WITH_DEPLOY]] on `before`, only a deploy with **Wait for the firmware update window** is held. Both are off by default. A Firmware Inventory task is never held.

| Setting | Value | Effect |
|---|---|---|
| `FOG_FIRMWARE_WINDOW` | Empty (default), or `HH:MM-HH:MM` | A task starts only inside the window. The time is the server's display time zone. The start time is inside the window and the end time is outside it. A window can cross midnight: `22:00-05:00` allows 22:00 through 04:59. |
| `FOG_FIRMWARE_MAX_CONCURRENT` | `0` (default, no limit), or a number up to 10000 | A task starts only while fewer than this many firmware tasks run. |

A held host stays in FOS and checks in again every 30 seconds. It shows the reason, for example `20 firmware updates are running; the limit is 20 (waiting 2 min 30 sec)`. It starts when the window opens or a running task ends.

- The settings hold only the start. A running task is never stopped, and a host that reboots in the middle of its update is not held again.
- A firmware task that has run for more than 2 hours no longer counts toward the limit. A host that stopped in the middle of an update does not block the others forever. Cancel such a task on the **Tasks** page.
- The limit is not exact. Hosts that check in at the same moment can start together and pass the limit by a few.
- The settings page refuses a window that is not `HH:MM-HH:MM`, a window that starts and ends at the same time, and a limit below 0.

An older FOS does not know the hold reply. It stops a held task after 10 check-ins with "Could not checkin". Update FOS; the installer pulls the latest FOS release.

To start the tasks at a set time, schedule them with **Schedule Later** or **Schedule Crontab Style** when you create the task. The window then keeps late starters inside the hours you chose.

### Firmware updates before or after every deploy

>[!info] Applies to FOG 1.9 and later

`FOG_FIRMWARE_WITH_DEPLOY`, in the **Firmware** category, decides whether a deploy also updates firmware.

| Value | What a deploy does |
|---|---|
| `off` (default) | Updates firmware only when the person who starts the deploy selects **Update firmware first**. |
| `before` | Every Deploy, **Deploy - No Snapins** and Multicast task of a registered host installs the approved firmware updates first, then deploys the image. |
| `after` | Every Deploy task of a registered host is followed by a Firmware Update task of its own. |

#### Before the deploy

`before` applies wherever the task starts: the web UI, a group, a schedule, the API, the boot menu, a boot PIN, and a registration that deploys. It also applies to a deploy of an archived image generation. Only tasks that are created after the change follow it. A failed or unavailable update does not stop the deploy.

`before` does not apply to these:

- **Deploy - Debug**, or another deploy with the debug option on
- A WIM image, which WinPE deploys
- A computer that is not registered
- A deploy that the Capone plugin starts (FOG 1.8 and earlier), because it creates no Deploy task for a registered host

>[!info] A deploy that nobody asked to wait does not wait
>With `before` on, a deploy that checks in outside `FOG_FIRMWARE_WINDOW`, or while `FOG_FIRMWARE_MAX_CONCURRENT` is reached, goes on at once without the firmware step. This is decided once: if the computer then waits for a free slot on the storage node, it still deploys without firmware updates, also when the window opens in the meantime. The limit counts each running deploy that updates firmware first, also while it writes the image. With a limit of 2, a group of 30 computers can deploy 28 of them without firmware updates.
>
>To make a deploy wait for the window and the limit, tick **Wait for the firmware update window** on the task page of a Deploy task. This needs permission to start Firmware Update tasks.

A computer in a multicast session updates its firmware **before** it joins the session. This needs a FOS release that supports it. With an older FOS, the computer joins at once, without firmware updates, and the task log says so.

- A BIOS update that needs a reboot is safe: the computer has not joined yet. It joins after the reboot.
- The firmware limit counts the computer only until it joins, not while it receives the image.
- A failed update changes nothing for the session.
- The session does not wait longer for a computer that updates its firmware than for any other slow computer. `FOG_UDPCAST_MAXWAIT` is the time that the session waits, in minutes, after the first computer is ready. Before you use `before` with multicast, set it higher than your slowest firmware update, with its reboot.
- When the session starts without the computer, its task fails, and its disk is not changed. The task log says `The multicast session started before this computer joined it`. Use **Retry incomplete hosts** on the session page, or start a new deploy. In rare cases a computer checks in just as the transfer starts, before FOG has recorded the start. It then joins too late, as any computer can.
- A computer that does not boot from the network again, for example after a BIOS update, keeps its task open after the session ends. Cancel the task, then deploy again.
- The session page shows a computer that updates its firmware as **Updating firmware**, and counts it as waiting. **Start Now** cancels its task, as it does for a computer that has not arrived.

When a deploy goes on without firmware updates, or an update fails, the deploy's task log gets a warning with the reason. See it under **Task Management → Task Logs**, and in the **Message** column of **History Items → Task History** on the host page and on the group page. A failed update is reported only by a FOS release that supports it.

The person who starts the deploy needs no permission for Firmware Update tasks, because the administrator made the choice in the setting. This is also true for `after`. See [[management/web/tasks#Update firmware first on a deploy|Update firmware first on a deploy]].

#### After the deploy

With `after`, the deploy finishes first and the firmware cannot delay or break it. When the deploy ends, also when it fails, FOG creates a Firmware Update task for the host. The deploy keeps its own result, and the firmware task has its own entry in the task list and in the task logs.

- FOS runs the Firmware Update task in the same boot, before the final reboot or shutdown. This needs a FOS release that supports it. An older FOS reboots, and the task runs at the next network boot.
- The shutdown choice of the deploy moves to the Firmware Update task. The host shuts down when the firmware is done, or when the update fails. After a failed deploy with shutdown on, the host powers off, and FOG wakes it for the Firmware Update task.
- When the deploy ends outside `FOG_FIRMWARE_WINDOW`, FOG creates no task now. The host boots into its new system, and FOG schedules the Firmware Update task for the next time the window opens. The task wakes the host.
- When `FOG_FIRMWARE_MAX_CONCURRENT` is reached, FOG schedules the task for 30 minutes later, or for the next opening if the window is closed by then. Firmware tasks that still wait to start count here too, so the hosts of one multicast do not wait for each other.
- The task log of the deploy gets a warning with the scheduled time. The schedule is under **Task Management → Scheduled Tasks**, where you can cancel it. A host has only one such schedule. A later deploy moves it, or removes it when the update can start at once.
- A one-time Firmware Update that you scheduled for the host yourself stays. When it runs no later than FOG's own would, FOG makes none, and the task log says so.

>[!warning] BIOS updates and a scheduled task need a network boot
>A BIOS update is applied during a reboot, and FOS checks the result at the next network boot. A host that starts from its disk first does not come back to FOS. Its Firmware Update task then stays open until the host network-boots, and the final shutdown does not happen. The task log says so. On such a host, the legacy FOG Client can reboot the computer again and again while the task is open. The FOG Agent reboots it once for each task. Cancel the task to stop this. A scheduled Firmware Update task also starts only when the host network-boots.

`after` also applies to Multicast and to **Deploy - No Snapins**. It does not apply to these:

- **Deploy - Debug**, or another deploy with the debug option on
- A WIM image
- A computer that is not registered, or that waits for approval
- A deploy that already updated firmware first
- A host whose hardware model does not allow firmware updates

## Table display mode (infinite scroll vs. paging)

>[!info] FOG 1.6
>This setting does not exist on FOG 1.5, which renders management tables with
>an older, different JavaScript table library and has no scroll-mode toggle.
>See the [1.5 version](https://docs.fogproject.org/en/1.5/management/web/config/) of this page.

The management list and export tables (Hosts, Images, Snapins, and so on) can
page through records in one of two ways, controlled by a single install-wide
setting:

> Other Settings → FOG Settings → FOG View Settings → FOG_TABLE_SCROLL_MODE

- **infinite** *(default)* — virtual scroll: rows load in chunks as you scroll
  and there is no page-number bar. Best for quickly skimming large lists.
- **paged** — the classic page-number pager with a per-page length selector.

The setting applies to every management table on the next page load. Choose
**paged** if you prefer page numbers, or if infinite scroll doesn't suit your
browser or workflow.

>[!note]
>A few tables — such as the FOG Settings table itself — always use paging
>regardless of this setting, because they are grouped and search-driven.

## Host identity (MAC address vs. firmware)

>[!info] FOG 1.6
>This setting does not exist on FOG 1.5, which identifies a host by its MAC
>address alone.

FOG identifies a booting machine by its MAC address. Because a MAC belongs to
a network interface rather than to a machine, that breaks wherever the
interface is shared or replaced - a USB NIC carried around a bench, a docking
station, a laptop with no onboard Ethernet, a swapped network card. FOG 1.6
can additionally read the machine's SMBIOS identity (system UUID, system
serial, baseboard serial and chassis asset tag) and use it as a second
opinion.

> Other Settings → FOG Settings → General Settings → FOG_HOST_IDENTIFY_SMBIOS

- **Off - MAC address only** - the firmware values are ignored entirely.
- **Log - MAC decides, log disagreements** *(default before FOG 1.10)* - the MAC still decides
  every question. Whenever the firmware would have answered differently, one
  line is written to the web server error log naming both answers. This mode
  changes no behaviour; it exists so you can find out what your own hardware
  reports before trusting any of it.
- **Enforce - firmware identity wins** - a unique firmware match overrides the
  MAC at boot, and at registration a machine with an unknown MAC whose
  firmware names exactly one host is attached to that host rather than
  registering as a duplicate. Overrides are still logged.

- **Register - enforce, and a machine on another host's MAC registers as new**
  *(default on a new server, FOG 1.10 and later)* - see
  [[kb/reference/host-identity#Many computers on one network adapter|Many computers on one network adapter]].

A server that you update keeps its mode. On a server in **Log**, leave it
there until your own error log tells you your hardware is
trustworthy, then switch. Going back is the same single change.

### Values to ignore

> Other Settings → FOG Settings → General Settings → FOG_HOST_IDENTIFY_SMBIOS_IGNORE

Some firmware reports the same default value on many machines, for example
`To be filled by O.E.M.` as the serial. FOG already ignores the common
defaults. If your hardware reports a default that FOG does not know, add it
here. Put one value per line. Case does not matter. FOG ignores the value
from the next boot or agent check-in. You do not have to restart anything.

The setting is empty by default. It is available from the December 11, 2026
stable release.

[[host-identity|Host Identity]] covers the matching rules, the log lines and
how to read them, and a step-by-step procedure for moving from Log to Enforce.

## Capture auto-repair

>[!info] Applies to FOG 1.9 and later
>An older FOG server has no such setting. It sends nothing, so FOS repairs the
>source disk. On an older FOS the setting has no effect.

> Other Settings → FOG Settings → General Settings → FOG_CAPTURE_AUTO_REPAIR

This checkbox is on by default. When a capture finds a damaged partition table
on the source disk, FOS runs `fixparts` on that disk. The repair changes the
source disk. FOS sends a warning to the Task Log for each repair.

Clear the checkbox to stop this. The server then sends the kernel argument
`captureautorepair=0` on capture tasks. FOS stops the capture and does not
change the disk.

[[hybrid-mbr|Hybrid MBR disks (Boot Camp, isohybrid)]] describes the checks and
the warning text. [[hybrid-mbr-capture-errors|Capture stops - GPT-HYBRID or a failed partition table check]]
covers the stop messages.

## Other Tag labels

>[!info] Applies to FOG 1.9 and later
>An older FOG server has no such settings and always shows **Other Tag #1**
>and **Other Tag #2**.

> Other Settings → FOG Settings → General Settings → FOG_OTHER_TAG_1_LABEL
>
> Other Settings → FOG Settings → General Settings → FOG_OTHER_TAG_2_LABEL

Each host has two free text fields, Other Tag #1 and Other Tag #2. Many sites
use them for an asset tag or a cost center. These two settings give the fields
your own names, for example `Asset Tag` and `Cost Center`.

The name shows on Host create, on the **Inventory** tab of Host edit, on the
group inventory, and in the **Hardware Report** headings and its CSV, Copy and
Excel exports. The stored data and the database columns do not change.

Leave a setting empty to keep the default name. The default is **Other Tag #1**
or **Other Tag #2** on the host pages, and **Other Primary** or **Other
Secondary** in the Hardware Report.

## Organization logo

>[!info] Applies to FOG 1.9 and later
>An older FOG server has no such setting.

> Other Settings → FOG Settings → Rebranding → FOG_WEB_LOGO

Upload your organization's logo so staff can recognize the FOG server. The
logo shows in two places:

- **The sign-in page.** The logo shows above "FOG Project", over the sign-in
  form.
- **The sidebar.** The logo takes the place of the brand text. When you
  collapse the sidebar, the logo stays.

With the setting empty, FOG shows its default branding. The dark theme puts
the logo on a light tile, so dark text in the logo stays readable.

### File limits

- **PNG or JPEG only.** The file name must end in `.png`, `.jpg` or `.jpeg`,
  and the extension must match the file content. FOG refuses SVG, because the
  sign-in page shows the logo to visitors who are not signed in.
- **2 MiB or smaller.**
- **2048 pixels or fewer on each side.**

FOG decodes the image and saves a new copy under a name it makes. The copy
keeps the PNG transparency. It does not keep the file's metadata, or any data
after the end of the image, such as a camera trailer.

### Sharp logos on HiDPI screens

The page shows the logo small: at most 3 by 2 rem in the sidebar, and at
most 14 by 6 rem on the sign-in page. Upload the PNG at two or three times that size. The
browser scales it down, so it stays sharp on a HiDPI screen.

### Replace or remove the logo

- **Replace:** choose a new file. The new logo replaces the old one, and FOG
  deletes the old file.
- **Remove:** click **Remove logo**. FOG deletes the file and shows the
  default branding again.

You need the `settings.edit` permission to change the logo. The REST API
cannot set or delete this setting. Use the FOG Settings page.

The installer keeps the logo when you update FOG.

### Brand text

> Other Settings → FOG Settings → Rebranding → FOG_WEB_BRAND_TEXT

This setting sets the text in the sidebar when no logo is set. The page title
in the browser tab ends with the same text, for example `Dashboard | FOG
Project`.

- The default is `FOG Project`. FOG translates the default into the language
  you choose.
- Other text shows as you type it.
- Leave the setting empty to show no text. The sidebar then shows nothing in
  that place, and the page title has no suffix.

When you set a logo, the logo shows in the sidebar in place of the text. The
page title still uses the text.

## Boot Image Key Map

It is possible to change the keymap or keyboard layout of the linux boot
image. In order to change the key map, go to:

> Other Settings → FOG Settings → General Settings → FOG_KEYMAP

You can expand the possible values for keymaps below, if left blank it
will default to **us**.

```
azerty
be-latin1
fr-latin0
fr-latin1
fr-latin9
fr
fr-old
fr-pc
wangbe2
wangbe
ANSI-dvorak
dvorak-l
dvorak
dvorak-r
tr_f-latin5
trf
bg_bds-cp1251
bg_bds-utf8
bg-cp1251
bg-cp855
bg_pho-cp1251
bg_pho-utf8
br-abnt2
br-abnt
br-latin1-abnt2
br-latin1-us
by
cf
cz-cp1250
cz-lat2
cz-lat2-prog
cz
defkeymap
defkeymap_V1.0
dk-latin1
dk
emacs2
emacs
es-cp850
es
et
et-nodeadkeys
fi-latin1
fi-latin9
fi
fi-old
gr
gr-pc
hu101
hypermap.m4
il-heb
il
il-phonetic
is-latin1
is-latin1-us
it2
it-ibm
it
jp106
ko
la-latin1
lt.baltic
lt.l4
lt
mk0
mk-cp1251
mk
mk-utf
nl2
nl
no-latin1.doc
no-latin1
no
pc110
pl2
pl
pt-latin1
pt-latin9
pt
ro
ro_win
ru1
ru2
ru3
ru4
ru-cp1251
ru
ru-ms
ru_win
ru-yawerty
se-fi-ir209
se-fi-lat6
se-ir209
se-lat6
se-latin1
sk-prog-qwerty
sk-qwerty
sr-cy
sr-latin
sv-latin1
tralt
tr_q-latin5
trq
ua
ua-utf
ua-utf-ws
ua-ws
uk
us-acentos
us
croat
cz-us-qwertz
de_CH-latin1
de-latin1
de-latin1-nodeadkeys
de
fr_CH-latin1
fr_CH
hu
sg-latin1-lk450
sg-latin1
sg
sk-prog-qwertz
sk-qwertz
slovene
```

## Settings Cache

>[!info] FOG 1.6
>1.5 has no settings cache at all — every setting read hits the database
>directly, every time. See the [1.5 version](https://docs.fogproject.org/en/1.5/management/web/config/) of
>this page.

FOG reads its global settings constantly — on every page load, and inside the
background services. To avoid asking the database for the same values over and
over, FOG keeps a short-lived **cache** of those settings. You normally never
need to think about it: settings you change in the web UI take effect as usual,
and cached values are automatically re-read once the cache **TTL** expires
(5 minutes by default).

You can inspect and control the cache at the bottom of:

> FOG Configuration → FOG Settings

### Viewing the cache

At the bottom of the **FOG Settings** page is a read-only cache readout:

| Field | Meaning |
| --- | --- |
| **Keys cached** | How many distinct settings are currently held in the cache. |
| **Hits / Misses / Queries** | For the page you are viewing: how many setting reads were served from the cache (hits) versus the database (misses), and how many database queries that took. A high hit rate means the cache is doing its job. |
| **TTL** | How long, in seconds, a cached value is trusted before it is re-read from the database. |
| **Persistent file** | Whether the shared, cross-request cache file exists and how old it is. While it is present and fresh, a page load is served entirely from it with **no database queries**. Shown as *disabled* only if the persistent file cache has been turned off. |
| **Last flush** | How long ago the cache was last flushed, across all FOG processes. |
| **Cached keys** | The names of the settings currently cached. |

>[!note]
>The Hits / Misses / Queries figures reflect the **page you are currently
>viewing** — reload the page to take a fresh sample. Thanks to the persistent
>file, a normal reload is usually served entirely from cache, so you will
>typically see **0 queries** even though the counters reset each page load.
>Only setting **names** are ever shown here; setting **values** (which can
>include passwords and API tokens) are never exposed.

>[!warning] Sensitive settings
>Passwords, tokens and other secrets are **never written to the persistent
>cache file** — they are always read straight from the database. So those
>particular settings will always show as a query rather than a cache hit, by
>design.

### Flushing and refreshing

Two buttons on the FOG Settings page let you control the cache by hand:

- **Flush Settings Cache** — discards the cached values, so every setting is
  re-read from the database the next time it is needed.
- **Refresh Settings Cache** — reloads all settings from the database right away
  and reports how many were loaded.

Both actions raise a cross-process signal, so **every** FOG process — the web UI
*and* the background services — picks up the change on its next read, not just
the worker that handled your click.

>[!tip]
>You rarely need these. The main reason to use them is when you have changed
>a setting **outside** the web UI — for example directly in the database — and
>want FOG to pick it up immediately instead of waiting up to the TTL
>(5 minutes). Changes made through the web UI do not require a manual flush.

### Automating with the API

The same actions are available through the FOG API for scripting. Like any FOG
API call, they need an authenticated request &mdash; an `Authorization: Bearer`
API token, or the `fog-api-token` + `fog-user-token` pair. See
[[kb/integrations/api-v1#Authentication]]:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/fog/settings/cache` | Return the cache stats shown above as JSON (names and counters only — never values). |
| `POST` | `/fog/settings/cache/flush` | Flush the cache. Returns `{"status":"flushed"}`. |
| `POST` | `/fog/settings/cache/refresh` | Reload all settings. Returns `{"status":"refreshed","count":N}`. |

## FOG Client Kernel

### Overview

In FOG, there aren't really drivers you need to find and download for
your clients to work, this is because we ship a Linux kernel that has
the majority of hardware device built into it. What this means is if you
have a device that doesn't work with FOG you need to either build a new
kernel yourself or try a newer kernel that has been released via our
kernel updater.

### Kernel Types

We currently build two "lines" of kernels, one called KS or
KitchenSink. This kernel tries to include drivers for as many devices as
possible, sometimes as the cost of performance, and this is the kernel
that we ship with FOG by default. The other "line" is the PS kernel or
the Peter Sykes kernel, which is a based on a config submitted by a
user. This kernel line tries to be faster, but may not include as many
drivers as the KS kernel.

### Updating the Kernel

You can update the client kernel from the FOG web UI. Do these steps:

-   Log in to the FOG web UI.
-   Go to **Imaging → Boot → Kernels & Inits**. In FOG 1.8.0 and earlier, go
    to **FOG Configuration → Kernel Update**.
-   Select the **Kernel Update** tab. The **Available downloads** tab lists the
    releases. The newest releases are at the top.
-   Find the release and architecture that you want. Click **Download** in
    the **Action** column of that row.
    You can also select the row, then click **Download** under the table.
-   Set the file name for the kernel. To make it the default kernel, keep
    the name **bzImage**.

    > [!tip]
    > If you set a different name, you can set a host to use it in the
    > [[management/web/hosts#Kernel|Kernel]] field.

-   Keep **Also download the matching initrd from this release** selected
    to update the initrd too. FOG uses the initrd from the same release and
    architecture. Its default name is **init.xz**. Clear the option to
    download the kernel only.
-   Click **Download** in the **Confirm Download** window.

FOG downloads and checks every file before it installs any of them. If a
download fails, FOG installs nothing, and your current files stay in place.
Before FOG replaces a file, it copies the old file to the `backup`
directory.

The **Initrd Update** tab works the same way. Its option downloads the
matching kernel. If a release has no matching file, the window says so and
downloads one file only.
