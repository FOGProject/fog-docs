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

Without internet access, the desktop appeared after about 15 minutes in the
test. The time can be different on your network. The wait is a known fault in
Ubuntu,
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
`/var/www/fog` is the web folder in these examples. Use the web folder of your
server if it is a different one.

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
   chmod a+rx /srv/fog-media /srv/fog-media/recovery
   chmod -R a+rX /srv/fog-media/recovery/rescuezilla-2.6.2-resolute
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
   cd /srv/fog-media/recovery/rescuezilla-2.6.2-resolute/casper
   cp vmlinuz initrd.lz /var/www/fog/service/ipxe/recovery/rescuezilla-2.6.2-resolute/
   ```

10. Let the web server read the web folder.

    ```sh
    chmod -R a+rX /var/www/fog/service/ipxe/recovery
    ```

11. Open this address in a web browser. Put the address of your server in place
    of `<server>`. The download of the file must start.

    ```
    http://<server>/fog/service/ipxe/recovery/rescuezilla-2.6.2-resolute/vmlinuz
    ```

## After a FOG update

FOG 1.9.0 keeps the web folder through an update. You do nothing.

A 1.9 Beta from before December 30, 2026 deletes the web folder at each update. The menu entry stays on the
menu, but it cannot load its files. The share in `/srv/fog-media` is not
changed. Do steps 8 to 10 of [[#Copy the files]] again after such an update.

FOG cannot keep the web folder when the disk is almost full. See
[[management/server/supported-customizations#Folders in service/ipxe|Folders in service/ipxe]].

## Add the NFS share

1. Make sure that the NFS server and `fog-share` can be used. See
   [[management/server/fog-share#Add an NFS share|Add an NFS share]].
2. Add the share. Put the network of your computers in place of
   `10.0.5.0/24`.

   ```sh
   /opt/fog/bin/fog-share add nfs rescuezilla /srv/fog-media/recovery/rescuezilla-2.6.2-resolute --network 10.0.5.0/24
   ```

3. Look at all NFS shares of the server.

   ```sh
   exportfs -v
   ```

   The NFS ports are the same for every share. So a computer that can reach the
   ports can also reach the image store and the capture folder, which FOG
   shares with every computer.
4. If a firewall runs on the server, open the NFS ports only for the networks
   that may reach all these shares. See
   [[management/server/fog-share#Firewall and SELinux|Firewall and SELinux]].

## Add the menu entry

>[!warning] The NFS address must be a number
>`nfsroot=` needs an IPv4 address, such as `10.0.5.10`. With a name, such as
>`fog.example.com`, Rescuezilla stops with
>`nfsmount: can't parse IP address`.
>
>`${fog-ip}` holds the value of the FOG setting **Web Host**
>(`FOG_WEB_HOST`). If that value is a name, put the IPv4 address of the server
>in place of `${fog-ip}` in the text below.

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

The entry shows on the boot menu of the computer:

![[fog-rescuezilla-262-ipxe-menu.png]]

After the start, Rescuezilla shows its first window:

![[fog-rescuezilla-262-live-window.png]]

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
4. In the `set rz-nfs` line, replace `${fog-ip}` with the IPv4 address of that
   server.

`fog-share` does not copy files between servers. A
[[management/web/storage-sync#Add a custom item|custom sync item]] copies a
folder between storage nodes, but only a folder inside the image store. To use
it, put a copy of the media folder there, for example in `/images/recovery`.
After each sync, copy the folder from there to `/srv/fog-media` on each server.
A sync does not copy the two files of the web server.

To start at a site without a connection to the FOG server, the site also needs
its own DHCP server and its own boot menu.
