---
title: Make a boot report
aliases:
    - Make a boot report
    - FOS boot report
    - Boot diagnostics
description: Start FOS in report mode and save the kernel log and hardware list of a computer to a USB drive
context_id: fos-boot-report
tags:
    - fos
    - troubleshooting
    - how-to
---

# Make a boot report

A boot report is one text file about how a computer started FOS: the kernel
log, the PCI and USB devices, the network cards, the disks and the text on the
screen. Use it when FOS starts on a computer but something does not work, for
example a network card or a disk that is not found. It needs no network and no
answer from the FOG server.

>[!note]
>This needs a FOS release from January 2027 or later. An older FOS does not know
>`mode=bootdiag`.

## Add the menu entry

1. Open **iPXE Menu → Create New iPXE Menu**. See [[kb/customization/ipxe|iPXE menu items]].
2. Enter a name such as `fog.bootreport` and a description such as `Boot report`.
3. Put this text in the parameters:

    ```
    kernel ${boot-url}/service/ipxe/bzImage initrd=init.xz loglevel=7 mode=bootdiag web=${boot-url}/ mac=${net0/mac}
    imgfetch --name init.xz ${boot-url}/service/ipxe/init.xz
    boot
    ```

4. Set **Show with** to **All Hosts**, and save.

The entry is for a 64-bit PC. Remove it when you no longer need it.

## Make the report

1. Start the computer from the network and select the entry.
2. Wait for the menu. FOS tries the network once first, so this can take a
   minute.
3. Connect a USB drive with a FAT, exFAT, NTFS or ext file system.
4. Select **Save it to a USB drive**, then the drive.

Look at the model and the size before you select a drive. An internal disk that
is connected through USB is in the list too. FOS only adds a new file. It never
formats the drive and never overwrites a file.

When Windows did not close an NTFS drive, FOS does not write to it and says so.
Eject the drive in Windows, or use another one.

## Before you share the report

FOS hides these in the file:

- the values on the kernel line that are not on a short list of harmless names
- serial numbers, disk IDs and the system UUID
- the last three bytes of each MAC address
- IP addresses, the host name and the name of the FOG server

It cannot know every form that a private value can have. Read the file before
you post it in public.
