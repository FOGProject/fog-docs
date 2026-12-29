---
title: RAID and Imaging
aliases:
    - RAID and Imaging
    - RAID
    - Intel RST
    - Intel VMD
    - RAID On
    - mdraid
description: How FOS handles Intel firmware RAID (BIOS "RAID On", RST, VMD), Linux software RAID, and hardware RAID, and when you need the mdraid kernel argument
context_id: raid-imaging
tags:
    - imaging
    - raid
    - fos
    - reference
---

# RAID and Imaging

FOS images the disk that the Linux kernel shows it. A RAID setup changes what
the kernel shows. This page tells you what FOS does for each kind of RAID, and
when you must set the `mdraid` kernel argument.

## Summary

| Storage setup | What FOS does | Kernel argument |
|---|---|---|
| AHCI, or plain NVMe | Images the disk. | None |
| BIOS "RAID On" (Intel VMD) with one SSD and no RAID volume | The VMD driver shows a normal `/dev/nvme0n1`. FOS images it. | None |
| BIOS "RAID On" on a 10th-gen or older Intel chipset (remapped NVMe) | The remap driver shows the SSD as a normal `/dev/nvme0n1`. FOS images it. | None |
| BIOS "RAID On" with an Intel RST RAID volume (IMSM) | Assembles the volume by itself and images the volume, for example `/dev/md126`. | None |
| Linux software RAID (mdadm native metadata) | Images the member disks or partitions one at a time. | `mdraid=true` to assemble and image the array |
| Hardware RAID controller (Dell PERC, HPE Smart Array, LSI) | The controller shows one logical disk. FOS images it. | None |

## Intel firmware RAID ("RAID On")

