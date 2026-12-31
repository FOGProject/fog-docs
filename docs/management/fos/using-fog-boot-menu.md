---
title: Using the FOG Boot Menu
aliases:
    - Client Side Tasks
    - Using the FOG Boot Menu
    - 1.6/management/fos/using-fog-boot-menu
    - using-fog-boot-menu-versions
description: Client Side Tasks triggered from the fog pxe boot menu usage, was called Client Side Tasks before
context_id: using-fog-boot-menu
tags:
    - 1_7-changes
    - 1_9-changes
    - in-progress
    - convert-Wiki2MD
    - management
    - fos
    - fos-management
    - boot-menu
    - ipxe
---


# Using the FOG Boot Menu

See [[ipxe|Customizing FOG iPXE Settings]] for adding your own custom boot
entries and background on top of the built-in commands below.

## Overview

-   FOG attempts to keep management centralized, but in an attempt to
    make deploying machines as easy as possible FOG has added a few
    basic client side tasks.

-   These tasks can be run from the client computer during the PXE boot
    process.

-   When the client boots and the FOG banner is displayed the pxe client
    will display a prompt like **boot:** or something similar.

-   At this point you have 3 seconds to start typing one of the
    following commands.

    > | Memtest86+
    > | Quick Registration and Inventory
    > | Perform Full Registration and Inventory

### Menu layout

>[!info] Applies to FOG 1.8.1.30 and later.
>Before that release, every entry below shows on the top menu.

The stock menu groups related entries into submenus. This is the layout:

- **Boot from hard disk**
- **Registration**
    - **Full Registration**
    - **Quick Registration**
    - A **Quick Registration** entry for each custom quick registration profile
    - **Replace Existing Host** (FOG 1.9 and later)
- **Imaging**
    - **Deploy Image**
    - **Deploy Image by PIN**
    - **Join Multicast Session**
    - **Join Multicast Session by PIN**
    - **Deploy by Hardware Model** (FOG 1.9)
- **Secure Boot Enrollment**
    - **Enroll Secure Boot Key (MOK attended setup)**
    - **Enroll Secure Boot Key (Unattended)**
- **Tools**
    - **Client System Information (Compatibility)**
    - **Memory Test**
    - **Debug**
    - **Firmware Inventory**
    - **Firmware Update**
    - **Update Product Key**
- **Advanced Menu**

