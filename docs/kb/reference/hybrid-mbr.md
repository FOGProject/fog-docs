---
title: Hybrid MBR disks (Boot Camp, isohybrid)
aliases:
    - Hybrid MBR disks (Boot Camp, isohybrid)
    - Hybrid MBR
    - GPT-HYBRID
description: How FOS captures and deploys a GPT disk whose MBR also lists GPT partitions, and what it never changes on the source disk
context_id: hybrid-mbr
tags:
    - imaging
    - disks
    - gpt
    - fos
    - reference
---

# Hybrid MBR disks (Boot Camp, isohybrid)

A hybrid MBR disk is a GPT disk whose MBR also lists up to three GPT
partitions. A BIOS boot needs those MBR entries. Boot Camp Windows installs
and isohybrid USB images use this layout.

FOS captures and deploys such a disk. A healthy hybrid MBR disk passes
`sgdisk -v`, so FOS never repairs it.

## Requirements

- FOS from the release that includes fos#283 (shown as Latest on the FOS
  releases page).
- No FOG server change is needed to capture a hybrid MBR disk. The server does
  not store the partition table type.
- To stop the automatic repair of a damaged source disk, use the setting
  `FOG_CAPTURE_AUTO_REPAIR` (FOG 1.9 and later). See
  [[#Automatic repair of a damaged source disk]].

## What FOS does on capture

- FOS saves the GPT as it does for any GPT disk.
- FOS records the hybrid entries in the image file `d<N>.hybrid`.
- The `d<N>.mbr` file of the image holds a protective MBR. The hybrid MBR lives only in `d<N>.hybrid`.
- FOS does not repair a healthy hybrid MBR disk. The disk passes `sgdisk -v`.

A resizable capture changes the source disk for a short time:

- FOS makes the source MBR protective for the capture.
- FOS puts the original 64 bytes back at the end of the capture, or on any FOS error.
- If the put-back fails, FOS prints the 64 bytes to write at offset 446 of the disk.

> [!warning]
> A power loss or a hard reset during a resizable capture leaves the source
> MBR protective. The disk then boots only through UEFI. To recover, use the
> `h` option (make hybrid MBR) in the recovery menu of `gdisk`. Select the GPT
> partitions that `d<N>.hybrid` lists. You can also capture the disk again. A FOS
> later than `20261229-135903` then puts the original 64 bytes back at the end. See
> [[capture-failed-do-not-turn-off|A Capture Failed — Do Not Turn Off the PC Yet]].

The Multiple Partition Image image types do not shrink the disk. They only read the source disk.

## Automatic repair of a damaged source disk

A capture checks the source disk with `sgdisk -v`. If the check fails, FOS runs
`fixparts` on the source disk by default. This repair changes the source disk.

For each repair, FOS sends this warning to the Task Log. `<disk>` is the disk
name. `<reason>` is `sgdisk -v failed`, or `MBR with leftover GPT data` for a
GPT-MBR disk.

```
FOS repaired the partition table on <disk> with fixparts before the capture (<reason>). The source disk was changed. Set captureautorepair=0 to stop the capture instead.
```

- FOS repairs a GPT-MBR disk once and checks it once more. If it is still
  GPT-MBR, the capture stops with the GPT-MBR message.
- A damaged GPT disk: `fixparts` exits without a change. The capture stops with
  "Could not fix partition layout".

To stop the repair, clear **FOG Configuration → FOG Settings → General
Settings → FOG_CAPTURE_AUTO_REPAIR** (FOG 1.9 and later; the default is on).
The server then sends `captureautorepair=0` on capture tasks. FOS does not
change the disk and stops the capture with the messages in
[[hybrid-mbr-capture-errors|Capture stops - GPT-HYBRID or a failed partition table check]].
An older FOG server sends nothing, so FOS repairs. On an older FOS the setting
has no effect.

## What FOS does on deploy

- FOS restores and resizes the GPT as it does for any GPT image.
- FOS rebuilds the hybrid MBR with `sgdisk --hybrid` from `d<N>.hybrid`.
- FOS restores the type and the boot flag of each entry.

## What FOS does not keep

- More than three hybrid entries. The MBR holds at most three.
- An entry that matches no GPT partition. FOS matches an entry by its start and size.
- The position of the EE (protective) entry. FOS puts it first or last.

## Older FOS and older images

- An older FOS ignores the `d<N>.hybrid` file and deploys the image as plain GPT.
- An image captured by an older FOS has no `d<N>.hybrid` file, so it deploys as before. Recapture it to keep the hybrid MBR.

## Changes in behavior

- A capture whose source disk fails `sgdisk -v` runs `fixparts` on the disk by default, as before. FOS now sends a warning to the Task Log for each repair.
- With the setting `FOG_CAPTURE_AUTO_REPAIR` off, the same disk stops the capture. See [[hybrid-mbr-capture-errors|Capture stops - GPT-HYBRID or a failed partition table check]].
- "Skipping partition restore (MBR Only)" now prints only on an MBR-only deploy.

## Warnings you can see

FOS prints these warnings during a capture. `$disk` stands for the disk name, for example `/dev/sda`.

| Warning | Meaning |
|---|---|
| `MBR entry N (type 0xTT, start S, size Z) on $disk matches no GPT partition. It is not recreated on deploy.` | The entry has no GPT partition with the same start and size. FOS leaves it out. |
| `MBR entry N (type 0xTT, start S, size Z) on $disk lists GPT partition M again. Only the first entry is recorded.` | Two MBR entries match one GPT partition. FOS records the first one. |
| `MBR entry N (type 0xTT, start S, size Z) on $disk is a fourth hybrid partition. It is not recreated on deploy.` | The MBR can hold only three hybrid entries. |
| `The EE entry of the MBR of $disk is in slot N, between other entries. A deploy recreates it first, not in that slot.` | FOS normalizes the EE position. The text says `first` or `last`. |
| `The MBR of $disk lists no partition that matches a GPT partition. The image deploys as plain GPT.` | FOS writes no `d<N>.hybrid` file. |
| `FOS repaired the partition table on <disk> with fixparts before the capture (<reason>). The source disk was changed. Set captureautorepair=0 to stop the capture instead.` | FOS ran `fixparts` on the source disk. This warning goes to the Task Log. |
| `The hybrid MBR on $disk could not be restored after the capture. The image is complete.` | A resizable capture could not put the source MBR back. Use the 64 bytes that FOS prints, or `gdisk` option `h`. |
