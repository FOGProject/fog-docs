---
title: Remote FOG Servers
aliases:
    - Remote FOG Servers
    - Pull images from another FOG server
    - Independent server image pull
description: Connect this FOG server to another, independent FOG server, confirm its TLS pin, save an API token, and pull its images onto a local storage group
context_id: remote-fog-servers
tags:
    - 1_7-changes
    - 1_9-changes
    - management
    - web-management
    - web-ui
    - images
    - storage
    - security
---

# Remote FOG Servers

>[!note] FOG 1.7.2 and later
>This page applies to FOG 1.7.2 and later. Both
>servers need it. An older source server lists no images. An older puller has
>no **Remote FOG Servers** page.

The **Remote FOG Servers** entry is in the sidebar, after the storage group
entries. The page lets this server pull images from another FOG server. The other server is independent. It has its own
database, its own storage and its own DHCP.

Use it to load a portable server. Connect the portable server to the network of
the source server. Pick the images. Take the portable server to a place with no
uplink.

The server that holds the images is the **source**. The server that pulls them
is the **puller**. The puller always starts the transfer. The source never
pushes.

Set up the source first. See
[[image-transfer-between-fog-servers|Image transfer between FOG servers]] for the
source steps and for what every default install needs.

## Permissions

The page uses the `remoteserver` permission node. No role holds it after an
upgrade. Only a user with `*` can open the page until you grant it. See
[[roles|Roles & Permissions]].