**Update Product Key** is in **Tools** in releases after FOG 1.8.1.30
(FOGProject/fogproject#3095). In FOG 1.8.1.30 it shows on the top menu.
It shows only on a registered host, as before. The update does not move it
when you gave **Tools** a menu password or a network limit, because the entry
would then take that password or limit.

These rules apply:

- A grouped action takes one more keypress. Choose the submenu, then the entry.
- A submenu with no entry that the booting host can see does not show. For
  example, **Registration** does not show on a registered host. **Secure Boot
  Enrollment** does not show on a client that booted in BIOS mode.
- An update moves only a stock entry that you have not changed. A changed
  entry stays where it is. An entry with a hotkey stays where it is. An entry
  that you added stays where it is. A WinPE entry stays where it is.
- You can move any entry back. See
  [[kb/customization/ipxe#Submenus|Submenus]].

### Memtest86

> -   This command will run the memtest86+ on the client computer.
> -   fog.memtest is the command used to reference this action in pxe
>     menu settings.

### Quick Registration and Inventory

> -   This command will run the basic host registration and inventory
>     process without any user input.
>
> -   It will register any new/unregistered hosts with the FOG server
>     and pull a basic hardware inventory from them.
>
> -   
>
>     The hostname of the computer will be the same as the MAC address without the `:`
>
>     :   -   You can also customize this auto-naming in the fog
>             configuration
>
> -   If a host is already registered, then only an inventory will be
>     performed.
>
> -   fog.reg is the command used to reference this action in pxe menu
>     settings
>
> -   To register with a named set of settings, add `regprofile=<slug>`
>     to the menu parameters next to `mode=autoreg`. See
>     [[management/web/registration-profiles|Quick Registration Profiles]].

### Perform Full Registration and Inventory

> -   This command will run the full host registration process with user
>     input, inventory and give the option to push down an image, all at
>     the same time. During this process the user registering the host
>     will be prompted for the computer host name, ip address, operating
>     system ID, image ID, Primary User of the computer, asset tag 1,
>     and asset tag 2.
> -   If a valid hostname, os id, and image id are given and the option
>     is selected to image the workstation after registration, the
>     imaging send begins.
>
>     :   -   **FOG 1.6.1 and later:** the deploy starts in the same FOS
>             boot, with no reboot. This needs the 1.6.1 FOS release. It
>             applies when the host and the image use the running
>             kernel, init, and kernel arguments, and FOS wrote no Secure
>             Boot key. In any other case, the host reboots and then
>             starts the deploy.
>         -   Earlier versions always reboot first.
> -   If a host is already registered, then only an inventory will be
>     performed, this prevents end-users from re-registering a machine
>     with a different hostname, etc.
> -   This tasks was designed for institutions that may get shipments of
>     hundreds of computers that need to be deployed very quickly. They
>     can be unboxed, inventoried, imported into FOG and imaged very
>     quickly.
> -   fog.reginput is the command used to reference this action in pxe
>     menu settings

#### Image ID

> -   As of version 0.17, you can enter ''?'' at the Image ID prompt
>     to get a listing of all your images and their ID numbers.
>
> -   The image ID you specify will be deployed to the computer after a
>     reboot if you choose to `image now` at the end of the registartion
>     form.
>
> -   Image IDs can be found in the management console, in the
>     [[management/web/images| Image Management]] section.
>
> -   
>
>     The image id is listed after the `-` suffixed to the image name you set
>
>     :   -   
>
>             Alternatively Search for the image, and click on the edit button associated with the image,
>
>             :   -   The image id will be in the Address/url bar in the
>                     format of `&imageid=xx`.

#### Asking only some questions

> [!note] Needs a FOS release newer than 1.6.1
> This needs a FOS init that includes FOGProject/fos#216. An older init
> ignores `regfields=` and asks every question.

Full registration can ask only the questions you name. For example, a
classroom can register each computer with a hostname, a group, and an image,
and nothing else. Name the questions in the `regfields=` boot option of an iPXE
menu item:

1. In the sidebar, open **iPXE Menu**, then create a menu item.
2. Give it a name, for example `fog.classreg`, and a description, for example
   `Classroom Registration`.
3. Leave **Menu Parameters** empty, as the `fog.reginput` item does.
4. Set **Boot Options** to `mode=manreg regfields=group,image`.
5. Set **Menu Show with** to the same value as the `fog.reginput` item.

The hostname is always asked. With `regfields=` set, a named question is asked
directly, with no "Would you like to..." question first. Any other question is
skipped. `deploy` and `domain` are the exceptions: when you name them, they
still ask their yes/no question. Without `regfields=`, full registration asks
every question, as before.

You can name these questions, separated with commas:

| Name | Question |
|---|---|
| `image` | The image to assign |
| `location` | The location, when the server has locations. In FOG 1.9 and later, a site with no network, when one exists |
| `ou` | The OU, when the server has OUs. FOG 1.8 and earlier |
| `group` | The groups to join |
| `snapin` | The snapins to assign |
| `productkey` | The product key |
| `domain` | Join the domain with the default settings. Asks for a FOG login |
| `primaryuser` | The primary user |
| `other1` | Other tag #1 |
| `other2` | Other tag #2 |
| `deploy` | Deploy the image now. Asks for a FOG login |

With `regfields=` set, you pick a group, an image, a location, an OU, or a
snapin from a list. Use the arrow keys to move and **Enter** to accept. In the
group and snapin lists, **Space** marks an entry, so you can pick more than
one. **Esc** leaves the field empty.

>[!info] Applies to FOG 1.9 and later
>The location list holds the
>[[management/web/network#Sites with no network|sites with no network]]. The
>choice sets **Site scope** on the host. Full registration does not ask for an OU.

Registration with `regfields=group,image` does not deploy an image. To image
the whole classroom with one multicast stream, register every computer into the
same group with the same image. Then open the group in
[[management/web/groups|Group Management]] and start a **Multicast** task.
All hosts in the group must have the same image.

### Deploy Image and Join Multicast Session

> -   A machine that is not registered can pick **Deploy Image** or
>     **Join Multicast Session** after it signs in at the menu.
>
> -   **FOG 1.6.1 and later:** FOG creates a real task for the run, with
>     no host. The run shows in Active Tasks and in the Imaging Report
>     as `<MAC> (unregistered)`. See
>     [[management/web/tasks#Deploys to unregistered machines|Deploys to unregistered machines]].
>     Earlier versions leave no record of the run.

#### Deploy an archived generation from the boot menu

>[!info] Applies to FOG 1.9 and later

You can choose an older capture of an image at the computer. This is off by
default. To turn it on, set **FOG_PXE_ARCHIVE_DEPLOY** to on. Find it in
**FOG Configuration → FOG Settings**, in **FOG Boot Settings**.

1. Select **Deploy Image**, or deploy with a boot PIN for an image.
2. Sign in or enter the PIN, and pick the image.
3. In **Select image generation**, pick **Current** or a generation.

**Current** is the default. **Back** returns to the main menu. Each generation
shows its number, date, size and label. A generation marked
`settings not recorded` uses the present settings of the image.

The list shows only archived generations that have a list of their files. If
there is none, the deploy starts as before, with the current image. See
[[management/web/image-archive|Image Archive]].

- An unattended PIN deploys the current image only.
- The deploy is a unicast deploy. The generation must be a Partclone image.
- The computer can wait while the storage node rebuilds the files.
- A computer with no host record can also use this.

| Message | Meaning |
|---|---|
| `Archived deployment from PXE is disabled` | The setting is off. |
| `The selected archive generation is unavailable` | The generation is gone, or it has no list of its files. Pick another one. |
| `An unattended PIN deploys the current image` | Use a PIN that is not unattended, or sign in. |
| `The archived boot task is no longer available for this client` | Select the image again. |
| `The server could not start the archived deployment.` | A server fault. Read the server log. |

#### Requiring registration before imaging

> -   **FOG 1.6.1 and later:** the **Menu Show with** setting of an
>     iPXE menu item controls who can use **Deploy Image** and **Join
>     Multicast Session**. The server enforces this setting. It does not
>     only hide the item.
>
> -   Set both items to **Registered Hosts**. A host that is
>     unregistered or pending is then refused with this message:
>
>     ```
>     This host must be registered before it can be imaged.
>     ```
>
> -   The refusal also applies when the host sends the menu URL by hand.
>     FOG creates no task.
>
> -   A new install ships both items as **All Hosts**. Nothing changes
>     until an administrator changes the setting.
>
> -   A deleted menu item counts as hidden.
>
> -   Earlier versions only hid the item. A host that sent the menu URL
>     by hand could still start the task.

#### Site scope of the console login

>[!info] FOG 1.7.0 and later
>This section needs FOG 1.7.0 or later (FOGProject/fogproject#2641).

> -   **Deploy Image**, **Join Multicast Session** and the
>     [[management/fos/using-fog-boot-menu#Firmware Inventory and Firmware Update|Firmware entries]]
>     ask for a FOG username and password. The console login applies the
>     site scope of the signed-in account. The web UI does the same.
>
> -   An account with no site restriction (all sites) sees no change.
>
> -   A pending or unregistered host is not refused for its site. It gets
>     no host task.
>
> -   FOG creates no task when it refuses a request.
>
> -   A boot PIN checks the site of the host in the same way. See
>     [[management/web/images#Site of the host|Boot PIN for an image]] and
>     [[management/web/multicast#Site of the host|Boot PIN for a session]].

The menu can show these messages to the technician:

| Message | Meaning |
|---|---|
| `This host is not in a site this account manages.` | The host is registered, but not in a site the account manages. **Deploy Image**, **Join Multicast Session** and the Firmware entries refuse it. |
| `That image is not in a site this account manages.` | **Deploy Image** refuses an image outside the sites of the account. The image list on the console shows only the images the account may deploy. |
| `That session's image is not in a site this account manages.` | **Join Multicast Session** and Create Session refuse when a session with that name uses an image outside the sites of the account. |

### Deploy by Hardware Model

>[!info] Applies to FOG 1.9 and later

This entry deploys an image by kind of machine, with no login. It shows only on
a machine that is not registered or is pending, and only when a hardware model
holds an enabled image. FOG reads the hardware strings of the machine, finds the
model, and deploys the image of that model. When the model has more than one
image, the menu shows a list.

See [[management/web/hardware-models#Images|Hardware Models]] to set it up and
to limit who can use it.

### When FOG refuses a multicast join

>[!info] Applies to FOG 1.9 and later

The boot menu shows the reason, then returns to the menu. A refused join shows
for 15 seconds. The message for no permission to join sessions shows for 3
seconds. See
[[management/web/multicast#Which session a name joins|Which session a name joins]]
for how FOG picks the session.

| Message | Meaning |
|---|---|
| `That multicast session does not send the image of this host` | The archived session sends another image. |
| `Image is not valid` | The host has no image. A host with no image cannot join an archived session. It can still join a current session of that name, which gives it the image. |
| `The archived multicast session is unavailable for this host` | The session ended or does not serve this host. |
| `That session can no longer be joined` | The session started, finished, or was canceled. |
| `More than one multicast session has that name and they do not send the same image or generation` | See the machine with no host record. |
| `An archived multicast session has taken that name. Join it by its name or use another name.` | You chose to create a session, and an archived session took the name first. |
| `Failed to join the multicast session` | FOG could not save the task of a machine with no host record. |
| `The server could not create the task. The reason is in the server log.` | A server fault. The screen shows no database error. |

A wake that fails after a join at the boot menu does not stop the join. FOG
writes the failure to the server log, and the host starts.

#### A machine with no host record

A machine with no host record, or a pending host, has no image to compare.

- FOG refuses the join when an archived session and another open session have
  the name, and they send a different image or generation. Two current sessions
  with one name do not cause this.
- Before the machine boots, the screen shows the session name and the image for
  3 seconds. For an archived session, it also shows the generation.
- When FOG cannot save the task of the machine, the machine does not start the
  multicast. A deploy that is not multicast still starts without a task.

### Replace Existing Host

>[!info] Applies to FOG 1.9 and later
>Both the FOG server and FOS need the 1.9 release. An older FOS has no
>**Replace Existing Host** entry.

Use this entry when a registered host gets new hardware, for example a new
motherboard or a replacement computer. The new computer takes over the record
of the old host. You do not delete the host and register it again.

The host keeps its ID, name, image, groups, snapins, printers, Active
Directory settings, site and history. Only the hardware changes.

**Who can do it.** The FOG account that you sign in with needs the `host.edit`
permission. The host must be in a site that the account manages. An account
with no site restriction can pick any host. See
[[management/fos/using-fog-boot-menu#Site scope of the console login|Site scope of the console login]].

**Steps.**

1.  PXE boot the new computer. It must not be registered. **Registration**
    shows on an unregistered computer only.
2.  Choose **Registration**, then **Replace Existing Host**.
3.  Enter the FOG user name and password.
4.  Enter the name of the host to replace. FOS shortens a name of more than
    15 characters to 15.
5.  Read the preview. It shows the host, the MAC addresses that FOG will
    remove, and the MAC addresses of this computer that FOG will add.
    If the host is the wrong one, answer `y` to "Try another hostname?" and
    enter another name.
6.  At "Replace the hardware of *host* with this computer? (y/N)", type `y`.
    Any other answer changes nothing.
7.  If the host has an image, FOS asks "Deploy *image* to this computer now?
    (y/N)". Type `y` to start a deploy. FOG queues a normal deploy task named
    `Replace Host Deploy - <host>`. Type `n` to stop after the replace.

If the reply to your confirmation is lost, run the replace again. FOG finds
that this computer already is the host, says so, and changes nothing.

**What FOG keeps and what it resets.**

| Kept | Reset |
|---|---|
| Host ID and name | MAC addresses: the old ones go, the ones of this computer replace them |
| Image, operating system and kernel settings | The hardware inventory of the old computer, and its firmware identity |
| Groups, snapins and printers | The agent registration and the seats of the old computer |
| Active Directory settings | The legacy client key |
| Site | The Secure Boot state |
| Task history and audit history | The architecture and the hardware model |
| Primary user and other tags | |

The reset parts belong to the old computer. This computer reports its own
values the next time it runs inventory or the agent. The hardware model comes
again from the rules in [[management/web/hardware-models|Hardware Models]].

**The old computer.** The old computer has no MAC address on the host now.
When it boots, FOG treats it as unregistered.

**When FOG refuses.** FOG changes nothing and shows the reason:

| Message | Meaning |
|---|---|
| `That FOG account may not edit hosts.` | The account lacks `host.edit`. |
| `No host named <name> in your sites.` | The host does not exist, or it is outside the sites of the account. FOG gives the same answer for both. |
| `<name> has an active task. Cancel it first.` | A task of any type is queued or running on the host. |
| `MAC <address> belongs to another host.` | A MAC address of this computer is on another host record. |
| `This computer's firmware matches another host.` | The firmware identity of this computer belongs to another host. |
| `<name> changed since you confirmed it. Start again.` | Someone changed the host between the preview and your confirmation. |
| `Error: Too many failed logins. Wait a few minutes and try again.` | The login limit for the address of this computer. It is the same limit as the other console logins. |

**Audit.** Each replace writes one `host.replace` entry to the audit log, with
one change row for each field. The old MAC addresses, firmware identity and
hardware model are in it. A refusal writes a denied entry.

For the host side of this task, see
[[management/web/hosts#Replacing a host's hardware|Replacing a host's hardware]].

### Update Product Key

>[!info] FOG 1.7.0 and later
>This section needs FOG 1.7.0 or later (FOGProject/fogproject#2645).

> -   **Update Product Key** asks for a FOG username and password. Before,
>     the menu wrote the key with no login.
>
> -   The account must have the `host.edit` permission. The host must be in
>     a site the account manages.
>
> -   A pending or unregistered host is refused with this message:
>
>     ```
>     This host must be registered before its product key can be set.
>     ```
>
> -   If the menu item has a menu password, the menu asks for it before the
>     login, as for the other items.

The menu can show these messages to the technician:

| Message | Meaning |
|---|---|
| `Sign in to update the product key.` | The request has no login. |
| `That account may not edit hosts.` | The account does not have the `host.edit` permission. |
| `This host is not in a site this account manages.` | The host is registered, but not in a site the account manages. |

### Enroll Secure Boot Key

> -   Only relevant to UEFI clients that are to boot with Secure Boot on.
>     Secure Boot can be on or off when you enroll. The
>     menu entry itself originated in FOG 1.6.0 and has since been ported to
>     the 1.5.x line too, so it is available on either version — see the
>     [1.5 version of this page](https://docs.fogproject.org/en/1.5/management/fos/using-fog-boot-menu/#enroll-secure-boot-key)
>     for what differs there.
>
> -   This command enrolls FOG's signing certificate on the client, which is
>     what allows the machine to boot the FOS kernel with Secure Boot left
>     on.
>
> -   **No USB stick is needed.** `MOK.der` is delivered over the network,
>     so the certificate no longer has to be staged on local media before
>     you start. You can still get the file from **Downloads** in the **This
>     server** card of **Imaging → Boot → Secure Boot** (**FOG Configuration →
>     Secure Boot** in FOG 1.8.0 and earlier) if you want it by hand.
>
> -   It also does not have to be driven from this menu. **Enroll Secure
>     Boot** is a task type, schedulable from **Task Scheduling**
>     against one host or a whole group — a host with it pending skips the
>     menu and runs it on the next PXE boot. This scheduling path is FOG 1.6
>     only.
>
> -   What happens next depends on the client's firmware state, and FOS
>     decides by itself:
>
>     :   -   **Setup Mode** — FOS writes the real Secure Boot databases
>             (`db`, `KEK`, `PK`) directly and finishes **unattended**.
>             Added in FOG 1.6; requires FOS release `20260804` or newer.
>
>         -   **Anything else** — FOS stages a MOK request and hands off to
>             MokManager, which needs someone at the console to confirm it.
>             MOK enrollment is designed to require physical presence and
>             there is no way around that.
>
> -   fog.enrollsecureboot is the command used to reference this action in
>     pxe menu settings.
>
> -   The full procedure, including what to do if you would rather sign
>     with your own key, is in
>     [[kb/how-tos/secure-boot-signing| Secure Boot: signing FOS with your own key]].

### Firmware Inventory and Firmware Update

>[!info] FOG 1.7.0 and later
>These two entries need FOG 1.7.0 or later (FOGProject/fogproject#2457 phase 5). They need FOS from the Latest release, like the same tasks in the web UI.

> -   A technician at the boot console can start a Firmware Inventory task or a
>     Firmware Update task without the web UI.
>
> -   The two entries show only on a registered host. An unregistered or
>     pending host does not see them. Register the host first.
>
> -   When you select an entry, the menu asks for a FOG username and password.
>
> -   The account needs the task-type permission for that task. For
>     Firmware Inventory, it is `tasktype.29`. For Firmware Update, it is
>     `tasktype.30`. The web UI needs the same permission. See
>     [[management/web/roles|Roles]].
>
> -   After a valid login, the task starts on that boot. FOS runs it at once.
>
> -   Firmware Update installs only approved updates. It also waits for the
>     firmware window and the concurrency limit. See
>     [[management/web/config#Firmware update window and limit|Firmware update window and limit]]
>     and [[management/web/tasks#Firmware Update|Firmware Update]].
>
> -   The Secure Boot dbx Update task is not on the menu. Start it from the web UI.
>
> -   `fog.fwinventory` and `fog.fwupdate` are the commands that reference
>     these entries in pxe menu settings.

The menu can show these messages to the technician:

| Message | Meaning |
|---|---|
| `Invalid login!` | The username or the password is wrong. FOG creates no task. |
| `That account may not start Firmware Update tasks.` | The account lacks `tasktype.30`. FOG creates no task. |
| `That account may not start Firmware Inventory tasks.` | The account lacks `tasktype.29`. FOG creates no task. |
| `This host is not in a site this account manages.` | The host is not in a site the account manages. See [[management/fos/using-fog-boot-menu#Site scope of the console login\|Site scope of the console login]]. FOG creates no task. |

## Setting the order of the menu items

>[!info] FOG 1.7.0 and later
>Menu item order needs FOG 1.7.0 or later. Before that, the menu shows the items in the order that you created them.

You choose the order in which the boot menu shows its items. There are two ways to do it: the **Display Order** field of one item, or the **Order Boot Menu** page for all items.

### The Display Order field

The add and edit forms of an iPXE menu item have a **Display Order** field. Open **iPXE Menu** in the sidebar, then create or edit an item.

- A lower number shows first.
- Items with the same number show in the order that you created them.
- A blank field shows the item after every numbered item.
- The number must be a whole number from 0 up. FOG refuses any other value.

### The Order Boot Menu page

Use this page to set the order of all the items at one time.

1. In the sidebar, open **iPXE Menu**, then **Order Boot Menu**.
2. Drag a row to a new place. Or click the up arrow (**Move up**) or the down arrow (**Move down**) in the row.
3. Click **Save order**.

Saving numbers the items 1, 2, 3 in the order shown. Items that had the same number get different numbers. Items that had a blank number get a number too.

>[!info] Applies to FOG 1.7 and later.

The page shows the menu as a tree. A submenu has a folder icon, and the items in it are indented under it. See [[kb/customization/ipxe#Submenus|Submenus]].

- Click the right arrow (**Move into the submenu above**) to put an item into the submenu just above it.
- Click the left arrow (**Move out of this submenu**) to move an item up one level.
- Drag a row to just under a submenu to make it the first item in that submenu. Drag a row to just under another item to put it at that item's level.

A submenu moves with all the items in it. The page does not let you put a submenu inside itself.

When you save, FOG applies the same rules as the edit form. If one move breaks a rule, for example it moves the default item into a submenu, FOG saves nothing and shows the reason. Fix the tree and save again.

FOG also checks the labels on each menu screen after the moves. A warning names the item. For example, an item with `goto fog.local` that moves into a submenu gets a warning, because `fog.local` is on the top menu. The order is saved with the warning.

The **Order Boot Menu** page needs the iPXE edit permission. A role with only the iPXE view permission does not see the page. See [[management/web/roles|Roles]].

### After an upgrade

An upgrade numbers each existing item with its own ID. The menu that you see after the upgrade is the menu that you saw before it. A new item with a blank **Display Order** shows after the numbered items.
