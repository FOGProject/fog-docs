---
title: Boot Rescuezilla from the FOG Boot Menu
aliases:
    - Boot Rescuezilla from the FOG Boot Menu
    - Rescuezilla
description: Add Rescuezilla 2.6.2 to the FOG network boot menu with a menu entry, two files on the web server and a read-only NFS share
context_id: boot-rescuezilla
tags:
    - 1_9-changes
    - how-to
    - boot-menu
    - ipxe
---

# Boot Rescuezilla from the FOG Boot Menu

>[!info] Applies to FOG 1.9 and later
>The NFS share uses [[management/server/fog-share|fog-share]], which is new in
>FOG 1.9.

Rescuezilla is a rescue system with a graphical desktop. These steps add
Rescuezilla 2.6.2 to the FOG network boot menu. FOG does not include
Rescuezilla, and does not download it.

>[!warning]
>A rescue system that starts from the menu can write to the disks of the
>computer. Decide who can see the menu entry. See
>[[#Limit who can use the entry]].

## What was tested

A FOG contributor reported these results with Rescuezilla 2.6.2 on FOG 1.9
Beta:

| Client firmware | Result |
|---|---|
| UEFI, Secure Boot off | Works |
| Legacy BIOS | Not confirmed |
| Secure Boot on | Not confirmed |

Without internet access, the desktop appears after about 15 minutes. The wait
is a known fault in Ubuntu,
[Casper bug 2173250](https://bugs.launchpad.net/ubuntu/+source/casper/+bug/2173250).

## What the client needs

| What | Where on the FOG server | How the client reads it |
|---|---|---|
| The `casper` and `.disk` folders of the release | `/srv/fog-media/recovery/rescuezilla-2.6.2-resolute/` | NFS, read-only |
| `vmlinuz` and `initrd.lz` | `/var/www/fog/service/ipxe/recovery/rescuezilla-2.6.2-resolute/` | The web server |

The share folder is outside the image store, for example outside `/images`.
FOG exports the image store to every computer. So a limit on a share inside the
image store has no effect.

Do the steps on the server that the computers boot from, as `root`.

## Copy the files

1. Download the Rescuezilla 2.6.2 AMD64 **Resolute** ISO file from the
   Rescuezilla project.
2. Check the ISO file against the digest that the project publishes.
3. Mount the ISO file. Put the path of your file in place of `<iso-file>`.

   ```sh
   mount -o loop,ro <iso-file> /mnt
   ```

4. Make the share folder.

   ```sh
   mkdir -p /srv/fog-media/recovery/rescuezilla-2.6.2-resolute
   ```

5. Copy the full `casper` and `.disk` folders.

   ```sh
   cp -r /mnt/casper /mnt/.disk /srv/fog-media/recovery/rescuezilla-2.6.2-resolute/
   ```

6. Let all accounts read the files. The NFS share reads them as the account
   `nobody`.

   ```sh
   chmod -R a+rX /srv/fog-media
   ```

7. Unmount the ISO file.

   ```sh
   umount /mnt
   ```

8. Make the web folder.

   ```sh
   mkdir -p /var/www/fog/service/ipxe/recovery/rescuezilla-2.6.2-resolute
   ```

9. Copy the kernel and the initrd to the web folder.

   ```sh
   cp /srv/fog-media/recovery/rescuezilla-2.6.2-resolute/casper/{vmlinuz,initrd.lz} /var/www/fog/service/ipxe/recovery/rescuezilla-2.6.2-resolute/
   ```

10. Let the web server read the web folder.

    ```sh
    chmod -R a+rX /var/www/fog/service/ipxe/recovery
    ```

## After each FOG update, copy the two files again

>[!warning]
>A FOG update deletes the web folder that you made.

Each run of the FOG installer removes the FOG web folder and builds it again.
The installer does not put back a folder that you added under `service/ipxe`.
This applies to a manual update and to an unattended update. The exception is
a run with the `--oldcopy` option, which copies the old web folder back.

The menu entry stays on the menu, but it cannot load its files. The share
folder in `/srv/fog-media` is not changed, and the share stays.

After each update, do steps 8 to 10 of [[#Copy the files]].

## Add the NFS share

1. Make sure that the NFS server and `fog-share` can be used. See
   [[management/server/fog-share#Add an NFS share|Add an NFS share]].
2. Add the share. Put the network of your computers in place of
   `10.0.5.0/24`.

   ```sh
   /opt/fog/bin/fog-share add nfs rescuezilla /srv/fog-media/recovery/rescuezilla-2.6.2-resolute --network 10.0.5.0/24
   ```

3. If a firewall runs on the server, open the NFS ports. See
   [[management/server/fog-share#Firewall and SELinux|Firewall and SELinux]].

## Add the menu entry

1. In the sidebar, open **iPXE Menu**.
2. Create a menu item.
3. In **Menu Name**, type `rescuezilla`.
4. In **Menu Description**, type `Rescuezilla 2.6.2`.
5. Put this text in **Menu Parameters**:

   ```ipxe
   set rz-release rescuezilla-2.6.2-resolute
   set rz-web ${boot-url}/service/ipxe/recovery/${rz-release}
   set rz-nfs ${fog-ip}:/srv/fog-media/recovery/${rz-release}
   kernel ${rz-web}/vmlinuz initrd=initrd.lz boot=casper netboot=nfs nfsroot=${rz-nfs} ip=dhcp nopersistent noprompt -- || goto rz_3849_error
   initrd --name initrd.lz ${rz-web}/initrd.lz || goto rz_3849_error
   boot || goto rz_3849_error
   :rz_3849_error
   echo Rescuezilla boot failed
   exit 1
   ```

6. In **Show with**, select who sees the entry.
7. Click **Create**.

## Limit who can use the entry

The entry can go on a submenu, with your other tools. See
[[kb/customization/ipxe#Submenus|Submenus]].

To limit the menu entry, use one or more of these:

- **Show with** selects the hosts that see the entry.
- A [[kb/customization/ipxe#Menu passwords|menu password]] asks for a password
  before the entry runs. It needs HTTPS boot.
- [[kb/customization/ipxe#Menu items for one network|Networks]] shows the entry
  on the selected networks only.

These limits protect the menu entry, not the files. A computer on your network
can download `vmlinuz` and `initrd.lz` without the menu. A computer in the
network of the share can read the share.

## More than one server

`${fog-ip}` and `${boot-url}` hold the address of the **Web Host** setting of
the FOG server (`FOG_WEB_HOST`). The entry loads the files from that server.

To use a copy of the files on another server, such as the storage node of a
site:

1. Copy the files and add the share on that server.
2. Make a menu item for that site.
3. In the `set rz-web` line, replace `${boot-url}` with the web address of
   that server.
4. In the `set rz-nfs` line, replace `${fog-ip}` with the address of that
   server.

`fog-share` does not copy files between servers.
