---
title: Customizing FOG iPXE Settings
aliases:
    - Customizing FOG iPXE Settings
description: index page for ipxe
context_id: ipxe
tags:
    - 1_7-changes
    - 1_9-changes
    - in-progress
    - convert-Wiki2MD
---


# Customizing FOG iPXE Settings

See [Using the FOG Boot Menu](https://docs.fogproject.org/en/latest/management/fos/using-fog-boot-menu/) for the built-in commands
available at the boot prompt without any customization — this page covers
adding your own custom entries and background on top of that.

The entries below are static, but they do not have to be:
[[ipxe-menu-variables|iPXE Menu Variables]] lists what FOG sets in the boot
script before the menu is drawn, so one entry can adapt itself to the machine
reading it — `${hostname}`, `${primac}`, the host's inventory, and more.

## Custom Background

You can add a custom picture background.

Place the file in the following directory: `/var/www/fog/service/ipxe`

And use a resolution of 800x600.

## Submenus

>[!info] Applies to FOG 1.7 and later.

A submenu is a menu item that holds other menu items. A submenu can hold
another submenu, to any depth.

To make a submenu:

1. In the sidebar, open **iPXE Menu**, then create a menu item.
2. Select **Submenu**.
3. Set **Show with** to **All Hosts**. The next paragraphs say why.
4. Save the item.
5. For each item that goes in it, edit the item and set **Parent menu** to that submenu.

An item with no parent shows on the top menu. The **Parameters** of a
submenu are not used.

Show a submenu to all hosts. **Show with** on a submenu limits every item
inside it. A submenu set to **Registered Hosts** hides all of its items from
an unregistered host, even an item set to **All Hosts**. The item's own
setting then decides only among the hosts that can see the submenu. The stock
submenus use **All Hosts**.

>[!info] Applies to FOG 1.8.1.30 and later.

A submenu with no item that the booting host can see does not show. This
applies to a submenu that you made and to a stock submenu. For example, a
submenu that holds only **Registered Hosts** items does not show on an
unregistered host. A submenu with no items does not show at all. Before this
release, such a submenu showed a screen with only **Back**. A submenu that
holds only empty submenus is hidden too.

The stock menu uses submenus: **Registration**, **Imaging**, **Secure Boot
Enrollment** and **Tools**. See
[Menu layout](https://docs.fogproject.org/en/latest/management/fos/using-fog-boot-menu/#menu-layout).

To flatten the menu, move the items out of a submenu, then delete it:

1. In the sidebar, open **iPXE Menu**, then **Order Boot Menu**.
2. Click the left arrow (**Move out of this submenu**) on each item in the
   submenu, until the submenu is empty.
3. Click **Save order**.
4. Open the empty submenu and delete it.

An update does not move an item you moved out. Only an unchanged stock entry
moves into a stock submenu. There is one exception: an entry that you moved out
and then saved on its edit page can move once more. See
[[stock-menu-entry-stays-on-top|A stock entry stays on the top boot menu]].

When a client chooses a submenu, the boot menu asks the FOG server for
that submenu's items. So the top menu stays small, however many items the
submenus hold. Each submenu ends with a **Back** item, which goes to the
menu one level up.

**Display With** applies at every level. A client sees a submenu's items
only when it can see the submenu and every submenu above it.

You cannot save these:

- A parent that is not a submenu.
- A parent that makes a loop, for example a submenu inside itself.
- A cleared **Submenu** setting on a submenu that still holds items.
- An item more than 31 submenus deep.
- An item named `MENU`, `bootme` or `fog.back`. The boot menu uses these
  labels itself.

Inside an item in a submenu, `goto MENU` returns to that submenu.

A submenu screen holds only its own items. So a `goto` from an item in a
submenu reaches only the items in that same submenu, plus `MENU`, `bootme`
and `fog.back`. A `goto fog.local` from inside a submenu fails at boot,
because `fog.local` is on the top menu. Before you move an item into a
submenu, check its `goto` lines. When you save the item, FOG warns about
any `goto` whose target is not on the item's own menu screen.

Every item on one menu screen goes into one iPXE script. So a label that
one item defines is defined for every item on that screen. A `goto` to it
works from any item there. If a second item defines the same label, every
`goto` jumps to the first one. FOG warns when you save an item that defines
a label another item on its screen already defines. A clone of an item that
defines a label gets this warning: rename the clone's labels.

The default item must be a plain item on the top menu. The countdown runs
only on the top menu, and a submenu has no countdown. So FOG refuses to
make an item inside a submenu the default, to make a submenu the default,
and to move the default item into a submenu. If an older record breaks this
rule, or when the default item is hidden from a host, the countdown boots
`fog.local` instead. If `fog.local` is not on the top menu either, there
is no countdown: the client waits on the top menu until a person picks an
item. FOG does not guess another item, because an item such as Quick
Registration would then run on a client that nobody is watching. The
countdown never opens a submenu.

When you save an item, FOG checks the whole menu as it will be after the
save. A move or a rename can break a `goto` in an item you did not touch.
The warning then names that item.

To move items into and out of submenus, use the **Order Boot Menu** page.
See [The Order Boot Menu page](https://docs.fogproject.org/en/latest/management/fos/using-fog-boot-menu/#the-order-boot-menu-page).

To copy an item, open it and click **Clone**. FOG saves a copy of the
stored item with a new name, for example `fog.memtest_copy`, and opens the
copy. Changes that you did not save are not copied. The copy defines the
same labels as the original, so FOG warns about each one: rename the
copy's labels.

You cannot delete a submenu that still holds items. Deleting it would put
its items on the top menu, where `goto fog.back` fails. Move or delete the
items first, or delete the submenu and all its items together.
Submenus that you wrote by hand in an item's **Parameters** keep working.

## Menu passwords

>[!info] Applies to FOG 1.7 and later.

A menu item or a submenu can have a password. The technician types the
password at the boot menu before the item runs or the submenu opens.

To set a password:

1. In **iPXE Management**, open the menu item.
2. Type the password in **Password**. It can be up to 72 bytes.
3. Click **Update**.

Leave **Password** empty to keep the current password. To remove the
password, click **Remove password**. The button shows only when the item
has a password. You need the iPXE edit permission to set or remove a
password.

FOG stores only a hash of the password. The FOG server checks the
password. The client never receives the password or its hash.

A password on a submenu protects every item in it, at every level. If a
submenu and an item in it each have a password, the technician types both.

**Clone** copies the password with the item, so the copy is protected too.
If FOG cannot copy the password, it removes the copy and shows an error.

### HTTPS boot is necessary

A password protects an item only when the client boots the menu over
HTTPS. Over HTTP, a password crosses the network as plain text. So on a
menu served over HTTP, a protected item shows
`This menu item needs HTTPS boot. Ask your FOG administrator.` and does
not run.

FOG builds each menu with the protocol of the request that asked for it.
One custom item that goes back to FOG over a fixed `http://` address moves
the whole menu to HTTP. To return to the main menu, use:

```
chain -ar ${boot-url}/service/ipxe/boot.php
```

`${boot-url}` keeps the protocol the menu came over. See
[iPXE Menu Says "This menu item needs HTTPS boot"](https://docs.fogproject.org/en/latest/kb/troubleshooting/ipxe-menu-needs-https-boot/).

### Built-in items

The password also protects what the server does for a built-in item. For
example, a password on `fog.deployimage` protects the Deploy Image request
itself, not only its menu entry. This applies to:

- `fog.advanced` and `fog.advancedlogin`
- `fog.deployimage` and `fog.multijoin`
- `fog.keyreg` and `fog.debug`
- `fog.deployimagepin` and `fog.multijoinpin`
- `fog.enrollsecureboot`

An item with no password works as before.

### Wrong passwords

The boot menu shows `That password is not valid.` for a wrong password.
After 5 wrong passwords in 5 minutes from one client address or one MAC
address, that client is locked out for 5 minutes. After 50 wrong passwords
in 5 minutes from all clients together, every client is locked out for 5
minutes. The boot menu then shows
`Too many wrong passwords. Wait a few minutes and try again.`

These counts are separate from the boot PIN counts. An empty password is
refused but is not counted.

Each try is in the audit log: `ipxemenu.unlocked` for a right password and
`ipxemenu.rejected` for a refused one. A change to a password is
`ipxemenu.password.set` or `ipxemenu.password.cleared`.

## Menu items for one network

>[!info] Applies to FOG 1.7.0 and later.

A menu item or a submenu can show on some networks only. For example, a
"Full Diagnostics" item can show to clients on the IT network and nowhere
else. A network is a DHCP scope from **Network → DHCP Scopes**. See
[DHCP Scopes](https://docs.fogproject.org/en/latest/management/web/network/#dhcp-scopes). In FOG 1.9 and later, a
[site with no network](https://docs.fogproject.org/en/latest/management/web/network/#sites-with-no-network) cannot
limit an item.

To limit an item:

1. In **iPXE Management**, open the menu item.
2. In **Networks**, select one or more scopes. Leave it empty to show the
   item on every network.
3. Click **Update**.

The **Networks** column of the iPXE menu list shows each item's networks,
or **All**.

FOG matches the address that the client's iPXE request comes from:

| Client address | What the client sees |
| --- | --- |
| In a selected scope | The item, as before. |
| In another scope, or in no scope (the Primary network) | No item. |
| IPv6 | No item: scopes are IPv4. |

The FOG server also refuses a limited item when a client on another network
asks for it by name, for example with a PIN, a quick image, a key
registration or the Advanced menu. Hiding the item is not the control: the refusal is. The rule
applies to registered and unregistered hosts.

If the FOG server cannot read the limits, the menu shows **Boot from hard
disk** (`fog.local`) only, and the server refuses every by-name request.

A disabled scope still limits its items. Disabling the scope does not show
its items on every network.

The default choice of the menu does not change. If the default item is not
shown to a client, the countdown boots from the hard disk (`fog.local`).

The **Networks** of the menu item of a
[registration profile](https://docs.fogproject.org/en/latest/management/web/registration-profiles/#a-profile-for-each-network)
come from the profile. The field is read-only on that item.

**Clone** copies the networks with the item, so the copy is limited too. Set
the networks on the edit page after you create an item: the create page has
no **Networks** field.

A NAT or a proxy between the clients and the FOG server hides the client
address, so FOG sees the NAT address.

>[!warning] A limit protects the item, not the boot files.
>A client on another network never receives a limited item's script, and
>the server refuses every request that the item makes. But the FOS kernel,
>its init and memtest are public files that any PXE client can download. A
>client that runs its own iPXE script can boot FOS with any kernel argument,
>for example `mode=onlydebug`, without your menu. A
>[[#Menu passwords|menu password]] does not change this either.
>
>So do not rely on a menu item alone for work that must not run on a
>network. Do the work through a FOG task or registration: the server checks
>those, and refuses them from another network.

## Checking a menu item's labels

>[!info] Applies to FOG 1.7 and later.

When you save a menu item in **iPXE Management**, FOG reads its
**Parameters** as an iPXE script and checks its labels and `goto` lines.
The REST API runs the same check when it creates or updates a menu item.

| What FOG finds | What happens |
|---|---|
| A `:label` that is defined twice | FOG refuses the save. The message gives both line numbers. iPXE always jumps to the first copy, so the second copy can never run. |
| A `goto` to a label that the item does not define | FOG saves the item and shows a warning with the line number. |
| A `chain`, `imgfetch`, `imgexec` or `kernel` that loads FOG's own `/service/ipxe/` over a fixed `http://` address | FOG saves the item and shows a warning with the line number. On an HTTPS boot, this line moves the menu to HTTP. Use `${boot-url}` instead. An `http://` link to another server, such as an ISO, gets no warning. FOG 1.7.0 and later. |

A `goto` to a label that is not in the item is not always a mistake. The
item runs inside the whole boot menu, so it can jump to a label that the
menu defines. FOG knows these labels and does not warn about them:

- `MENU`, `bootme` and `fog.back`.
- The label of every menu item on the same menu screen: the top menu, or the
  same submenu. The label is the item's name, with each run of spaces
  replaced by `_`.

A plugin can add labels to the boot menu that FOG cannot see when you
save. A warning for one of those labels is safe to ignore.

For the `http://` warning, the **Parameters** editor also shows a fix that you
can copy. See [[#Copy a fix for the HTTP return warning|Copy a fix for the HTTP return warning]].

FOG skips a `goto` target that holds an iPXE variable, for example
`goto ${choice}`. iPXE sets the value at boot, so FOG cannot check it when
you save.

The check does not find other iPXE syntax errors.

### The Parameters editor

>[!info] Applies to FOG 1.7 and later.

The **Parameters** field is a script editor with line numbers. It is on the
edit page, the create page, and the create window of the menu item list.

FOG runs the label and `goto` check while you type. The editor does not
wait for **Update** or **Create**. A panel under the editor lists each
problem:

- An error is red. FOG refuses the save until you correct it.
- A warning is yellow. FOG saves the item.
- **Go to line** moves the cursor to the problem line.
- For a label that is defined twice, FOG marks both lines.
  **First definition** moves the cursor to the first copy.
- The up and down arrows move to the previous or the next problem.

The panel stays until the script is correct. Then it shows
**No problems found.**

A submenu does not use its **Parameters**, so the panel shows only errors
for a submenu.

#### Copy a fix for the HTTP return warning

>[!info] Applies to FOG 1.7.0 and later.

A `chain`, `imgfetch`, `imgexec` or `kernel` line can load FOG's own
`/service/ipxe/` over a fixed `http://` address. The panel then shows a short
warning, for example `Line 4: This command returns to FOG over plain HTTP.`
Under the warning, the panel lists each fix with a label and a **Copy**
button.

| Label | Text to copy | When it shows |
|---|---|---|
| **Recommended line:** | `chain -ar ${boot-url}/service/ipxe/boot.php` | The line is a `chain` to `boot.php`. This is the whole line that FOG writes to return to the menu. |
| **Address only, keeps this line's arguments and handlers:** | The same address over `${boot-url}`. The path, the query and the quotes of the line stay. For example `${boot-url}/service/ipxe/boot.php?mac=${net0/mac}`. | Every line that the warning flags. Use it for a line that has its own arguments or a `\|\|` handler. |

1. Click **Copy** beside the fix that fits. The button then shows **Copied**.
2. Paste the text into the script.

On a page that uses HTTPS, **Copy** uses the clipboard of the browser. On a
page that uses plain HTTP, the browser has no clipboard access, so FOG copies
the text in another way. If the copy fails, the button shows **Copy failed:
select the text and copy it**. Select the text with the mouse and copy it.

FOG never changes the script. You paste the fix. You can select the text of a
warning with the mouse. A drag does not move the cursor to the line. A click
does. The notice that shows when you save the item gives the full message,
and it names both fixes in words. The other warnings have no **Copy** button,
because they have no single correct replacement.

### A password check left in the script

Before FOG had [[#menu-passwords|menu passwords]], a script could ask for a
password itself:

```
login && goto validate || goto return
:validate
iseq ${password} xxxx && goto MENU1 || goto return
```

When the item has a menu password, or you type one in **Password**, the
panel warns about each such line:

- A `login` command. The technician must type a password twice.
- An `iseq` that compares `${password}`. The menu password replaces this
  check. Anyone who can read the menu can read the compared value as plain
  text.

The warning gives the line number. It never shows the text of the line, so
the old password does not show either. FOG does not change the script.

To keep such a line, you must decide to keep it. FOG asks once, when the
conflict is new:

- You create an item with such a line.
- You turn on the menu password for an item with such a line.
- You add or change such a line on an item that has a menu password.

FOG then refuses the save and names the lines. The panel shows the box
**Keep the script password check**:

- To keep the old check, tick the box and save again.
- To use only the menu password, remove the lines and save.

After you keep a line, later saves of the item do not ask again. The
warning still shows. A line that you only move or indent does not ask
again either.

A submenu is not refused, because its **Parameters** are not used.
**Remove password** is not refused either. A menu item saved through the
REST API is not checked for the old password lines.

Only a user who may edit menu passwords sees this warning and this box.

## Exporting the boot menu

>[!info] Applies to FOG 1.7 and later.

**iPXE Management → Export iPXE Menu Items** lists every menu item. Use it
to keep a backup before a large change, or to copy the menu to another FOG
server. **CSV (All)** and **JSON (All)** download every item that matches
the search. [JSON files](https://docs.fogproject.org/en/latest/kb/reference/csv_import_export/#json-files)
describes the JSON shape.

>[!info] Applies to FOG 1.9 and later
>When your role may both export and import iPXE menu items, the
>**iPXE Management** menu has one **Import & Export** entry. It opens one page with **Export iPXE Menu
>Items** at the top and **Import iPXE Menu Items** below it.

The file holds each item's settings and script, with these differences:

- `parent` holds the name of the item's submenu, not its id, because ids
  differ between servers. It is empty for an item on the top menu.
- `haspassword` is `1` for an item that has a menu password, and `0`
  otherwise. The file never holds the password or its hash. If FOG cannot
  read the passwords, every item shows `1`.

The file name is `ipxe-menu-items-<date>.csv` or `.json`.

## Importing the boot menu

>[!info] Applies to FOG 1.7 and later.

**iPXE Management → Import iPXE Menu Items** reads a file that **Export iPXE
Menu Items** wrote, CSV or JSON. A CSV file must have its header row.

>[!info] Applies to FOG 1.9 and later
>If your role may also export iPXE menu items, open **Import & Export** and use the
>**Import iPXE Menu Items** part, below the export part.

The import is all or nothing. FOG checks the whole file before it writes
anything:

- Each row has a name, and no name is in the file twice.
- Each `parent` is empty, or the name of a submenu. The submenu can be a row
  in the same file or an item already on this server. The order of the rows
  does not matter: FOG creates each submenu before the items inside it.
- No submenu is inside itself, and no submenu is deeper than the limit.
- Each script passes the same label and `goto` check as the edit page.

If one row fails, FOG imports nothing. The message lists every row that
failed, with its row number. Correct the file and import it again.

An item whose name is already on this server is skipped. FOG never replaces
an item, and the result lists each skipped name. To update an item, edit it
on this server.

The result also warns about these rows. They are imported:

- A row with `haspassword` `1`. The file holds no password, so the item has
  none here. Set the password on the item's edit page.
- A row whose script holds an IP address or an `http://` or `https://` URL.
  The address can point at the server that wrote the file.
- A row that was the default item when this server already has one. FOG
  keeps this server's default.

The JSON `type` of an iPXE export is `ipxe`. FOG 1.6 builds before the
import existed wrote `pxemenuoptions`, and the import reads both.

## Prelude for adding IPXE boot entries

If you have a lot of files for customboot entries i highly reccomend you
put those files on a different webserver. This because CPU usage will be
very high due to PHP FPM.

## Adding a WindowsPE based image

>[!info] FOG 1.8 and later
>FOG 1.8 ships `wimboot` and can store the three files for you. Use
>[WinPE Boot Media](https://docs.fogproject.org/en/latest/management/web/winpe-media/) and choose the media on the
>menu item. The same page shows how to boot other kernels, initrds and ISOs
>from a custom item. The steps below are the manual way, for FOG 1.7 and
>earlier.

Use `wimboot` to boot Windows PE or Windows Setup. `wimboot` works on BIOS
and UEFI clients. `memdisk` works only on BIOS clients, so do not use it
for a Windows ISO.

1. Download `wimboot` from
   `https://github.com/ipxe/wimboot/releases/latest/download/wimboot`.
2. Put it in its own folder on a web server.
3. Extract the Windows ISO into another folder on the same web server.
4. Create a menu item with these parameters. Change `URL` and `ISOfolder`
   to match your server.

```
set URL http://yourwebserver/
kernel ${URL}wimboot/wimboot
initrd ${URL}ISOfolder/boot/bcd BCD
initrd ${URL}ISOfolder/boot/boot.sdi boot.sdi
initrd ${URL}ISOfolder/sources/boot.wim boot.wim
boot
```

In a Windows ISO, `boot.wim` is in the `sources` folder, not in the
`boot` folder. A web server on Linux is case sensitive, so the paths
must match the extracted files.