Many Dell, HP, and Lenovo machines ship with the BIOS storage mode set to
**RAID On**. On 11th-gen Intel chipsets and later, that mode turns on Intel
VMD. With one SSD and no RAID volume, nothing special happens: FOS sees a
normal NVMe disk. 10th-gen and older chipsets use NVMe remapping instead. See
[[#Remapped NVMe on 10th-gen and older chipsets]].

When you create a RAID volume in the BIOS RAID utility, the disks carry Intel
metadata (IMSM). The BIOS boots the volume, not a single disk. FOS now
assembles that volume at boot, with no kernel argument. This works for a host
that is not registered, because the check runs inside FOS.

FOS assembles an Intel volume only when both of these are true:

- The machine reports Intel RAID support. A machine switched to AHCI with old
  RAID metadata on its disks is not assembled.
- Every member disk is present and healthy.

FOS never images a single member disk of an Intel volume.

> [!note]
> **FOS version.** This applies to FOS builds that include fogproject#2269.
> Older builds image the member disks unless you set `mdraid=true`.

### A degraded or incomplete volume

When a member disk is missing or failed, FOS does not start the volume. A
capture or a deploy then stops with this message, even when the machine has
another disk or a USB stick:

```
These disks are members of a RAID array that is not running: /dev/nvme0n1 /dev/nvme1n1
   Repair the array in the BIOS RAID utility, or add the kernel argument mdraid=false to image the disks one at a time.
```

Registration, inventory, and wipe tasks still run.

To fix it, repair the volume in the BIOS RAID utility. Or, if you want to
image the disks one at a time, add `mdraid=false` to the host's kernel
arguments.

### The deploy stops because mdmon is not running

Linux writes to an Intel volume with redundancy (RAID1, RAID5 or RAID10) with
the help of a program named `mdmon`. Just before a deploy writes to the volume,
FOS checks that `mdmon` runs for it. If it does not, the deploy stops:

```
Cannot deploy to Intel IMSM RAID volume /dev/md126: mdmon is not running for container /dev/md127. Imaging has not written to the target. Restart FOS and check the RAID assembly before retrying.
```

Restart the computer and start the task again. If the message comes back, start
a **Debug** task and run `cat /proc/mdstat` and `mdadm --detail /dev/md126`.
Check the volume in the BIOS RAID utility too.

A RAID0 volume has no copy to repair and needs no `mdmon`, so FOS does not
check it.

### Remapped NVMe on 10th-gen and older chipsets

On Intel chipsets before 11th gen, for example the Comet Lake chipset in a
Dell Precision 3640, "RAID On" hides each NVMe SSD inside the SATA
controller. The standard Linux kernel cannot see a hidden SSD. It logs this
line instead:

```
ahci 0000:00:17.0: Found 1 remapped NVMe devices.
```

The FOS kernel includes a driver for this. The driver shows each hidden SSD
as a normal NVMe disk, and FOS images it with no kernel argument. In
`lspci`, the SSD appears on PCI domain `10000`, as `Intel Corporation Device
[8086:0000]`.

Two limits apply:

- The SSD shares one interrupt with the SATA controller. A deploy can be
  slower than the same deploy in AHCI mode.
- The driver does not come from the standard Linux kernel. If a machine does
  not boot FOS with it, set the BIOS storage mode to AHCI.

When FOS finds no disk and the Intel storage controller is in RAID mode, the
error names the controller and tells you to set the BIOS to AHCI. See
[[no-disk-intel-raid-mode|FOS finds no disk on an Intel machine in RAID mode]].

> [!note]
> **FOS version.** The remap driver is in FOS kernels built after 2026-12-01
> (fogproject#2269). An older kernel cannot see a remapped SSD. Set the BIOS
> storage mode to AHCI instead.

### Windows needs the Intel driver

FOS can image a "RAID On" machine whether or not Windows can boot it. A
Windows image without the Intel RST/VMD storage driver stops at boot with
`INACCESSIBLE_BOOT_DEVICE`. Put the driver in the image before you capture
it, or set the BIOS to AHCI on the reference machine and on every target.

### Linux installed on an Intel RAID volume

A deploy keeps the filesystem, partition, swap, and LVM UUIDs, so an
`fstab` that mounts by UUID still works. The RAID array's own UUID is
different on every machine, because each machine's BIOS created its own
array. If the image's `/etc/mdadm.conf` names the source array with an
`ARRAY ... UUID=` line, the initramfs on the target can fail to start the
array, and the machine does not boot. Before you capture, remove the `ARRAY`
lines from `/etc/mdadm.conf` and rebuild the initramfs. Then the initramfs
assembles the array it finds.

## The RAID state line

Before a capture, before a deploy and after a deploy, FOS prints one line for
each RAID volume that it images:

```
 * RAID before deployment for /dev/md126: synchronizing (resync) 25%
```

| State | Meaning |
|---|---|
| `clean` | The member disks agree. |
| `dirty` | A write or a synchronization is not finished. |
| `synchronizing` | The volume copies or checks its data now. The percentage shows when Linux gives one. |
| `unknown` | Linux gave no state. |

The line stops nothing. A capture or a deploy during a synchronization works,
but it can be slower.

After a deploy, FOS also warns when a member disk is missing or failed:

```
 * WARNING: RAID array /dev/md126 is degraded after deployment (1 missing or failed members).
```

The deploy still finishes as a success, because the image is on the volume.
Replace the failed disk, and let the volume synchronize. In a **Debug** task,
the lines are in `/tmp/fog-raid.log` too, until the computer restarts.

> [!note]
> **FOS version.** The `mdmon` check and the state line are in the FOS
> release `20261229-202932` and later (fogproject#4343).

## The mdraid kernel argument

Set it in **Host Kernel Arguments** on the host, or in the group.

| Value | Effect |
|---|---|
| not set | Intel firmware RAID volumes assemble. Linux software RAID does not. |
| `mdraid=true` | Every RAID array assembles, Linux software RAID included. |
| `mdraid=false` | No array assembles. FOS images the member disks one at a time. |

Do not put `mdraid=true` in the global FOG kernel arguments. It applies to
every machine that boots, and it assembles Linux software RAID that you may
want to image by partition.

When an array is running, FOS never chooses one of its member disks as the
imaging target. It chooses the array, for example `/dev/md126`. To choose
the disk yourself, set **Host Primary Disk**.
