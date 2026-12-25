---
title: Share a Folder with SMB or NFS
aliases:
    - Share a Folder with SMB or NFS
    - fog-share.sh
description: Share one folder of a FOG server or storage node read-only with Windows and Linux computers, with the fog-share command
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

`fog-share` shares one folder of a FOG server or storage node. The share
is always read-only. Computers on the network can read the files, but they
cannot change them.

There are two kinds of share:

- **SMB** is Windows file sharing. CIFS is the old name of SMB. The Samba
  software provides SMB on Linux.
- **NFS** is the usual file sharing between Linux computers.

Run the command as `root`. The installed command is `/opt/fog/bin/fog-share`.
The installer copies it there on a master server and on a storage node, from
`bin/fog-share.sh` in the FOG source. It works only on a computer where FOG is
installed. It has no web page.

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

## Add an SMB share with users

```sh
/opt/fog/bin/fog-share add smb drivers /images/drivers --users "alice,@helpdesk"
```

- `drivers` is the name of the share. `/images/drivers` is the folder.
- `--users` lists who can open the share. Separate the items with commas. A
  name with `@` in front is a group. Write a user of a Windows domain as
  `DOMAIN\name`. `root` is refused.
- `--network` is optional. With it, only computers in that network can open the
  share. Repeat it for more networks.

A Windows computer opens the share as `\\<server>\drivers`.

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

`list` shows each share with its kind, name, folder, and who can use it. A share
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

`on` shares the folder again with the stored values. It runs every check of
`add` again. For example, it refuses a folder that is gone, that now holds a
captured image, or that is now a link. If the state is `still shared` or
`not active`, `on` ends the old share first. If that fails, `on` fails.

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
and on. The mark alone adds nothing to the web interface: FOG has no web page
for shares, and the web server cannot run the command. To mark a share that
exists, remove it, then add it with `--web`.

A marked share has a `rev`, a random value. `list --json` shows it. With
`--if-rev`, `off` and `on` run only when the share still has that `rev`:

```sh
/opt/fog/bin/fog-share off drivers --if-rev <rev>
/opt/fog/bin/fog-share on drivers --if-rev <rev>
```

With `--if-rev`, the `rev` stays the same. Each `off` and `on` without it gives
the share a new `rev`. `--if-rev` is refused for a share that is not marked.

## Firewall and SELinux

The command does not change the firewall or SELinux.

- For SMB, open TCP port `445`.
- For NFS, open port `2049`. NFS version 3 also needs ports `111` and `20048`.
- If SELinux blocks Samba, the command shows you this setting:
  `setsebool -P samba_export_all_ro on`. It lets Samba read all files.

## Limits

- FOG already exports `/images` read-only over NFS to every address. So
  `--network` limits nothing for a folder inside the image store. Such a folder
  must hold no passwords or keys. Keep such files elsewhere.
- A computer mounts an NFS share outside the image store with `vers=3`.
- The storage account of FOG can replace a folder inside the image store with a
  link. The share then follows the link. The files there that `nobody`, or the
  Samba user, can read are then shared.
- Do not share a folder with snapins. The command does not know a snapin folder
  that is set only in the web interface, for one storage node.
- FOG does not install Samba, and it has no web page for shares.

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
