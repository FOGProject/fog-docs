---
title: Share a Folder with SMB or NFS
aliases:
    - Share a Folder with SMB or NFS
    - fog-share.sh
description: Share one folder of a FOG server or storage node read-only with Windows and Linux computers, with bin/fog-share.sh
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

`bin/fog-share.sh` shares one folder of a FOG server or storage node. The share
is always read-only. Computers on the network can read the files, but they
cannot change them.

There are two kinds of share:

- **SMB** is Windows file sharing. CIFS is the old name of SMB. The Samba
  software provides SMB on Linux.
- **NFS** is the usual file sharing between Linux computers.

Run the command as `root`, from the `bin` folder of your FOG source folder. It
works only on a computer where FOG is installed. It has no web page.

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
   cd /root/fogproject/bin
   ./fog-share.sh add smb tools /images/tools --guest --network 10.0.5.0/24
   ```

   Use the path of your FOG source folder, and the network of that site.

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
./fog-share.sh add smb drivers /images/drivers --users "alice,@helpdesk"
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
./fog-share.sh add smb tools /images/tools --guest
```

Everybody can open the share, without a password. Guests read as the account
`nobody`, so all accounts must be able to read the folder and its files. Use
`--guest` or `--users`, not both.

If Samba refuses unknown users, the command tells you to set
`map to guest = Bad User` in the `[global]` part of `smb.conf`.

## Add an NFS share

```sh
./fog-share.sh add nfs drivers-nfs /images/drivers --network 10.0.5.0/24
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
./fog-share.sh list
./fog-share.sh remove drivers
```

`list` shows each share with its kind, name, folder, and who can use it. If a
line ends with `(not active: run remove, then add)`, do that.

`list` also shows folders that this server shares over NFS now, but that no file
has a line for. An earlier removal can have been stopped, or somebody shared
them by hand. To end them all, run `exportfs -ra`.

`remove` ends the share and closes its open connections. The folder and its
files stay. If a connection can still be open, the command says so. Then restart
Samba.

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

Do not edit these files or that line. Before it adds the line, the command
copies `smb.conf` to `smb.conf.fog-share.<date>` in the same folder. Delete the
copy when you do not need it.

The installer does not touch these files, so an update keeps your shares.

## Uninstall

The [[installation/server/uninstall-fog-server|FOG uninstaller]] removes the
shares. It deletes the two share files and takes the `include` line out of
`smb.conf`. It leaves the dated copies of `smb.conf`, and names them in its
plan.
