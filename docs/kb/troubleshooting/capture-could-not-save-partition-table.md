---
title: Capture Stops — Could Not Save the Partition Table or the Boot Loader
aliases:
    - Could not save the partition table
    - Could not save the boot loader
    - Check the free space and the permissions of the image folder
description: Why a capture stops when FOS cannot write the small files of the image, and what to check on the FOG server
context_id: capture-could-not-save-partition-table
tags:
    - troubleshooting
    - capture
    - storage
    - fos
---

# Capture Stops — Could Not Save the Partition Table or the Boot Loader

>[!info] This page describes FOS Latest from TODO-RELEASE
>A FOS older than TODO-RELEASE does not stop here, so an image can be incomplete
>without an error.

## Symptom

A capture stops with a message like one of these:

```text
Could not save the partition table of /dev/sda to /images/<MAC address>/d1.partitions. Check the free space and the permissions of the image folder.
Could not save the boot loader of /dev/sda to /images/<MAC address>/d1.mbr. Check the free space and the permissions of the image folder.
```

![[capture-table-not-saved.png|The FOS error: Could not save the partition table]]

The first part can also name `the GPT`, `the GRUB marker`, `the protective MBR` or
`the smaller partition table`.

## Cause

FOS could not write a small file of the image completely. Without this file, the
image does not deploy correctly. Often the image store is full, or FOS cannot write
to the folder.

## Fix

The folder `/images/<MAC address>` on the FOS screen is `/images/dev/<MAC address>`
on the storage node, when the image store is `/images`.

1. Leave the PC on until it says `Computer will reboot in 1 minute`. See
   [[capture-failed-do-not-turn-off|A Capture Failed — Do Not Turn Off the PC Yet]].
2. On the storage node, check the free space:

    ```bash
    df -h /images /images/dev
    ```

    Delete images that you do not need, or make the store larger.
3. Check the owner and the permissions of the folders:

    ```bash
    ls -ld /images /images/dev
    ```

4. Start the capture again.

## A similar message that does not stop the capture

```text
 * Could not read all of the boot loader of /dev/sda, so the image does not have all of it. Check this disk.
```

Here the disk of the PC has a read error, not the image store. Check the disk
before you use the image.