| Action | Permission |
|---|---|
| Open the page, read the lists, run Test | `remoteserver.view` |
| Add a server | `remoteserver.create` |
| Edit a server, confirm a pin, save a token, pull, unlink | `remoteserver.edit` |
| Pull the firmware cache (FOG 1.9 and later) | `remoteserver.edit` |
| Delete a server | `remoteserver.delete` |
| Pick an image | `remoteserver.edit` and `image.create` |
| [[#Pull all images\|Turn on Pull all images]] (FOG 1.9 and later) | `remoteserver.edit` and `image.create`, and you must see the storage group of the server and its master node |
| Pull a host group | `remoteserver.edit`, `group.create` and `host.create` |
| Apply the source export (FOG 1.9 and later) | `remoteserver.edit`, and create and edit on hosts and groups |
| Save a scheduled Apply (FOG 1.9 and later) | The same as Apply the source export |
| [[#Host image assignments\|Apply host image assignments]] (FOG 1.9 and later) | The same as Apply the source export, and `host.edit` and `image.view` |
| [[#Host deployment settings\|Apply host deployment settings]] (FOG 1.9 and later) | The same as Apply the source export, and `host.edit` for each host |
| [[#Host Snapin assignments\|Apply host Snapin assignments]] (FOG 1.9 and later) | `remoteserver.edit`, `host.edit` and `snapin.view`, for hosts and Snapins in your sites |
| [[#Host printer assignments\|Apply host printer assignments]] (FOG 1.9 and later) | `remoteserver.edit`, `host.edit` and `printer.view`, for a host in your sites and printers that you can see |
| Bind or release a host (FOG 1.9 and later) | `remoteserver.edit` and `host.edit`, for a host in your sites |
| [[#Map a printer of a Remote FOG server\|Map or unlink a source printer]] (FOG 1.9 and later) | `remoteserver.edit` and `printer.view` |
| [[#Create a local printer from the list\|Create a local printer]] from the list (FOG 1.9 and later) | `remoteserver.edit`, `printer.view` and `printer.create` |
| See [[#The bound state on the host\|Bound to Remote FOG host]] on a host (FOG 1.9 and later) | `remoteserver.view` |

### Permissions on the source token

The user of the token needs these permissions on the source:

| Action | Permission on the source |
|---|---|
| **Show source groups** | `group.view` |
| **Pull group** | `group.view` and `host.view` |
| **Apply source export**, **Scheduled Apply** and **Compare hosts** (FOG 1.9 and later). This includes [[#Host deployment settings]] | `group.view` and `host.view` |
| [[#Host image assignments\|Apply host image assignments]] (FOG 1.9 and later) | `group.view`, `host.view` and `imagetransfer.pull` |
| [[#Host Snapin assignments\|Apply host Snapin assignments]] (FOG 1.9 and later) | `host.view` and `snapintransfer.pull`, and `snapintransfer.pull` in the scope of the token |
| **Show source printers** (FOG 1.9 and later) | `printercatalog.export` and `printer.view`, and `printercatalog.export` in the scope of the token |
| [[#Host printer assignments\|Apply host printer assignments]] (FOG 1.9 and later) | `host.view`, `printercatalog.export` and `printer.view`, and `printercatalog.export` in the scope of the token |

When the source refuses the token for **Show source groups**, **Pull group**,
**Apply source export** or **Compare hosts**, the message names the permission.
For example, **Apply source export** and **Compare hosts** show:

`The source server refused the token (HTTP 403). On the source server, the token and its user need group.view, host.view.`

**Show source groups** names `group.view`. **Pull group** names the permission
of the read that failed, `group.view` or `host.view`.

In FOG 1.9 and later, a token that is no longer valid has its own message:

`The source server refused the token (HTTP 401). The token is revoked, expired or disabled, or its user is disabled. Check both on the source, or save a new token on this server's card.`

See [[#Replace a saved token]].

>[!note] A plugin that hides storage (FOG 1.9)
>A plugin can hide storage groups or nodes from some users. The owner of the
>token must be able to see a storage node that has the image or the snapin, and
>its storage group. If not, the pull stops with a 409. Without such a plugin
>there is nothing to do.

## Add a server

1. Open **Remote FOG Servers**.
2. Enter a **Name**.
3. Enter the **Web address** of the source. This is the address of its web
   root, for example `https://source.example.com/fog`.
4. Select the **Pull into storage group**.
5. Click **Add server**.

The address must use HTTPS. It must have no user name in it. It must not resolve
to a loopback, link-local or unspecified address. A private address is allowed.

The master node of the storage group must be on this machine. The pull helper
writes to a local path. The form refuses any other group.

FOG reads the TLS key of the source and shows its pin. FOG sends no token yet.

## Confirm the pin

The first connection trusts the pin that you confirm. This step protects the
token.

1. On the source server, open **FOG Configuration → Certificates**.
2. Read the line **TLS pin for remote FOG servers**. See
   [[certificates|The Certificates Page]].
3. On the puller, type that pin in the field.
4. Click **Confirm pin**.

FOG compares the pin that you typed with the pin that it read. If they differ,
FOG confirms nothing. The token field stays hidden until you confirm a pin.

If the source later presents another key, the server card shows both pins and a
**Confirm new pin** button. Pulls from that server stop until you confirm. Compare
the new pin with the source before you click.

## Save a token

1. On the source, create an API token for a user whose role holds
   `imagetransfer.pull`. See
   [[image-transfer-between-fog-servers|Image transfer between FOG servers]].
   In FOG 1.9 and later, you can create the user, the role and the token in
   one click. See [[#Create a replication token on the source|Create a replication token on the source]].
2. On the puller, paste the token in **API token**.
3. Click **Save token and test**.

FOG sends one request to the source, pinned to the confirmed key. FOG saves the
token only when the source answers with a list. FOG encrypts the token with the
key in `remote.key`. The page never shows the token again.

If `remote.key` is missing, FOG refuses to save the token. Run the FOG installer
again. It creates the key.

### Replace a saved token

>[!info] Applies to FOG 1.9 and later

Replace the token when it was revoked, when it expired, or when a new action
needs a permission that its scope does not have.

1. On the source, create the new token. See
   [[#Permissions on the source token]].
2. On the puller, click the arrow beside **Edit** on the server card, then click
   **Replace token**. You need `remoteserver.edit`.
3. Paste the new token and click **Save token and test**.
4. Revoke the old token on the source.

FOG tests the new token first. When the source refuses it, the old token stays.
The pin, the linked images and the linked printers stay too.

The new token also has these effects:

| What uses the old token | What happens |
|---|---|
| **Apply on a schedule** | The schedule stops, and the card shows it as paused. Run **Apply source export** once, then save the schedule again |
| A Snapin pull that waits or runs | The pull stops. Start it again |
| **Pull all images** | The option uses the user who saved the token. It turns off when that user may not create images, or cannot use the storage group. See [[#The user of the option]] |

## Buttons on the server card

The buttons at the bottom of a server card are in groups. To open the menu of a
button, click the arrow beside it.

| Side | Button | Actions in its menu |
|---|---|---|
| Left | **Delete server** | No menu |
| Left | **Edit** | **Replace token** (FOG 1.9 and later), **Test** |
| Right | **Pull firmware cache** (FOG 1.9 and later) | **Apply host Snapin assignments** (FOG 1.9 and later), **Apply host printer assignments** (FOG 1.9 and later) |
| Right | **Show source images** | **Show source groups**, **Show source snapins** (FOG 1.9 and later), **Show source printers** (FOG 1.9 and later) |

You see only the actions that you can use on that server. When you cannot use
the button before an action, the action is a plain button. For example, a user
who cannot use **Edit** sees **Test** as a plain button.

## The lists of the source

**Show source images**, **Show source groups**, **Show source snapins** and
**Show source printers** each open a table in the server card. While a list is
open, its button reads **Hide source images**, **Hide source groups**, **Hide
source snapins** or **Hide source printers**. Click it to close the list.

Each table has search, sort and **Refresh**, and it saves its layout. The
buttons are below the table, and they work on the ticked rows. No row has
buttons of its own. See [[list-actions|Actions on List Rows]].

A button that is off says why. You see only the buttons that your permissions
allow.

When a button posts several rows, FOG sends them one at a time. A refused row
shows its reason and keeps its tick, and the other rows still go. A server that
does not answer stops the rows that are not sent yet, and FOG shows
`The server gave no answer.` The same message shows for an error reply with no
reason in it. When the run ends, the list loads again.

**Unlink selected**, **Accept source copy** and **Pull group** open a dialog
that names the rows. **Cancel** in the dialog stops the rows that are not sent
yet.

## Check the setup

On a server card, open the menu of **Edit**, on the left, and click **Test**. See
[[#Buttons on the server card]]. When you cannot use **Edit**, **Test** is a
plain button. FOG checks what a pull from that server needs. Use it when you add
a server, and when a pull does not start. You do not have to remember the steps.

Test only reads on the source. Here it changes only the contact status on the
card: when the source accepts the token, FOG updates **Last contact** and clears
the last error. In FOG 1.9 and later, a failed check on this server can show a **Fix** button. See
[[#Fix a check from the Test line|Fix a check from the Test line]]. Each check shows a
green tick, a yellow warning or a red cross. The checks are in two groups.

| Group | Check | What to do when it fails |
|---|---|---|
| On the source server | The source answers with the confirmed pin. | Check that the source is on. If its certificate changed, confirm the new pin. |
| On the source server | The source accepts the token and offers images ready to pull. | Give the token's user `imagetransfer.pull`. Tick **Allow remote pull** on each image to share. |
| On the source server | The token can read `group.view` and `host.view`. | Give the token's user both. **Show source groups** needs `group.view`. **Pull group**, **Apply source export**, **Scheduled Apply** and **Compare hosts** need both. A source on an older FOG release cannot be checked for this: update the source. |
| On the source server | The token sees one or more groups on the source. A yellow warning means it sees none, so **Pull group** has nothing to offer. | If the source uses sites, put the token's user in a site that holds the groups to pull. A user in no site sees no groups. The link opens the source's user list. In releases after FOG 1.8.1.30. |
| On this server | The master node of the storage group is on this machine. It shows the free space. | Pick a storage group whose master node is this server. |
| On this server | Image replication is on. | Turn on `SYNCREPLICATORGLOBALENABLED` and `SYNCREPLICATORIMAGESENABLED` in **FOG Settings**. In FOG 1.9 and later, click **Fix**. |
| On this server | The master node serves images over HTTPS. A yellow warning means it does not, so pulled images deploy to hosts here over NFS. In FOG 1.9 and later. | Turn on **Serve images over HTTPS** on the master node. In FOG 1.9 and later, click **Fix**. |
| On this server | Chunk index is on. A yellow warning shows when an image of this server pulls each new generation and `IMAGECHUNKINDEX` or `IMAGEVERIFYGLOBALENABLED` is off, so each file of a new generation downloads whole. In FOG 1.9 and later. | Turn on `IMAGECHUNKINDEX` and `IMAGEVERIFYGLOBALENABLED`. The Image Verify service builds the index. The source needs both on too. The index needs 64-bit PHP. In FOG 1.9 and later, click **Fix**. |

A failed check has a link to the page where you fix it. A link to the source
opens the source's own page in a new tab. Sign in there as the source
administrator. After the fix, click **Test** again, in the menu of **Edit**.

`remoteserver.view` is enough to run Test.

## Version information

>[!info] Applies to FOG 1.9 and later

Open **FOG Configuration → Versions & Updates** and look under **Paired FOG Servers**. The
overview uses the existing confirmed TLS pin and saved API token with
`imagetransfer.pull`. It reads the peer's installed version and boot file
information. When versions are comparable, it checks for updates using the
same channel versions as the local overview.

A reachable older server can still be paired and offer images through its
existing image-transfer API. If it lacks the newer version operation, the
overview reports **Server API does not provide version information**. A
missing token, pin mismatch, or unreachable server has its own status. Local
version information remains available independently of a peer's response.
See [[1.6/management/web/config#FOG Version Information|FOG Version Information]].

## Fix a check from the Test line

>[!info] Applies to FOG 1.9 and later

A failed check on **this server** can show a **Fix** button beside its text.
Click it to turn the setting on. FOG then runs **Test** again, so you see the
new result at once. A check on the source never has a button, because FOG
never writes to the source. Those checks keep their link.

| Check | What **Fix** does | Permission needed |
|---|---|---|
| Image replication is on | Turns on `SYNCREPLICATORGLOBALENABLED` and `SYNCREPLICATORIMAGESENABLED`. | `remoteserver.edit` and `settings.edit` |
| The master node serves images over HTTPS | Turns on **Serve images over HTTPS** on the master node of the storage group. | `remoteserver.edit` and `storagenode.edit` |
| Chunk index is on | Turns on `IMAGECHUNKINDEX` and `IMAGEVERIFYGLOBALENABLED`, each one only when it is off. | `remoteserver.edit` and `settings.edit` |

The button shows only to a user who holds both permissions. Without them, the
user sees the text and the link, as before.

FOG tells the sync daemons about a changed setting. You do not restart a service.
FOGSyncReplicator pulls on its next pass.

Each Fix writes an audit entry that names the user who clicked it.

## Create a replication token on the source

>[!info] Applies to FOG 1.9 and later
>Run this on the **source** server. The source needs FOG 1.9 for the card.
>The puller needs only FOG 1.7.2 or later.

The **Let another FOG server pull from this one** card is on the
**Remote FOG Servers** page of the source. It replaces the manual steps of
making a user, a role and a token. The card shows only to a user who holds
`user.create`, `imagetransfer.pull`, `group.view` and `host.view`, as well as
`remoteserver.view` for the page.

1. Enter the **Name of the other server**. Use 1 to 38 characters: lowercase
   letters, digits, dots and hyphens. The name must start and end with a letter
   or a digit.
2. Check **Expires**. FOG fills in the date 365 days ahead. If the setting
   `FOG_API_TOKEN_MAX_DAYS` is shorter, FOG uses that limit. You can pick an
   earlier day. The date is required.
3. If the source uses sites, pick one or more **Sites of the user**. The list
   holds only your own sites. A user with no site restriction sees all sites
   except the all-sites entry. The token then sees only the groups and hosts of
   those sites.
4. Click **Create replication token**.

FOG creates these in one step:

- An API-only user named `remote-pull-<name>`. It has a random password that
  nobody sees. It has no legacy API token and no legacy API access.
- A role named **Remote Image Replication** granted to that user. The role
  holds exactly `imagetransfer.pull`, `group.view` and `host.view`. Nothing
  else.
- One API token. The token holds the same three permissions, has the expiry
  that you set, and is limited to the sites that you picked.

If any part fails, FOG makes none of them. FOG refuses a name that an existing
user holds. FOG refuses a token that has more rights than your own account.

FOG shows the token **once**, with a **Copy** button. FOG does not keep the
token and cannot show it again. Paste it into **API token** on the puller. See
[[#Save a token|Save a token]]. If you lose it, revoke it and create a new one.

To revoke the token, open the user `remote-pull-<name>` in **Users**, then the
**API Tokens** tab, and delete the token. The puller then gets a 401. Delete the
user to remove the account as well.

The card creates the user, the role grant and the token as separate audit
entries. Each entry names the user who clicked.

If the role **Remote Image Replication** is missing or someone changed its
permissions, the card says so and has no button. Make the role again with the
exact three permissions.

## HTTPS by default for new installs

>[!info] Applies to FOG 1.9 and later

A new storage node, and the master node that a fresh install creates, has
**Serve images over HTTPS** on. An upgrade changes no existing node. Turn it on
by hand for a node that you want to change, or use **Fix** on the Test line for
the master node.

On the master node of the FOG server, a deploy of a verified image goes over
HTTPS as soon as the setting is on. A remote node also needs its TLS pin
before it serves over HTTPS.

## Pull an image

Click **Show source images** to list the images that the source offers. The
table shows the generation, the **Size**, **Ready to pull**, **Local copy** and
**Auto** of each image.

1. Tick one image and click **Pull** below the table.
2. Check the **Local image path**. FOG proposes the source name made safe. It adds
   a suffix when the name is in use.
3. Tick **Pull again when the source has a new generation** to keep the image
   current. This is the **Auto** setting.
4. Click **Pull** in the dialog.

FOG creates a local image. The image is disabled and has **Allow remote pull** off.
In FOG 1.9 and later, at the pick, a Partclone or WIM image takes
[[1.6/management/web/images#Turn off Fast Startup|Turn off Fast Startup]] from
the source. A later pull does not change it. You can change it on this server.
The next pull pass fetches the files. When the first pull finishes, FOG enables
the image if it was enabled on the source. FOG also adds the image to the storage
group, so replication carries it to the other nodes of the group.

FOG refuses a pick when:

- an image of that name exists already;
- an image in Recently Deleted has its files in the local path. See
  [[kb/troubleshooting/capture-refused-deleted-image-folder|Capture Refused — An Image in Recently Deleted]];
- the local path is not one new folder name, or is a reserved name such as `dev`,
  `postdownloadscripts`, `postinitscripts`, `.fog-pull` or `.chunks`;
- this server has no operating system, image type or partition type of the name
  that the source uses.

A pick needs `image.create` as well as `remoteserver.edit`.

### The buttons below the image list

| Button | On when you tick | When it is off |
|---|---|---|
| **Unlink selected** | One or more linked images | `Select one or more linked images` |
| **Accept source copy** | One or more images, all with **Local copy changed** | `Select one or more images whose local copy changed` |
| **Pull now** | One or more linked images | `Select one or more linked images` |
| **Turn on Auto** and **Turn off Auto** | One or more linked images | `Select one or more linked images` |
| **Pull** | One image that is ready to pull and not linked | `Select one image`, `This image is linked already.` or `The source is not ready to send this image.` |

The **Auto** column shows **Yes** or **No** for a linked image. To change it,
tick the images and click **Turn on Auto** or **Turn off Auto**.

### Pull all images

>[!info] Applies to FOG 1.9 and later

FOG can pick the images of the source for you. Use it for a second site that
must have the same images as the first one.

1. On the card of the remote server, click **Edit**.
2. Tick **Pull all images that this server offers** and save.

The option is off for every server until you turn it on. When it is on, each pull
pass adds every image that is ready to pull and that you did not pick before. An
added image is the same as a picked one with **Auto** on: it is disabled until
its first pull finishes, and **Allow remote pull** is off. When the source offers
a new image later, the next pass adds it.

>[!warning] Check the free space first
>The source decides how many images it offers. An image that is enabled on the
>source is enabled on this server after its first pull.

FOG does not add these images:

- **An image that you unlinked or deleted on this server.** FOG does not add it
  again. You can still pick it by hand.
- **An image whose name is in use on this server.** FOG makes no copy with
  another name. When the name is free, the next pass adds the image.
- **An image that this server cannot use,** for example because it has no
  operating system of that name.

The reason shows on the row of the image in the list of source images. If the
list says `Ask an administrator for the reason.`, your account does not see all
the images that the reason can name.

#### The user of the option

FOG adds the images with the permissions of the user who turned the option on,
and checks them again for each image. If that user is disabled or deleted, or
loses a permission or the storage group, FOG adds no more images. The server card
says why. Linked images still update.

To continue, a user with the permissions turns the option off and saves, then
turns it on and saves again. FOG then uses that user.

These changes also affect the option:

| Change | Result |
|---|---|
| A new token, a newly confirmed pin or another storage group | If the user who saves may turn the option on, it stays on and uses that user. If not, it turns off, and the message says so |
| Another address | The option turns off. FOG forgets which images you unlinked or deleted |

Each added image has an entry in the audit log with the user, the remote server
and the image.

## WIM images

>[!info] Applies to FOG 1.9 and later

Both servers need FOG 1.9 or later for a [[wim-imaging|WIM image]]. If one
server is older, the list of source images shows no WIM image.

To offer a WIM image, open the image on the source, tick **Allow remote pull**
and click **Update**. Pull it as any other image.

A deploy of a WIM image needs HTTPS. Turn on **Serve images over HTTPS** on the
storage node of this server that deploys the image. See
[[wim-imaging#What you need|What you need for WIM imaging]].

### What FOG copies

| Setting | When FOG copies it |
|---|---|
| **Imaging Engine** | At the pick. A pull never changes it after that. |
| **WIM Compression** | At the pick, and with each new generation. |
| Index and applied size | At the pick, and with each new generation. |
| Recovery partition option | At the pick only. You can change it on this server. |
| **Turn off Fast Startup** | At the pick only. You can change it on this server. |

A pull takes the whole `image.wim`, with every index in it. The box **Allow
remote pull** belongs to the image, but the file belongs to the folder. If two
images on the source share one WIM file, you pick each one. This server then
holds two copies of the file.

### When FOG refuses a WIM image

FOG checks the settings from the source before it moves a file. A refused pick
creates nothing. A refused later pull leaves the local copy as it is.

| Message | What to do |
|---|---|
| `The source sent WIM settings that this server cannot use.` | Check **WIM Compression** and the WIM file of the image on the source. Import the file there again, or capture the image again. |
| `The source sent an imaging engine that this server does not know.` | Update this server. |
| `The source image uses another imaging engine than the local image. Pick the image again.` | Tick the image and click **Unlink selected**. Then pick the image again with a new image name and path, or delete the old local image first. |

FOG also reads the pulled `image.wim` before it moves a file into place.

| Message | What to do |
|---|---|
| `The pulled image.wim has no index <index>. Nothing was changed.` | The file on the source does not hold the index that the source names. Import the file on the source again and select an index, or capture the image again. |
| `The pulled image.wim cannot be used: <reason>` | Read the reason. For example, the file cannot be read, or it is not a WIM file. Correct the file on the source. |
| `The pulled image.wim cannot be used: Index <index> has no Windows installation that FOG can deploy.` | For an imported file only. The source names an edition such as Windows PE. Import the file on the source again and select a Windows edition. |
| `Index <index> of the pulled image.wim has an applied size of <file size> bytes, but the source says <source size>. Nothing was changed.` | For an imported file only. The file changed after the import on the source. Import the file on the source again. |

The link shows **Failed**. After you correct the source, click **Pull now**. A
pull that was already **Moving files** stays in that state. The image stays
disabled, and FOG tries again at the next pass.

### When a pulled WIM image is Not Verified

FOG records a pulled WIM file as **Not Verified** when it has no record of a
capture or an import of that file. The **Integrity** tab shows:

`FOG did not capture this WIM image, and has no record of an import. This image cannot be deployed until you click Read file and then Import on its WIM File tab.`

Import the file on this server, see
[[wim-imaging#Import an existing WIM file|Import an existing WIM file]]. An
import is a local change. The next pull then shows **Local copy changed**. To
avoid this, import the file on the source and pull the new generation.

## How a pull runs

The pull runs in the FOGSyncReplicator service, once for each pass.

- With **Auto** on, FOG lists the source every pass. It pulls when the source
  lists a new generation. It does not ask for a grant when nothing changed.
- With **Auto** off, FOG pulls only when you click **Pull now**.
- FOG downloads each missing or changed file into a staging folder,
  `.fog-pull/<image id>`, on the storage root. FOG checks each file there.
- FOG leaves the live image folder alone until every file is checked.
- Then FOG disables the image, moves the staged files into place, removes the
  files that the source does not name, and enables the image again.

A pull that stops during the download leaves the old copy whole. The image stays
enabled and deployable. The state shows **Pulling** with a message that starts
with `Paused`. The next pass resumes from the staged files.

A pull that stops during the move leaves the image disabled. The state shows
**Moving files**. The next pass finishes the moves. A deploy of the image is
refused until then.

If a task or a multicast session uses the image, FOG waits. The message says
`Waiting: a task uses this image`. FOG tries again at the next pass.

In FOG 1.9 and later, FOG also waits while a capture, a WIM import or another
remote pull writes the files of the image. The message says
`Waiting: a capture, a WIM import or a remote pull is writing the files of this image`.
A WIM import that you start during a pull is refused with
`A capture, a WIM import or a remote pull is changing the files of the image <name>. Try again.`

A pull also waits when the folder of the image has the files of another image,
one in Recently Deleted or one that is not deleted. See
[[kb/troubleshooting/capture-refused-deleted-image-folder|Capture Refused — An Image in Recently Deleted]].

The pull needs free space on the storage root for the changed files plus
256 MiB. With less space, the image fails and the message names the space needed
and the space free. FOG changes nothing in that case.

## The state of a linked image

| State | Meaning |
|---|---|
| New | The pick is saved. The first pull has not started. |
| Pulling | The pull is in progress, or paused. The message says which. |
| Moving files | The staged files are moving. The image is disabled. |
| Up to date | The local copy is the generation that the source lists. |
| Local copy changed | Someone changed the local image after the last pull. FOG stops. |
| Gone from the source | The source does not list the image now. The local copy stays as it is. |
| Failed | A file did not match, the manifest was not safe, or there was not enough space. In FOG 1.9 and later, also when FOG [[#When FOG refuses a WIM image\|refuses a WIM image]]. |

An automatic pull that failed does not run again until the source lists another
generation. To run it at once, tick the image and click **Pull now**. A paused pull is not a failure. It runs
again at every pass.

In FOG 1.9 and later, **Storage Sync → Overview** lists every linked image in
one table. See
[[management/web/storage-sync#Background Operations|Background Operations]].

### Local copy changed

FOG never overwrites local work. Before it moves the first file, FOG compares
the local image with the copy that it pulled last. A new local generation or a
changed file list stops the pull. A capture that ends while a pull waits or
downloads stops the pull too.

In FOG 1.8.1 and earlier, a pull that waited or was cut did not make this
check when it resumed. It could replace a new local capture. Update the server
to get the fix.

Tick the image in the list of source images, then:

- Click **Unlink selected** to keep the image as a local image.
- Click **Accept source copy** to replace the local copy with the source copy.

>[!warning] Accept source copy removes your local changes
>The dialog asks:
>`Accept the source copy of each image below? The next pass replaces the local copy, and the changes in it are lost.`

Files that somebody copied into the image folder by hand, before the first pull,
also give this state. FOG changes nothing and shows
`The image folder holds files that no pull put there. Accept the source copy to replace them.`
An empty folder is not a conflict. Older versions replace such files at the first
pull. Update the server to get the fix.

In FOG 1.9 and later, an imported WIM file is local work too. You get this state
when you capture or import into the local image, before or after its first pull.

- **Unlink selected** keeps your capture or your imported file. The image gets no more
  pulls from the source.
- **Accept source copy** replaces your file at the next pass. Your capture or
  import is lost. If FOG shows
  `The local copy has no verified file list. Verify the image first.`, verify
  the image and click the button again.

### Unlink

**Unlink selected** works on a linked image in every state. The image stays on
this server as a local image. In the **Moving files** state, the image stays
disabled, and its folder holds files of two generations.

1. Tick one or more linked images.
2. Click **Unlink selected**.
3. Check the images that the dialog names, and confirm. The dialog marks an
   image in the **Moving files** state.

## Pick a Snapin from a Remote FOG server

Snapin Pick requires FOG 1.9 or later on both servers.

Use **Remote FOG Servers** to copy a shared Snapin from a confirmed peer
to a local storage group. On the source, enable remote pulling for that
Snapin and give the peer token `snapintransfer.pull` within the required
object and site scope. The Snapin must have a stored file hash. On the
destination, you need `remoteserver.edit`, `snapin.create`, and access to
the storage group.

Confirm the peer's certificate pin and save its token before opening the
Snapin catalog. Use an existing pairing token that can pass the Remote FOG
Servers setup checks and has the Snapin pull permission on the source.

1. On the card of the paired server under **Remote FOG Servers**, open the menu
   of **Show source images**, on the right, and click **Show source snapins**.
2. Tick one snapin and click **Pick snapin** below the table.
3. Enter a unique local name, a plain file name, and a storage group.
   Choose the Snapin type and provide the local run-with program.
4. Enter any local arguments. When the source uses arguments, the dialog
   asks you to provide them locally or confirm that none are needed.
5. Submit the pick and check its status in the list. The storage group's
   master downloads and verifies the file. The existing Snapin
   replication process can then copy it to other nodes in that group.

If the connection drops during the download, check the job status and try
the pick again after the connection returns. If the job reports a
permission error, ask an administrator to check the current permissions
and storage group access before retrying.

The local Snapin starts disabled and remote sharing is off. Review the
local execution settings before enabling or assigning it. The pick creates
no assignments or execution tasks.

The list shows all the snapins of the source in one table, so it has no next
page button. FOG stops after 1,000 requests to the source and shows
`The source sent too many snapins to list.`

**Pick snapin** works on one snapin. When it is off, it says why:

| Message | Meaning |
|---|---|
| `Select one snapin` | Tick exactly one row. |
| `This snapin is already here. Delete the local snapin to pick it again.` | The pick is complete. |
| `The last pick of this snapin is not finished.` | Wait for the pick to end. |
| `The source cannot send this snapin.` | The source reports that it cannot transfer this snapin. |
| `There is no storage group to pick this snapin into.` | You have no storage group to choose for the pick. |

An unchanged entry shows its existing pick. A duplicate destination name
or file stops the new pick. **Changed on the remote server. Delete the
local snapin to pick it again.** means the source name or file changed.
Review existing uses of the local Snapin before deleting it. A new pick
requires choosing its local settings again. If the catalog is unavailable
on an older peer, update that peer before using Snapin Pick. A permission
error in the catalog directs you to check the peer token's
`snapintransfer.pull` permission and scope.

Removing a pairing leaves its imported Snapins in the local inventory.
A new pairing creates its own links. If a new pick meets an existing local
name or file, choose a different local destination or review the existing
Snapin first.

## Map a printer of a Remote FOG server

This needs FOG 1.9 or later on both servers.

**Show source printers** lists the printers of a paired source server. You link
each one to a printer on this server. FOG never links two printers because they
have the same name.

A link only records which local printer stands for a source printer. It assigns
no printer to a host. [[#Host printer assignments]] does that.

### What you need for source printers

- On the source, the API token needs `printercatalog.export` in its scope, by
  name. A token with full access (`*`) does not include it. The user of the
  token needs `printercatalog.export` and `printer.view`.
- The same token needs `imagetransfer.pull`, because **Save token and test**
  tests the image list. See [[#Permissions on the source token]].
- On this server, you need `remoteserver.edit` and `printer.view`.

The source sends the name, the type, and whether a driver file and a settings
file are set. It never sends the address, the port, the driver path or the
settings path. Enter the values of this server yourself.

### Map a source printer

1. On the server card, open the menu of **Show source images** and click
   **Show source printers**.
2. Tick one printer and click **Map printer** below the table.
3. Choose the local printer and click **Map**.

The column **Local printer** shows the link. To change it, map the printer
again. Two source printers can use the same local printer.

### Create a local printer from the list

1. Tick one printer. Open the menu of **Map printer** and click
   **Create a local printer**.
2. The dialog has the form of [[printers|the printer page]]. FOG fills in the
   name and the type of the source. Enter the address, the port, the driver
   file and the settings file for this server.
3. Click **Create**. FOG makes the printer and links it.

You need `printer.create` to see this action.

### Unlink a source printer

Tick one or more printers, click **Unlink selected**, and click **Unlink** in the
dialog. The local printer stays on this server. This also works while the source
is away and its list is still open.

A row that says `No longer on the source server` is a link whose source printer
is gone. It was deleted there, or the user of the token may not see it any more.
Tick it and click **Unlink selected** to remove the link.

### When a button is off

| Message | Meaning |
|---|---|
| `Select one printer` | Tick exactly one row for **Map printer** and **Create a local printer**. |
| `Select one or more printers that have a local printer` | **Unlink selected** works on linked printers only. |
| `You may not see the local printer of this row. Ask an administrator to change it.` | The source printer is linked to a local printer that a plugin hides from you. |
| `This server does not know this printer type. Update this FOG server.` | The source is newer and has a printer type that this server does not have. |
| `No longer on the source server` | The source printer is gone. You can only unlink this row. |
| `There is no local printer to map to. Create one.` | This server has no printer that you can see. |

### When a link goes away

- You unlink it.
- You change the web address of the server. The message says that the links are
  removed. Map the printers again.
- You delete the server on this page.
- You delete the local printer. When you restore that printer from Recently
  Deleted, it comes back with no link. Map it again.

### When FOG refuses a source printer

- **The source printer changed.** Its name or its type is not the one that the
  list showed. Nothing is stored. Click **Refresh** and check the printer again.
- **The link changed.** Another administrator changed it. Click **Refresh**.
- **HTTP 401 from the source.** The token is revoked, expired or disabled, or
  its user is disabled. See
  [[#Replace a saved token]].
- **HTTP 403 from the source.** Check the scope of the token and the permissions
  of its user, as in [[#What you need for source printers]]. To use another
  token, see [[#Replace a saved token]].
- **The source is too old.** Update the source server to FOG 1.9 or later.

Each map and each unlink is in the audit log, with the source printer ID and the
local printer ID. The link rows hold no path. A printer that you create from the
list has its own row, with its paths, as on the printer page.

## Pull a host group

Available in FOG 1.7.2 and later.

**Pull group** copies the ticked host groups of the source, and the hosts in
them, to this server. It copies the records only. It copies no image files: pick the
images the hosts use as shown above.

The source token also needs `group.view` and `host.view`.

When the source uses sites, the token sees only the groups in the sites of its
user. Put the token's user in a site that holds the groups to pull. A user in no
site sees no groups, and **Show source groups** comes back empty with no error.
**Test** warns about this in releases after FOG 1.8.1.30.

1. On the server card, open the menu of **Show source images**, on the right,
   and click **Show source groups**.
2. Tick one or more groups and click **Pull group** below the table.
3. The dialog names the groups. If this server has sites, choose the site. The
   one choice applies to all the ticked groups.
4. Confirm in the dialog. It asks:
   `Pull each group below and its hosts? A group or host whose name exists here is skipped.`

FOG reads the source's group export and host export, narrowed to the group,
and runs this server's own import. The group is imported first, so each host
joins it.

- A group or a host whose name exists on this server is skipped. FOG never
  overwrites a local record.
- A host keeps an association, such as its image or a snapin, only when an
  item with the same name exists on this server. The import skips any other
  name, and the result message lists it.
- When this server has sites, the dialog has a list of sites. Choose a site to
  put each ticked group and every host in it. A user who is limited to sites
  sees only their own sites.
- Keep **The site of the same name as on the source** to use the source's site
  names. A host or a group goes
  to the site of the same name on this server. When this server has no site of
  that name, a user who is limited to sites gets their own site. A user with
  more than one site must choose a site in the list, or the pull is refused and
  imports nothing. This is the rule of the import, see
  [[csv_import_export|CSV Import / Export]].
- A pull is one-shot. A later change on the source does not reach this server.
  Pull the group again to add hosts that are new on the source.
- If the source cuts its host export short at the row cap, FOG imports nothing
  and shows a message.

The same narrowed export is on the API:
`GET /api/v1/host/export?group=<name>` and `GET /api/v1/group/export?group=<name>`.
An unknown group name answers 404.

## Export hosts and groups to another server

>[!info] Applies to FOG 1.9 and later

The API of a FOG server can list the hosts and groups that belong to it, for
another server to read. See
[[#Apply the hosts and groups of another server]] for the page that reads it.

The export only reads. It uses API version 2:

| Path | What it lists |
|---|---|
| `GET /fog/api/v2/remote-export/hosts` | ID and name of each host |
| `GET /fog/api/v2/remote-export/groups` | ID and name of each group |
| `GET /fog/api/v2/remote-export/group-memberships` | Which of those hosts is in which group |
| `GET /fog/api/v2/remote-export/mac-address-associations` | The MAC addresses of those hosts |
| `GET /fog/api/v2/remote-export/inventories` | The hardware inventory of those hosts |

- Send the API token of the source as a bearer token. The token gets nothing
  more than its user can read on the normal lists, site limits included.
- Each answer has `serverId`, a random ID of the source server. It names the
  server. It is not a password.
- Follow `links.next` until it is empty to read every page.
- `collectedAt` of an inventory is the time of the last hardware report. It is
  empty when FOG does not know it.
- Passwords, tokens and host settings are not in the export. Pending hosts are
  not in it.
- Hardware that this server collected for a host of another server can travel
  too. See [[#Hardware reports between servers|Hardware reports between servers]].

### Export origin

A server exports only its own records. Open a host or a group to see its
**Export origin**:

| Export origin | Exported | Meaning |
|---|---|---|
| **This server** | Yes | Made on this server, or confirmed by a user. |
| **Another server** | No | **Pull group** or **Apply source export** made it, or you [[#Bind an existing host\|bound it]]. [[#Release a host\|Release]] changes it for a host that Apply controls. |
| **Unknown** | No | A CSV or JSON import made it, or FOG cannot tell where it came from. |

After the update to this version, FOG reads the audit log to find what
**Pull group** made. If the audit log is not complete, the other hosts and groups
show **Unknown**.

To export the unknown records:

1. Open the **Hosts** or the **Groups** list.
2. Select the records that this server owns.
3. Click **These belong to this server**. On the **Hosts** list it is in the menu of
   **Edit**.

You need `host.edit` or `group.edit`, and the records must be in your sites. If
the selection has a record of another server, FOG refuses it and changes
nothing.

### Make a new server from a copy of the database

A copy of a FOG database has the server ID, the API tokens and the Remote FOG
pairings of the original. When the copy becomes a second, independent server,
give it its own ID first.

>[!warning] Do not run this on a restored server
>When you restore a backup of the same server, keep its ID. This command removes
>its API tokens and its pairings.

1. Keep the new server off the network. Stop its web server and its FOG
   services.
2. Back up the copied database.
3. Update the new server to the FOG version that you want to run, so that the
   database has the export tables. Stop the web server and the services again.
4. Read the server ID of the copy:

   ```sql
   SELECT peiServerID FROM peerExportIdentity WHERE peiSlot = 1;
   ```

5. From the FOG source folder, run the command as root. Use the socket and the
   database name of the new server, and the ID from step 4:

   ```bash
   php bin/fog-initialize-clone.php --offline --socket /run/mysqld/mysqld.sock \
     --database fog --expect-server-id 1234567890abcdef1234567890abcdef
   ```

| Option | Use |
|---|---|
| `--offline` | Required. You confirm that the web server and the FOG services are stopped. The command does not check it. |
| `--socket` | Required. The local socket of MariaDB or MySQL. |
| `--database` | Required. The name of the copied database. |
| `--expect-server-id` | Required. If the database has another ID, the command changes nothing. |
| `--user` | The database user. The default is `root`. |
| `--password-stdin` | Read the password of the database user from standard input. |

The command changes everything or nothing. It does this:

- It makes a new server ID.
- It sets the export origin of all hosts and groups to **Unknown**, also in
  Recently Deleted.
- It deletes all API tokens and OAuth clients, and the API token of each user.
- It replaces the server API token with one that nobody knows.
- It turns off each Remote FOG server and clears its pin and its token. It stops
  the automatic image pulls.

After the command:

- Make a new API token in **FOG Settings**, and new tokens for the users that
  need one.
- Confirm the pin and save a token for each Remote FOG server that you keep.
- Select the hosts and groups that the new server owns, and click
  **These belong to this server**.
- Turn off the webhooks and the agent enrollment tokens that the new server
  must not use. The command does not change them.
- Give the new server its own storage and its own DHCP and boot settings.

## Apply the hosts and groups of another server

>[!info] Applies to FOG 1.9 and later
>Both servers need FOG 1.9 or later.

**Apply source export** makes the hosts and groups of the source on this server,
and updates them each time you click it. **Pull group** copies the ticked groups once.
Apply knows which records it made, so it can update them later. It can also
update a host that you [[#Bind an existing host|bind]].

It applies the name, all MAC addresses, the hardware inventory and the group
members. It can also apply the image of a host, see
[[#Host image assignments]], and its boot and domain settings, see
[[#Host deployment settings]]. It does not copy image files, and it does not
apply Snapins or other settings.

The source token needs `host.view` and `group.view`. The source sends only the
records that belong to it, see [[#Export origin]].

1. Confirm the pin and save a token for the source.
2. If this server has sites, choose the **Destination site for new records**.
   With no choice, a user with one site gets that site. A user with more than one
   site must choose.
3. To also apply the images of the hosts, select **Apply host image
   assignments**. See [[#Host image assignments]].
4. To also apply the boot and domain settings of the hosts, select **Apply host
   deployment settings**. See [[#Host deployment settings]].
5. On the server card, click **Apply source export**.
6. Click **OK** to confirm.
7. Read the report below the button.

FOG applies nothing when you do not have the permission for one of the records.

| Line in the report | Meaning | What to do |
|---|---|---|
| **Created** and **Updated** | The number of new and changed records. | Nothing. |
| **Conflict** | FOG did not apply this value. The part in parentheses names the field. | See the next table. |
| **Pending membership** | The host or the group is not on this server yet, or one of them does not belong to the source. | Apply again after the missing record is here. A membership with a record of a third server stays pending. |
| **No longer in the export of this server** | The source deleted the record, or its token can no longer see it. FOG keeps your copy. | Delete it here if you do not need it. |

| Conflict | Cause |
|---|---|
| `name` | A local host or group has this name, or the name differs on the two servers. |
| `mac` | A local host has this MAC address, or `FOG_QUICKREG_PENDING_MAC_FILTER` of this server refuses it. |
| `primary` | The host does not have exactly one primary MAC address. |
| `binding` | The record here is one that Apply does not control, it is bound to another record of the source, or you deleted it. |
| Another field | The value changed on both servers, or this server cannot store it. |

FOG never overwrites a host or a group that you made on this server, unless you
bind the host. When a value changed on both servers, your value stays.

A conflict of a host can also name the local host that has a MAC address of the
source host:

`Conflict: host 3 existing (mac). Local host 11 existing has the same MAC address.`

This can happen for a `name`, `mac`, `primary` or `binding` conflict. FOG names
the local host only when you have `host.view` and the host is in your sites. If
not, or if FOG finds no such host, the line has no local host part.

### Host image assignments

>[!info] Applies to FOG 1.9 and later

**Apply host image assignments** sets which image each host uses, as on the
source. It is off by default. You select it for each manual Apply, and in each
schedule. It copies no image files.

#### What you need first

- Both servers run a FOG 1.9 version that has this option. If the source is too
  old, FOG changes no image. The manual report and the schedule card show
  `The source server does not support image assignments. Update it to use this option.`
  This does not set the schedule to review.
- You picked the image from this source and pulled it, see [[#Pull an image]].
- The linked image is **Up to date** with the source. The local image is enabled,
  and the master node of the storage group holds a verified copy.
- On the source, the image is enabled and has **Allow remote pull** ticked. FOG
  does not share the assignment of a WIM edition image.
- The source token has `host.view`, `group.view` and `imagetransfer.pull`. The
  token can see the host and the image.
- Your user has the permissions for Apply, and also `host.edit` and
  `image.view`. The host is in your sites, and you can see the local image. For
  a schedule, this is the **Run as** user.

#### When FOG keeps the current image

FOG sets an image only on a host that has no image, or that still has the image
that Apply set. In each case below, the host keeps what it has. The report line
is `Conflict: host <ID> <name> (<message>)`.

| Message in the report | Cause | What to do |
|---|---|---|
| `The host has a local image assignment. Review it before changing it.` | The host had an image before Apply, or someone changed it here. | Keep it. If Apply never set an image on this host, you can remove the image. The next Apply then sets the image of the source. |
| `The image was removed from this host on this server. Apply leaves it empty.` | Apply set an image, and then someone removed it from the host here. | Set an image on the host by hand, if it needs one. |
| `The source cleared its image assignment. Review the local image.` | The host has no image on the source, and still has the image that Apply set here. A host with a locally chosen image, or with no image, is not reported. | Keep the local image, or remove it. |
| `No available mapped image. Review this assignment.` | The image is not picked from this source, or the user cannot see the local image. | Pick and pull the image, or give the user access to it. |
| `The mapped image is waiting for a verified current copy.` | The pull is not finished, or the local image is old, disabled or not verified. | Check [[#The state of a linked image\|the state of the linked image]]. Then apply again. |
| `The source image link changed. Review this assignment.` | Apply set the image, and then someone unlinked the image and picked it again. | Set the correct image on the host by hand. |
| `The host has an active task. Review the image assignment after it finishes.` | The host has a queued or running task. | Apply again after the task ends. |

When the source does not share the image of a host, FOG changes nothing for that
host. The report gives only the number of these hosts, for example:

`The source did not share the image assignment of 2 hosts. Check there that the image is enabled, allows remote pull, and is not a WIM edition image, and check the token permissions.`

A scheduled Apply shows this number after **Image assignments not shared**. The
number does not count as an item to review. A scheduled Apply counts the cases
in the table under **Conflicts**, without the messages. To read the messages,
run **Apply source export** with **Apply host image assignments** selected.

Each image that FOG sets adds one to **Updated**. A pending host gets no image,
and the report does not say so.

### Host deployment settings

>[!info] Applies to FOG 1.9 and later

**Apply host deployment settings** gives a host here the same boot and domain
settings as on the source. It is off by default. You select it for each manual
Apply, and in each schedule.

>[!warning] The source can change what these computers boot
>Select this option only for a server whose administrators you trust with your
>computers.

These are the settings:

- **Host Kernel**, **Host Kernel Arguments** and **Host Init**
- **Host Primary Disk**
- **Host BIOS Exit Type** and **Host EFI Exit Type**
- The Active Directory domain name and organizational unit (OU)

FOG never sends or applies these:

- The switch that joins a computer to the domain
- The Active Directory user name and password
- The Windows product key

Set them on each server by hand.

#### What you need for the settings

- Both servers run a FOG 1.9 version that has this option. If the source is too
  old, FOG changes no setting. The manual report and the schedule card show
  `The source server does not support host deployment settings. Update it to use this option.`
- The host belongs to the source, and Apply made it here or you
  [[#Bind an existing host|bound]] it.
- Your user has `host.edit`, and the host is in your sites. For a schedule, this
  is the **Run as** user.
- A kernel or init file that the source names is also on this server. FOG copies
  no kernel files.

#### When FOG keeps your setting

FOG compares each setting on its own. A conflict in one setting does not stop
the others.

| Case | What FOG does |
|---|---|
| The setting is empty here, and Apply never set it | It applies the value of the source. |
| The setting still has the value that Apply set | It applies the new value of the source, also an empty one. |
| The setting here is the same as on the source | Nothing changes now. A later change on the source applies here. |
| Somebody set or changed the setting here | It keeps your value and reports `This server has another value for:` with the name of the setting. |
| The host joins the domain here, and the source has another domain | It keeps your domain and reports a conflict, because the join uses an account of this server. Change the domain by hand. With the join off here, the domain applies, so check it before you turn the join on. |
| This server does not have the kernel or init file | It keeps your value and reports `Host Kernel: this server has no boot file "<name>". The local value stays.` |
| This server cannot store the value, or does not know the exit type | It keeps your value and reports `The source sent no value that this server can use for:` with the name of the setting. |
| The kernel arguments or the primary disk contain `&&`, `\|\|` or `;` as a separate word, or a word that starts with `#` or ends in `\` | It keeps your value and reports a conflict. The boot menu would read the text as another command. |
| The host has a queued or running task | It keeps your values until the task ends. Then apply again. |

A pending host gets no settings, and the report does not say so.

### Host Snapin assignments

**Apply host Snapin assignments** gives a host here the same Snapins as on the
source. It assigns Snapins only. It never creates a task, so nothing runs until
the next deployment or Snapin task of the host.

#### What you need for Snapin assignments

- One successful **Apply source export** from this source.
- The host is bound to a host of the source. See [[#Bind an existing host]].
- Each Snapin is [[#Pick a Snapin from a Remote FOG server|picked]] from this
  source and is complete. FOG never matches a Snapin by its name.
- On the source, the Snapin has **Allow remote pull** ticked.

#### Apply the Snapins of one host

1. On the server card of the source, open the menu of **Pull firmware cache**
   and click **Apply host Snapin assignments**. When the card has no
   **Pull firmware cache** button, **Apply host Snapin assignments** is a plain
   button.
2. Choose the host under **Choose a bound host**.
3. Click **Preview assignments**. The list shows each **Add** and **Remove**.
4. Select each line that has a box. FOG asks for a confirmation in two cases:
   - The Snapin is enabled here, so it can run with the next deployment.
   - The source removed an assignment that Apply made here.
5. Click **Apply host Snapin assignments**.

If something changed after the preview, FOG writes nothing and asks for a new
preview.

| Rule | What it means |
|---|---|
| Your assignments stay | FOG never moves or removes an assignment that somebody made here. |
| Order | Your assignments run first. The ones from the source follow, in the order of the source. |
| Not ready | A Snapin that is not picked, or whose file changed on the source, is not assigned. The preview says that some Snapins need a confirmed, unchanged local Pick. |
| Limit | FOG refuses more Snapins than `FOG_SNAPIN_LIMIT` allows. |

#### Snapin assignments on a schedule

**Scheduled Apply** can do this too. It is off until you select **Host Snapin
assignments**, and it needs **Hosts, MAC addresses, and inventory**. The schedule
adds a Snapin only when it is disabled here. These cases wait for a person, and
the card counts them under **Snapin assignments to review**:

- The Snapin is enabled here.
- The source removed an assignment.
- Somebody removed the Snapin from the host here after Apply assigned it.
- The Snapin is not picked, or its file changed on the source.

To handle them, click **Apply host Snapin assignments** on the server card, as
in [[#Apply the Snapins of one host]], and use the preview.

### Host printer assignments

**Apply host printer assignments** gives a host here the printers that the host
has on the source. It adds printers only. It never removes one.

#### What you need for printer assignments

- One successful **Apply source export** from this source.
- The host is bound to a host of the source. See [[#Bind an existing host]].
- Each printer is linked to a local printer. See
  [[#Map a printer of a Remote FOG server]]. FOG never matches a printer by its
  name.
- The source also runs FOG 1.9 with this feature.

#### Apply the printers of one host

1. On the server card of the source, open the menu of **Pull firmware cache**
   and click **Apply host printer assignments**. When the card has no
   **Pull firmware cache** button, this action is in another place: as a plain
   button, or in the menu of **Apply host Snapin assignments**.
2. Choose the host under **Choose a bound host**.
3. Click **Preview assignments**. The list shows each printer that FOG would add.
4. Click **Apply host printer assignments**.

If something changed after the preview, FOG writes nothing and asks for a new
preview.

| Rule | What it means |
|---|---|
| Your assignments stay | FOG changes no printer that the host already has. |
| Default printer | An added printer is never the default. The default printer of the host stays. |
| Printer management level | It stays as it is on the host. With **No Printer Management**, the FOG Client does nothing with the added printers. |
| Not linked | The preview lists each source printer that has no local printer, or that the source no longer shows. FOG adds nothing for it. |
| Removed on the source | The printer stays on the host here. Remove it on the **Printers** tab of the host. |
| Printers of a group | FOG applies only the printers that are assigned to the host itself, not the ones of a group on the source. |
| A third server | A printer that came from a source is not sent on to another FOG server. |

Each Apply that adds a printer writes one entry to the audit log.

`The source shared no printer list for a bound host. Check the source token and
printer catalog permissions.` means that no host is bound yet, or that the token
does not have the permissions in [[#Permissions on the source token]].

#### Printer assignments on a schedule

**Scheduled Apply** can do this too. It is off until you select **Host printer
assignments**, and it needs **Hosts, MAC addresses, and inventory**. The rules of
the table above apply. The card counts the result:

| Count | What it means | What to do |
|---|---|---|
| **Printer assignments added** | FOG added them in the last run. | Nothing. |
| **Printer assignments to review** | FOG waits for a person. See the list below. | Click **Apply host printer assignments** on the server card, as in [[#Apply the printers of one host]]. |
| **Hosts with printer assignments not shared** | The source did not share the printer list of these hosts. | Give the token the permissions in [[#Permissions on the source token]]. |

These cases wait for a person:

- The printer is not linked to a local printer, or the source no longer shows it.
- The **Run as** user may not see the local printer.
- Somebody removed the printer from the host here. FOG does not add it again by
  itself, also when a person had assigned it.

FOG knows a removed printer only when an earlier Apply of printers saw it on the
host. If you removed a printer before you selected this option, the first run can
add it again. Remove it once more, and it stays away.

A count for review stays while the source still assigns a printer that you
removed. To clear it, apply the printer, or remove it from the host on the source.

`The source does not offer host printer assignments.` on the card means that the
source must update to FOG 1.9 with this feature.

### Hardware reports between servers

A host can belong to one server and report its hardware to another server. For
example, server A owns a host, and the host reports its hardware on server B.

- A applies from B and gets the report.
- C applies from B and gets the report too.
- A stays the owner of the host.

A server sends only the hardware that it collected itself for such a report. A
FOG Agent report and a FOS inventory both count.

For B to send the report, all these must be true:

- B has the host of A, because B applied it from A or
  [[#Bind an existing host|bound it]]. **Pull group** alone is not enough.
- The host is not pending on B.
- The token user on B has `host.view`, and the host is in their sites.

The server that applies must pair with B. That **Apply** also applies the hosts
and groups that B owns.

The server that applies writes the report only when all these are true:

- On A, the host is A's own host and is not pending.
- On C, the host is bound to the same host of A, and is not pending. C gets
  this binding when it applies from A.
- The user of the Apply has `host.edit`, and the host is in their sites. For
  **Scheduled Apply**, this is the **Run as** user.

FOG never creates a host from a hardware report. It skips a report that fails
these checks. The report on the page does not name it.

| Rule | What it means |
|---|---|
| Newer wins | FOG writes a report only when it is strictly newer than the inventory here. |
| Clock ahead | FOG refuses a report that is more than five minutes ahead of this server. Keep NTP correct on all servers. |
| Hand edits | A hardware value that a person changed here stays, when FOG knows the last reported value. |
| Conflict | One conflicting field leaves the whole inventory of that host as it is. |
| Tags | The inventory tags of this server stay as they are. |

With an older FOG 1.9 Beta build on one side, hardware that a third server
collected does not travel, so update all paired servers to the same build.

If a host shows old hardware, see
[[remote-hardware-old-on-one-server|Hardware of a Host Is Old on One Server]].

### Apply on a schedule

**Scheduled Apply** repeats the Apply of one source by itself. Each source has
its own schedule, and it is off until you turn it on. The schedule decides
nothing for you: a conflict, a host to bind, and a record that is no longer in
the export still wait for a person.

You need one successful **Apply source export** from the source first, so that
a person has seen the first result. The service `FOGSyncReplicator` runs the
schedules on the main server.

1. On the server card of the source, open **Scheduled Apply**.
2. Select **Enable scheduled Apply**.
3. Type the **Interval in minutes**, from 5 to 1440. The default is 15.
4. Select what to apply: **Hosts, MAC addresses, and inventory**, **Groups**, or
   both. FOG applies group members only when you select both. To also apply the
   images of the hosts, select the hosts and **Apply host image assignments**.
   See [[#Host image assignments]]. To also apply their boot and domain settings,
   select **Apply host deployment settings**. See [[#Host deployment settings]].
   To also add Snapins, select **Host Snapin
   assignments**. See [[#Snapin assignments on a schedule]]. To also add
   printers, select **Host printer assignments**. See
   [[#Printer assignments on a schedule]].
5. To limit the schedule to some groups, type their IDs on the source in
   **Source group IDs**, with commas between them. The ID is the number after
   `id=` in the address of the group's page on the source. With hosts selected,
   the hosts of these groups come too. Leave the field empty for all records
   that the token can see.
6. Choose the **Destination site for new records** if this server has sites.
7. Click **Save schedule**.

A run uses the permissions and sites of the user who saved the schedule last,
as they are at that time. The card shows this user after **Run as**. When you
save the schedule of a different user, it runs as you from then on. For a
directory user, FOG uses the roles from the last sign-in.

The card also shows the state, **Last attempt**, **Last success**, **Next due**
and the result counts. A run waits while the service does other work, such as an
image pull, so it can start later than **Next due**. A scheduled Apply and a
click on **Apply source export** never run at the same time for one source.

| What happened | What FOG does | What to do |
|---|---|---|
| The user was disabled or deleted, or lost a permission or the site. With **Apply host image assignments**, this includes `host.edit` and `image.view`. With **Apply host deployment settings**, it includes `host.edit`. With **Host Snapin assignments**, it includes `host.edit` and `snapin.view`. With **Host printer assignments**, it includes `host.edit` and `printer.view`. | It pauses the schedule. | A user with the permissions saves the schedule again. |
| The pin or the server ID of the source changed, or the source refused the token | It pauses the schedule. | Correct the cause. Run **Apply source export** once, then save the schedule again. |
| A selected group is no longer in the export of the source | It pauses the schedule. | Remove the group ID, or give the token access to the group. Then save the schedule. |
| The source or the database did not answer | It tries again, with at most one hour between two tries. | Nothing. |
| Another error | It tries again, and pauses after 7 failures in a row. | Read `fogsyncreplicator.log` in **FOG Configuration** → **Log Viewer**. |

The audit log has an entry for each run that changed something, with the user it
ran as and the source. A run that changes nothing writes no entry. A pause
writes one entry with the reason.

### Bind an existing host

Use this when **Apply source export** reports a conflict because the host is on
both servers. For example, you made the host here by hand, or **Pull group**
copied it. Apply does not control such a host. When you bind it, you tell FOG
that the two records are the same computer.

You need `remoteserver.edit` and `host.edit`, and the local host must be in your
sites. Apply must have run for this source, and the source must be on. A pending
host must be approved first. **Source host ID** and **Compare hosts** show only
when the server has a confirmed pin and a saved token. At least one MAC address must be on both hosts and
be approved on both.

1. On the report of **Apply source export**, click
   **Compare hosts · Source host ID** for the host. FOG opens
   **Existing host binding** on the server card and fills **Source host ID**.
   When the conflict line names a local host, the button also shows
   **Local host ID**, and FOG fills that field too. You can also open the section
   and type the ID of the host on the source.
2. Check the **Local host ID**. When the field is empty, type the ID. It is the
   number after `id=` in the address of the host's page on this server.
3. Click **Compare hosts**. FOG reads the export of the source again, so this can
   take a while.
4. Check the **Source host** and the **Local host** side by side: **Name**,
   **MAC addresses**, **System UUID** and **System serial number**.
5. If the UUID or the serial number differs, FOG shows a warning. A value that is
   empty on one side also differs. Select
   **The system UUID or serial number differs. I confirm these records are for the same host.**
   only when the two records are the same computer.
6. Click **Bind existing host**. FOG shows **Host bound.**

When the two hosts are bound to each other already, FOG shows no
**Bind existing host** button. Below the comparison, FOG shows
**These hosts are bound to each other already. To undo it, click Release host binding.**

Bind one host at a time. The comparison is valid for 10 minutes. If you change
an ID or a host changes, compare again.

Binding changes nothing on the host at once. It keeps its ID, history, tasks,
agent enrollments, site and group memberships. These things change:

- The **Export origin** of the host is now **Another server**. This server no
  longer exports the host, its MAC addresses or its inventory as its own.
- The next Apply from this source can change the host. It adds the MAC addresses
  and group memberships that only the source has. MAC addresses that only this
  server has stay.
- The hardware inventory of the source can replace the local one.
- Different names stay different, and Apply reports a `name` conflict. Give both
  hosts the same name to stop it.
- If the host would get two primary MAC addresses, Apply reports a `primary`
  conflict and changes none of its MAC addresses.

### Release a host

**Release host binding** gives a host back to this server. It works on each host
that Apply controls, also one that Apply made. You need the same permissions as
for binding. FOG does not contact the source, so you can also release a host
after a certificate change or without a saved token.

1. Open **Existing host binding** on the server card of the source.
2. Type the **Local host ID**.
3. Click **Release host binding**.
4. Click **OK** to confirm. FOG shows **Host released.**

If you deleted the server from the page, use
**Release a host whose pairing was deleted** at the bottom of the page. Type the
**Local host ID** and click **Release host binding**.

The host and its relationships stay. Its **Export origin** is **This server**
again. The source cannot change it until you bind it again.

### The bound state on the host

The **General** tab of a bound host has the read-only line
**Bound to Remote FOG host**. This also applies to a host that Apply made. The
line shows the ID of the host on the source and the name of the server:
**Source host ID 3 on Main server**. If you deleted the server from the page, it
shows **Source host ID 3 on a server whose pairing was deleted**.

You need `remoteserver.view` to see the line. You cannot change the line. Release
the host on the **Remote FOG Servers** page.

### Audit of bind and release

A bind writes the audit type `remote.host.bind`. A release writes
`remote.host.release`. The subject of each entry is the local host. The entry
also records the source server and the source host.

### A bound host was deleted and registered again

1. Approve the new host if it is pending.
2. Bind the new host. Use the same **Source host ID** and the ID of the new host.
3. Click **Apply source export**. It adds the other MAC addresses and group
   memberships to the new host.

### When FOG refuses to bind or release

| Message | What to do |
|---|---|
| **Choose a source host.** | Type the **Source host ID**. |
| **Apply a verified export from this pairing before binding a host.** | Turn the server on, confirm its pin and save its token. Then run **Apply source export**. |
| **The selected host is outside the visible export or destination scope.** | Check both IDs. The source must own the host, the source token must see it, and it must not be pending there. The local host must exist. |
| **Choose a local host.** | Type the **Local host ID**. |
| **You do not have permission to change this host binding.** | Ask for `remoteserver.edit` and `host.edit`, and for access to the site of the host. |
| **Approve the pending host before you bind it.** | Approve the local host. |
| **The two hosts must share at least one approved MAC address.** | Check that you chose the correct two hosts. Approve the shared MAC address on both servers. |
| **A source MAC address belongs to another host.** | A different local host has a MAC address of the source host. Find it and correct the MAC addresses. The message names the host when you can see it. |
| **A MAC address appears more than once for the selected host.** | Remove the duplicate on the source or on this server. |
| **The selected source host has an invalid MAC record.** | Correct the MAC addresses of the host on the source. |
| **These hosts are bound to each other already.** with a second message after it | The two hosts are bound, but **Compare hosts** now refuses the two records, for example because their MAC addresses changed. Find the second message in this table. To undo the binding, [[#Release a host\|release the host]]. |
| **One of the selected hosts already has another binding.** | Release the local host first, or choose the correct source host ID. |
| **A matching MAC address already has another binding.** | Release the host that has that binding. |
| **Compare the hosts again before binding.** | Click **Compare hosts** again. |
| **Review the two hosts again and acknowledge any identity warning.** | A record changed, or the warning is not selected. Compare again. |
| **The remote pairing changed during the pull.** | Someone edited the server while FOG worked. Try again. |
| **This host has no binding to the selected source.** | The host is not bound to this source. Check the ID and the server card. |
| **This host has no binding without a pairing.** | The host is not bound, or its source is still on the page. Release it on that server card. |
| **The host binding is unavailable.** | Bind and release on the main FOG server, not on a storage node. |

### The certificate of the source changed

FOG keeps the server ID of the source together with its certificate pin, also
after you delete the server from the page. When a server has a known ID and
another certificate, FOG applies nothing and asks you to confirm.

Click **OK** only when it is the same server with a new certificate. It then
controls the records that it applied here before. If you are not sure, click
**Cancel** and ask the administrator of the source. The confirmation is in the
audit log.

## Pull the firmware cache

>[!info] Applies to FOG 1.9 and later
>Both servers need FOG 1.9 or later.

**Pull firmware cache** copies the firmware files of the other server to this
one: the LVFS metadata, its signature, and every CAB file in its cache. Use it
to prepare a server that has no internet access. See
[[management/web/tasks#Firmware on a server with no internet|Firmware on a server with no internet]]
for all the steps.

The button is on the card of each server that is on, has a confirmed pin and
has a saved token. You need the `remoteserver.edit` permission. The token needs
`imagetransfer.pull`, so the token that pulls images also works here.

The pull runs while you wait. When it ends, FOG shows
**Firmware cache pulled (12 CAB files from the source).**

- FOG checks the size and the SHA-256 of each file before it uses any of them.
  If one file fails, the cache of this server does not change.
- CAB files that only this server has stay in its cache.
- If this server has newer metadata than the source, it keeps its own.
- FOG leaves out a local CAB file that the web server cannot read, and writes a
  line to its log.
- Approvals and hardware model policies are not copied. Each server decides
  what its hosts can install.
- Each pull downloads every file again, and the previous copy stays for a
  while. Keep about twice the size of the cache free on the disk.

| Message | What to do |
|---|---|
| **The source has no exportable firmware cache.** | The source has no LVFS metadata yet, or it is older than FOG 1.9. Run a Firmware Update task on the source. |
| **The remote firmware source changed its TLS key.** | Confirm the pin again. See [[management/web/remote-fog-servers#Confirm the pin\|Confirm the pin]]. |
| **There is not enough space to stage the firmware cache.** | Free some disk space on this server. |
| **The firmware cache is busy or unavailable.** | Another pull is running. Wait for it to end, then try again. |

## Approve FOG Agent enrollment from another server

>[!info] Applies to FOG 1.9 and later
>Both servers need FOG 1.9 or later. The setting is off by default.

This setting lets an independent server accept an approval that another
server already gave. The two servers keep their own databases, certificate
authorities and seats. They never exchange certificates, private keys or
seats.

When a device asks to enroll its FOG Agent, this server can ask the source
if the source already approved the same device key. If the source approved
it, this server enrolls the device. This server signs its own certificate and
creates its own seat. The device still needs a registered host on this server.

### Set it up

Only a user with `*` sees these fields and can save them. They are on the
**Edit** form of the server card.

On the source:

1. Create an API token that holds the `agentpeer.read` permission. Limit its
   user to the hosts that the other server may enroll. A token with no limit
   does not grant this permission.
2. Click **Edit** on the card of the other server.
3. Enter the ID of the token in **Local API token ID issued to this server
   for agent approval checks**.
4. Click **Save**.

On the server that receives the approval:

1. Confirm the pin of the source. See [[#Confirm the pin|Confirm the pin]].
2. Save the token from the source. See [[#Save a token|Save a token]]. Use
   the token with `agentpeer.read`.
3. Click **Edit** on the server card.
4. Tick **Use this server for agent enrollment approval**.
5. Click **Save**.

FOG refuses the save when the pin is not confirmed, when no token is saved,
or when the token ID has no `agentpeer.read` permission.

The setting works in one direction. Set it on the server that receives the
approval. The source does not need the setting.

### What counts as an approval on the source

The source answers yes only when the exact device key has an active seat
there. The seat must come from an enrollment that the source issued itself.
An approval counts when it came from:

- an administrator;
- an enrollment token;
- a deploy.

An approval that came from another server never counts. Approvals do not
pass from server to server.

### Local rules win

A local deny or a local seat removal always wins. A device that this server
denied stays denied. A device with no usable approval stays **Pending**. If
you remove a seat here, the device must enroll again. To withdraw a
certificate at once, remove its seat on the server that issued it.

If you set up more than one source, this server asks them in pairing order.
It stops at the first source that approves. An unreachable source does not
block the next one.

### Turn it off

FOG turns the setting off and clears the token ID when you change the
**Web address**. It does the same when you confirm a different pin. Set it up
again after you confirm the new pin. Deleting the token also clears the token
ID. The server entry stays.

### Audit

Both servers write audit rows.

- The source writes one row for each approval it gives. The row names the
  pairing, the user of the token, the enrollment and the host.
- This server writes the enrollment audit row. It names the source and the
  pairing that it used.

## Settings comparison and apply

>[!info] Applies to FOG 1.9 and later
>Both servers need FOG 1.9 or later. The source needs the settings route.
>An older source leaves this server unchanged.

The **Settings** tab on a server card compares eight display settings of this
server with the same settings on the source. You choose which values to copy.
FOG copies only the rows that you select. The source never pushes a value. This
server always starts the pull.

The pull uses the same pairing as an image pull: the confirmed TLS pin and the
saved API token. The token needs `imagetransfer.pull` on the source. The
replication token from the source card has it. Settings travel over HTTPS only.

### What FOG compares

FOG compares only these settings. A new setting stays local until FOG adds it
to this list.

| Setting | Type |
|---|---|
| `FOG_OTHER_TAG_1_LABEL` | Text |
| `FOG_OTHER_TAG_2_LABEL` | Text |
| `FOG_WEB_BRAND_TEXT` | Text |
| `FOG_TIME_FORMAT` | List of formats |
| `FOG_TABLE_SCROLL_MODE` | `infinite` or `paged` |
| `FOG_VIEW_DEFAULT_SCREEN` | `-1`, `10`, `25`, `50`, `100`, `250` or `500` |
| `FOG_DATA_RETURNED` | Whole number |
| `FOG_USE_ANIMATION_EFFECTS` | `0` or `1` |

### What FOG never copies

FOG never copies a network setting, a storage setting, a credential, a token, a
key or the identity of the server. FOG never copies a setting that is not in the
table above. The source does not send those values, even to a token that holds
`imagetransfer.pull`.

### Permissions

| Action | Permission |
|---|---|
| See the **Settings** tab and click **Compare with this server** | `remoteserver.view` and `settings.view` |
| Click **Apply selected** | `remoteserver.view` and `settings.edit` |

A user with `settings.view` but without `settings.edit` sees the comparison
with no check boxes and no **Apply selected** button. A user without
`settings.view` does not see the tab.

### Compare, choose and apply

1. Open **Remote FOG Servers**.
2. On the server card, click **Settings**. The default tab is **Overview**.
3. Click **Compare with this server**.
4. Read the table. The columns are **Setting**, **Local value**,
   **Source value** and **Status**. An empty value shows as **Empty**.
5. Tick **Select** on each row to copy. Only a row with the status **Differs**
   has a check box.
6. Click **Apply selected**.

The message shows **Applied N of M settings.** Each selected row shows its own
result in the **Status** column. FOG writes an audit entry for the pull and an
entry for each setting that it changes. The entries name the source.

The comparison holds for a short time and only for you. When it expires, or when
you open the page again, click **Compare with this server** again.

### Status of a row

| Status | Meaning |
|---|---|
| **Same** | The values match. The row has no check box. |
| **Differs** | The values differ. You can select the row. |
| **Not on source** | The source sent no value for this setting. This server keeps its value. |
| **Unsupported: this setting is not installed here.** | This server has no row for the setting. |
| **Unsupported: setting type differs.** | The source and this server use different types for the setting. |
| **Unsupported: source value is invalid here.** | The source value fails the rule of this server for the setting. |
| **Unsupported: this setting is not shareable here.** | The source sent a setting that is not in the table above. FOG ignores it. |

A row with an **Unsupported** status has no check box.

### A missing value and an empty value

FOG treats these two cases as different.

- A setting that the source does not send is missing. The row shows **Not on
  source**. FOG never clears the local value for a missing setting.
- A setting that the source stores as an empty string is a value. The row shows
  **Empty** in **Source value**. If the local value differs, you can select the
  row. Apply then sets the local value to empty.

### Refusals

FOG refuses the whole comparison, or the whole apply, in these cases. No local
value changes.

| Message | Cause and what to do |
|---|---|
| **The source sent duplicate settings keys.** | The source listed one setting key two times. FOG cannot tell which value is right. Fix the source. Compare again. |
| **Enable the source, confirm its pin, and save a token first.** | The pairing is not ready. See [[#Confirm the pin\|Confirm the pin]] and [[#Save a token\|Save a token]]. |
| **This server does not offer settings sync. Update it to use this.** | The source is older than FOG 1.9. Update the source. |
| **Server rejected the pairing token or its permission.** | The token lacks `imagetransfer.pull`, or the source rejected it. See [[#Replace a saved token\|Replace a saved token]]. |
| **Server key does not match the confirmed pin.** | The source presents another TLS key. Confirm the new pin. |
| **Compare settings again before applying.** | The comparison expired, or it belongs to another server, user or pairing. Click **Compare with this server**. |
| **The pairing changed. Compare settings again.** | Someone edited the server card during the apply. Compare again. |

FOG also refuses the apply when a selected value changed after the comparison.
FOG checks the source again when you click **Apply selected**. If one selected
row changed, FOG applies none of the selected rows. The rows that were still
current show **Skipped: compare settings again before applying.** The rows that
changed show one of these results:

- **Local value changed since comparison.** Someone changed the value on this
  server.
- **Source value changed since comparison.** The source value is not the one that
  you saw.
- **Setting disappeared from the source since comparison.** The source no longer
  sends the setting.
- **Skipped: source value is incompatible.** The source value is no longer valid
  here.

Click **Compare with this server**, check the new values, and select again.

If the source is off, FOG shows **Server unreachable.** or **Server request
timed out.** FOG changes no local value.

## Edit or delete a server

Click **Edit** on the server card to change the name, the address, the storage
group, **Enabled**, or **Receive Bandwidth (Kbps)**.

**Receive Bandwidth (Kbps)** limits image downloads from this peer on the
receiving server. It uses the same unit as **Replication Bandwidth** on a
storage node. The limit covers whole files, chunk ranges, and the chunk index
data they use. Images pulled from the same peer share its limit. Leave the field
empty or enter **0** for unlimited transfers. Saved changes take effect on the
next pull pass for that peer. Existing pairs are unlimited after an upgrade.
FOG pulls one image at a time. While a large file arrives at a low limit, the
other image pulls on this server wait.

- FOG refuses a change of address or storage group while images are linked to
  the server. Unlink the images first, with **Unlink selected**.
- A new address drops the confirmed pin and the saved token. Confirm the new pin
  and save the token again.
- A new address also removes the links of the source printers (FOG 1.9 and
  later). The local printers stay. Map them again after you save the new token.

**Delete server** removes the server and its links. The images stay on this
server as local images.

## When the source does not answer

- A DNS error, no route or a time-out shows **Unreachable since** and the last
  error. FOG changes no image. It tries again at the next pass.
- A changed pin, a 401 or a 403 shows on the server card and on each linked
  image. These need an action from you.
- A 401 means that the source does not accept the token. A 403 means that the
  source refuses its user. The user lacks a permission, or a role of the user has
  **Allowed Networks** and the address of this server is not on the list. Check
  the list when this server gets a new address. See
  [[roles#Limiting where a role can sign in from|Allowed Networks]].
- After you fix the cause, click **Test**, in the menu of **Edit**, to clear the
  old error on the card. If you do not, the next pass of FOGSyncReplicator that
  succeeds clears it. The time between passes is `SYNCREPSLEEPTIME`, 600 seconds
  by default. In FOG 1.8.1.30 and earlier, only the pass clears the error.

## An image that is pulled

The edit page of a pulled image shows **Pulled from** and the server and image
name. The page refuses to enable the image while its files move, or before its
first pull finishes. A pulled image shows the state **Pulling** on its
**Integrity** tab during a move. The API reports that state as **Not Verified**.

A stolen portable server holds the token and the key that protects it. Revoke the
token on the source if you lose a puller.

## See also

- [[image-transfer-between-fog-servers|Image transfer between FOG servers]]
- [[remote-hardware-old-on-one-server|Hardware of a Host Is Old on One Server]]
- [[images|Image Management]]
- [[storage-node|Storage Node Management]]
- [[certificates|The Certificates Page]]
- [[roles|Roles & Permissions]]
- [[server-identity|Server Identity]]
