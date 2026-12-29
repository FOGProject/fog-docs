---
title: Share a Folder with SMB or NFS
aliases:
    - Share a Folder with SMB or NFS
    - fog-share.sh
description: Share one folder of a FOG server or storage node with Windows and Linux computers, read-only or writable for named SMB users, with the fog-share command
context_id: fog-share
tags:
    - 1_9-changes
    - management
    - server
    - server-management
    - storage
    - storage-node
---

# Share a Folder with SMB or NFS

>[!info] Applies to FOG 1.9 and later

`fog-share` shares one folder of a FOG server or storage node. A share
is read-only: computers on the network can read the files, but they cannot
change them. Only an SMB share for named users can be writable, see
[[#Add a writable SMB share]].

There are two kinds of share:

- **SMB** is Windows file sharing. CIFS is the old name of SMB. The Samba
  software provides SMB on Linux.
- **NFS** is the usual file sharing between Linux computers.

Run the command as `root`. The installed command is `/opt/fog/bin/fog-share`.
The installer copies it there on a master server and on a storage node, from
`bin/fog-share.sh` in the FOG source. It works only on a computer where FOG is
installed. The web interface does not add or remove shares. It can turn a
marked share on and off, see
[[#Turn marked shares on and off in the web interface]].

## What FOG refuses to share

- A system folder, for example `/etc`, `/root`, `/boot`, `/usr` or `/tmp`.
- A folder in `/var`, unless it is inside an image store.
- `/home`, or the whole home folder of one account. A folder inside a home
  folder is allowed.
- The folders that FOG keeps for itself: program, keys, web, TFTP, snapins,
  captures and backups.
- A whole image store, for example `/images`. A folder inside it is allowed.
- The `dev`, `dev-https`, `postdownloadscripts`, `postinitscripts` and
  `fos-scripts` folders of an image store.
- A folder that holds, or is inside, a captured image. A file with such a name,
  for example `image.wim`, is enough.
- A folder that holds a private file of FOG, for example `.fogsettings` or
  `.mntcheck`.
- A hidden folder, which has a name that starts with a dot.
- A path with a character other than a letter, a digit, a space, `.`, `_` or
  `-`.

The command also refuses a folder that holds one of these folders. A folder
inside a system folder or inside a folder that FOG keeps for itself is refused
too.

## Example: the same tools at every site

You have extra network boot tools, for example Rescuezilla, or a set of
drivers. You want each site to read them from its own server.

1. Keep the folder on one server, inside the image store, for example
   `/images/tools`.
2. Add `tools` as a custom item in Storage Sync, and add the storage groups of
   the other sites. See
   [[management/web/storage-sync#Add a custom item|Add a custom item]]. Storage
   Sync then copies the folder to the other sites.
3. Wait until the files are on each server.
4. On each server, run:

   ```sh
   /opt/fog/bin/fog-share add smb tools /images/tools --guest --network 10.0.5.0/24
   ```

   Use the network of that site.

The command runs on each server by itself. It changes only the server where you
run it. Storage Sync copies the files, not the shares.

A Windows computer in that network opens the share as `\\<server>\tools`.

>[!note]
>Current Windows versions refuse a guest share by default. For them, use
>`--users`, as shown in [[#Add an SMB share with users]].

>[!warning]
>This folder is inside the image store. Each computer that reaches the server
>can read it over NFS, so `--network` does not limit who reads it. Put no
>passwords or keys in it. See [[#Limits]].

## Prepare Samba

FOG does not install Samba. Do these steps before you add an SMB share.

1. Install the package:

   | Distribution | Command |
   |---|---|
   | Debian, Ubuntu | `apt-get install samba` |
   | Alpine | `apk add samba` |
   | Arch | `pacman -S samba` |
   | Fedora, RHEL and others | `dnf install samba` |

2. Make sure that `/etc/samba/smb.conf` exists. It is the configuration file of
   Samba.
3. Start Samba, and enable it at boot. The service name is `smbd`, `smb` or
   `samba`.
4. Give each user a Samba password. Samba keeps its own passwords. The user must
   have a Linux account on this server first. The first command makes one that
   cannot sign in to the server:

   ```sh
   useradd -M -s /usr/sbin/nologin alice
   smbpasswd -a alice
   ```

   A user of a Windows domain does not need this. A guest share needs no
   password.

### Use a dedicated service account

You can make one account that is used only for shares, instead of an account
for a person. This works for read-only and writable shares. For example, for an
account with the name `shareuser`:

```sh
useradd -M -s /usr/sbin/nologin shareuser
smbpasswd -a shareuser
```

The account has no shell, no SSH access and no Linux password. It has only the
Samba password that `smbpasswd` sets. It has no connection to the users of the
FOG web interface.

Then name the account in `--users`.

## Add an SMB share with users

```sh
/opt/fog/bin/fog-share add smb drivers /images/drivers --users "alice,@helpdesk"
```

- `drivers` is the name of the share. `/images/drivers` is the folder.
- `--users` lists who can open the share. Separate the items with commas. A
  name with `@` in front is a group. Write a user of a Windows domain as
  `DOMAIN\name`. When the server does not know a name, the command adds the share
  and shows a note with that name.
- A user or group name can have single spaces in it. Put the whole list in
  single quotes, and no quotes around a name inside it, for example
  `--users 'ann,@Lab Staff,@CORP\Domain Users'`.
- Give names, not SIDs. `--users` refuses an item such as `S-1-5-32-544`.
- `root` is refused. The share also tells Samba to refuse every account with the
  number 0, so `root` cannot come in through a group either.
- `--network` is optional. With it, only computers in that network can open the
  share. Repeat it for more networks.

A Windows computer opens the share as `\\<server>\drivers`.

### Accounts that Samba refuses

The share keeps a copy of `invalid users` from `[global]` in `smb.conf`. The
command tells you when there is one. After you change that value, run `on` for
each SMB share with users:

```sh
/opt/fog/bin/fog-share on drivers
```

If the copy is old, the command turns the share off and on. This ends the open
connections. Do the same once for a share that an earlier build of FOG 1.9 made:
it does not refuse `root` by number yet.

## Add a writable SMB share

With `--writable`, the users and groups of `--users` can also write, change and
delete files:

```sh
/opt/fog/bin/fog-share add smb wimfiles <folder> --users "shareuser" --writable
```

If you can, use a folder that is not on the file system of an image store, see
[[#Notes after the add]].

`root` sets this when it adds the share. No command changes the access of a
share that exists. To change it, remove the share, then add it again.

`--writable` works only with an SMB share that has `--users`. It is refused
with `--guest`, with `nfs`, and without `--users`.

>[!warning]
>Never make a writable share of a snapin folder. A snapin folder that is set
>only in the web interface, for one storage node, is not known to the command, so
>it does not refuse that folder. A user could then change a snapin that FOG runs
>on clients.

### Who can write

Each user writes with the rights that their own account has in the folder. The
command does not change the owner or the mode of a folder. Do that yourself.

A new file or folder in the share gets the read and write rights of the shared
folder. So in a folder that a group can write to, each member can change the files
of the others. For a group of a Windows domain, for example:

```sh
chgrp 'CORP\Lab Staff' /srv/wimfiles
chmod 2775 /srv/wimfiles
```

A writable share that you made with an earlier build of FOG 1.9 gets this after you
run `off` and then `on` for it.

### Notes after the add

After a writable `add`, the command can show these notes:

- **A named user cannot write in the folder.** The note starts with
  `These users cannot write in <folder> now:`. Change the rights of the folder
  yourself. A `@group` gets no such note, and neither does a name with no
  account on this server.
- **The folder is on the same file system as an image store.** When people fill
  that disk, captures stop.
- **The folder is inside an image store.** Storage Sync can copy what people
  write there to other nodes.
- **SELinux can block Samba.** See [[#Firewall and SELinux]].

### Example: your own WIM file

An administrator can capture a WIM file with DISM from their own WinPE, store it
in a writable share, and then import it into FOG:

1. Add a writable share, as shown above.
2. Capture the file with DISM, and save it in the share under a name such as
   `win11.wim`. Do not name it `image.wim` there.
3. Copy the file to the folder of a WIM image, on the master storage node of the
   image, and name the copy `image.wim`.
4. Import the file. See
   [[management/web/wim-imaging#Import an existing WIM file|Import an existing WIM file]].

FOG's own WIM images have the name `image.wim`, so `on` refuses a shared folder
with a file of that name. See [[#Turn a share off and on]].

## Add an SMB share for guests

```sh
/opt/fog/bin/fog-share add smb tools /images/tools --guest
```

Everybody can open the share, without a password. Guests read as the account
`nobody`, so all accounts must be able to read the folder and its files. Use
`--guest` or `--users`, not both.

If Samba refuses unknown users, the command tells you to set
`map to guest = Bad User` in the `[global]` part of `smb.conf`.

## Add an NFS share

```sh
/opt/fog/bin/fog-share add nfs drivers-nfs /images/drivers --network 10.0.5.0/24
```

NFS has no sign-in, so `--network` is required. All NFS computers read as the
account `nobody`, so all accounts must be able to read the folder and its
files.

A Linux computer uses the path, not the name of the share:

```sh
mount -t nfs -o vers=3 <server>:/images/drivers /mnt
```

The NFS server must be installed. The package is `nfs-kernel-server` on Debian
and Ubuntu, and `nfs-utils` on the other distributions. A folder that another
NFS export already shares is refused.

## Names and networks

A share name has 64 characters at most. It holds letters, digits, `.`, `_` and
`-`, and starts with a letter or a digit. Each share needs its own name, also
across SMB and NFS. Samba keeps the names `global`, `homes` and `printers` for
itself.

`--network` takes a network such as `10.0.5.0/24`. An IPv4 network must be `/8`
or smaller. An IPv6 network must be `/7` or smaller.

## List and remove shares

```sh
/opt/fog/bin/fog-share list
/opt/fog/bin/fog-share remove drivers
```

`list` shows each share with its kind, name, folder, access (`read-only` or
`writable`), and who can use it. A share
that is off is in the list too. A marked share shows `(web)`, see
[[#Mark a share for the web page]].

Each share is in one of these states:

| State | A line of `list` ends with | Meaning and what to do |
|---|---|---|
| `on` | no state text | The share is active. |
| `not active` | `(not active: run off, then on)` | The share is in its file, but it is not shared. Run `off`, then `on`. |
| `off` | `(off)` | `off` ended the share and kept its definition. |
| `still shared` | `(still shared: run off again)` | The end of the share is not confirmed, so computers may still be able to read the folder. Run `off` again. |

`list` cannot use a definition that is damaged, or that an account other than
`root` can change. It then shows a warning, still shows the other shares, and
exits with status 1.

`list` also shows folders that this server shares over NFS now, but that no file
has a line for. An earlier removal can have been stopped, or somebody shared
them by hand. To end them all, run `exportfs -ra`.

`remove` ends the share and closes its open connections. It also removes a share
that is off. The folder and its files stay. If a connection can still be open,
the command says so. Then restart Samba.

### List as JSON

```sh
/opt/fog/bin/fog-share list --json
```

`list --json` shows each share with these keys:

| Key | Content |
|---|---|
| `name` | The name of the share |
| `kind` | `smb` or `nfs` |
| `path` | The folder |
| `who` | Who can use the share: `users`, `guest` and `networks` |
| `access` | `read-only` or `writable` |
| `marked` | `true` for a share that is marked for the web page |
| `state` | `on`, `not active`, `off` or `still shared` |
| `rev` | The `rev` of a marked share. `null` for other shares |

## Turn a share off and on

```sh
/opt/fog/bin/fog-share off drivers
/opt/fog/bin/fog-share on drivers
```

`off` ends the share and keeps its definition, so you do not have to type it
again. The definition is a file in `/etc/fog/shares-off`.

`on` shares the folder again with the stored values, including the access, so a
writable share is writable again. It runs every check of `add` again. For
example, it refuses a folder that is gone, that now holds a captured image, or
that is now a link. If the state is `still shared` or `not active`, `on` ends
the old share first. If that fails, `on` fails.

`on` also refuses a folder with a file that has the name of one of FOG's own
image files, such as `image.wim` or `d1p1.img`. The message names the file. If a
user put it there, rename it.

After `on`, each NFS client must mount the share again.

If `off` cannot confirm that the share ended, it exits with an error and the
state is `still shared`. Run `off` again. If the message tells you to restart
Samba or the NFS server, do that. `off` is stricter than `remove`: an open
connection that cannot be closed, or an error in `smb.conf`, also gives
`still shared`. Correct an error in `smb.conf` before you run `off` again.

While a share is off, its name stays in use. `add` refuses that name. Turn the
share on, or remove it first.

## Mark a share for the web page

Add `--web` to `add`:

```sh
/opt/fog/bin/fog-share add smb drivers /images/drivers --users "alice" --web
```

`--web` marks a share for the web page of FOG, so that the page may turn it off
and on, see [[#Turn marked shares on and off in the web interface]]. The web
server does not run the command. The node runs it. To mark a share that exists,
remove it, then add it with `--web`.

A marked share has a `rev`, a random value. `list --json` shows it. With
`--if-rev`, `off` and `on` run only when the share still has that `rev`:

```sh
/opt/fog/bin/fog-share off drivers --if-rev <rev>
/opt/fog/bin/fog-share on drivers --if-rev <rev>
```

With `--if-rev`, the `rev` stays the same. Each `off` and `on` without it gives
the share a new `rev`. `--if-rev` is refused for a share that is not marked.

## Turn marked shares on and off in the web interface

The page of a storage node has a **Shares** tab. It shows the shares that
`root` marked with `--web` on that machine. The tab shows only after the machine
reported a marked share, and only to a user who can see the storage node that
holds the shares.

A node sends the list of its marked shares to the FOG server, and gets back what
you asked for. FOG takes at most 100 marked shares from one machine. It refuses
a longer list as a whole.

One machine can have more than one storage node record. Records with the same
[[1.6/management/web/storage-node#The report key of a node|report key]] or the
same address are one machine, also records that are disabled. The shares are on
the page of one record of the machine. Another record with the same report key
has a **Shares** tab that says so and links to that page. If the FOG server
itself has more than one record, its other records have this tab too.

### What the tab shows

| Column | Content |
|---|---|
| **Name** | The name of the share |
| **Kind** | `SMB` or `NFS` |
| **Access** | **Read-only** or **Writable** |
| **Folder** | The folder that is shared |
| **Who** | **Everybody, without a password** for a guest share, or the users. Also the networks, if the share has them |
| **State** | **On**, **Off**, **Not active** or **Still shared**, or **Waiting for the node**. See [[#List and remove shares]] for the states |
| **Last report** | When the node last sent this share |

If the last report is 10 minutes old or more, the tab shows this warning:
`This node has sent no report for 10 minutes or more. This list can be out of date. Look at FOGScheduler and its log on the node.`

### Turn on and Turn off

Select one or more shares and click **Turn on** or **Turn off** below the list.
A button skips a selected share that already has that state, or already waits
for it. The button is off when that is true for every selected share.

FOG sends one request for each share, and then shows one message. It names each
share that FOG refused, with the reason. While a request waits, you can ask for
the opposite. The node does what you ask at its next report, in about a minute.

Until then, the state is **Waiting for the node**, with who asked and when. A
new request replaces the one that waits. So **Turn off** wins over a **Turn on**
that the node has not started.

A request ends in these cases:

- The share has the state that you asked for.
- The node reports that it could not do it. The reason shows under the state.
- The share got a new `rev`, see [[#Mark a share for the web page]].
- The storage node records of the machine changed.
- A request to turn a share on is 24 hours old. A request to turn a share off
  has no time limit.

FOG records a request only if the share still has the `rev` that the page
showed. Each request is in the [[audit-log|audit log]] with the action
`nodeshare.switch`. The entry names the share, and on or off.

### Who can turn a share on or off

A user needs two permissions:

- `storagenode.view`.
- `nodeshare.switch`. In a role, the area is **Shares of Storage Nodes (turn on
  or off a share that was marked for the web page on the node)**, and the action
  is **Turn on and off**.

The upgrade gives `nodeshare.switch` to no role, not even to a role that holds
every `storagenode` permission. Only a role with full access has it until an
administrator grants it. Grant it with care: **Turn on** opens a folder to the
network. See [[roles|Roles & Permissions]].

The user also needs access to every storage node record of the machine.

A user who can see the tab but cannot switch cannot select a share and gets no
buttons. The tab says why:

| Message | What to do |
|---|---|
| `You do not have permission to turn these shares on or off.` | Grant `nodeshare.switch` to a role of the user. |
| `You cannot turn these shares on or off, because you do not have access to every storage node of this machine.` | Give the user access to every storage node record of the machine. |
| `This node changed since its last report. Wait for the next report.` | The records of the machine are not the ones of the last report. Wait for the node to report again. |

## Firewall and SELinux

The command does not change the firewall or SELinux.

- For SMB, open TCP port `445`.
- For NFS, open port `2049`. NFS version 3 also needs ports `111` and `20048`.
- If SELinux can block Samba, `add` shows a note. For a read-only share, it
  names this setting: `setsebool -P samba_export_all_ro on`. It lets Samba read
  all files.
- For a writable share, the note names `setsebool -P samba_export_all_rw on`. It
  lets Samba write in all folders. For this folder only, you can give it the type
  `samba_share_t` instead. Do not do that in the image store: FOG needs the type
  that is there.

## Limits

- FOG already exports `/images` read-only over NFS to every address. So
  `--network` limits nothing for a folder inside the image store. Such a folder
  must hold no passwords or keys. Keep such files elsewhere.
- A computer mounts an NFS share outside the image store with `vers=3`.
- The storage account of FOG can replace a folder inside the image store with a
  link. The share then follows the link. The files there that `nobody`, or the
  Samba user, can read are then shared. In a writable share, the Samba user can
  also change the files there that its account can change.
- Do not share a folder with snapins. The command does not know a snapin folder
  that is set only in the web interface, for one storage node.
- FOG does not install Samba. The web interface does not add or remove shares.

## What the command writes

| File | Content |
|---|---|
| `/etc/samba/fog-shares.conf` | The SMB shares |
| `/etc/exports.d/fog-shares.exports` | The NFS shares |
| `/etc/samba/smb.conf` | One marked `include` line at the end |
| `/etc/fog/shares-off/<name>.share` | One definition for each share that is off |

Do not edit these files or that line. A definition is used only when `root`
owns it, no other account can write to it, and it is not a link. Before it adds
the line, the command copies `smb.conf` to `smb.conf.fog-share.<date>` in the
same folder. Delete the copy when you do not need it.

The installer does not touch these files, so an update keeps your shares. It
does update the installed command.

## Uninstall

The [[installation/server/uninstall-fog-server|FOG uninstaller]] removes the
shares, including the ones that are off. It deletes the two share files and the
definitions, takes the `include` line out of `smb.conf`, and removes
`/opt/fog/bin/fog-share`. It leaves the dated copies of `smb.conf`, and names them in its
plan.
