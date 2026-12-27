---
title: Capture and Deploy a Linux Computer
aliases:
    - Capture and Deploy a Linux Computer
    - Capture Linux
    - Prepare a Linux computer for capture
    - Linux imaging
description: What to do before you capture a Linux computer with FOG, which disk layouts need care, and how to give each clone its own machine ID, SSH host keys and host name
context_id: capture-linux
tags:
    - how-to
    - imaging
    - linux
    - capture
    - deploy
    - lvm
    - btrfs
    - xfs
    - luks
---

# Capture and Deploy a Linux Computer

FOG captures and deploys Linux disks. This page lists what can go wrong, how to
check for it, and what to do. Read it together with
[[capture-an-image|Capture an Image]] and [[deploy-an-image|Deploy an Image]].

Run the commands on the Linux computer, in a terminal. Replace `/dev/sda` with
the name of your disk. `lsblk` lists the disks.

>[!info] How we know
>Most of this page was tested on disk image files with the tools that FOS uses.
>A line that says **from the code** was read in the FOS code and not tested.

## Check these first

| Your computer | What can happen | Section |
|---|---|---|
| Lost power, or was forced off | Files in the image are wrong, with no error | [Shut Linux down cleanly](#shut-linux-down-cleanly) |
| Is hibernated | The files on the source computer can be damaged | [Never capture a hibernated Linux](#never-capture-a-hibernated-linux) |
| Has a disk without partitions, and you use the *All Disks* image type | A deploy can overwrite the wrong disk | [All Disks image type](#all-disks-a-disk-without-partitions) |
| Has btrfs on two or more devices | The image cannot be restored | [btrfs](#btrfs-on-two-or-more-devices) |
| Is encrypted with LUKS | Large image, and the same key on every clone | [LUKS](#encrypted-disks-luks) |
| Has an LVM snapshot | The capture stops | [LVM](#lvm-snapshots) |
| Has logical partitions, and the new disk is smaller | Partitions are missing after the deploy | [Logical partitions](#logical-partitions-and-a-smaller-disk) |
| Has its first partition at sector 63 or 8 | The clone does not start | [Sector 63](#first-partition-at-sector-63) |

## Before the capture

### Shut Linux down cleanly

>[!warning] Do not capture after a power cut or a forced power-off
>**The image can hold wrong file contents, and FOG shows no error.** Start
>Linux once, let it start completely, and shut it down. Then capture.

Linux writes some changes to a journal first, and to their final place later. A
clean shutdown finishes this work. After a power cut, the work is still open.
Linux finishes it at the next start.

FOS does not always finish that work before it copies the disk:

| File system | *Single Disk - Resizable* | *Multiple Partition Image* types |
|---|---|---|
| ext2, ext3, ext4 | FOS checks and repairs the file system first | Copied as it is. In our test, a file on the clone had wrong contents, and the file system check found no error |
| XFS | Copied as it is (from the code) | Copied as it is (from the code) |
| btrfs | FOS mounts it first, which finishes the open work (from the code) | Copied as it is (from the code) |

XFS is the default on Red Hat Enterprise Linux, Rocky Linux and AlmaLinux.

**Shut down** with the normal menu, or with
[`systemctl poweroff`](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html#poweroff):

```bash
sudo systemctl poweroff
```

A normal restart into the capture task is also clean. Do not hold the power
button. Do not pull the plug.

**Check** how Linux stopped the last time. Start Linux and run:

```bash
sudo journalctl -b -1 | grep "Reached target" | grep -iE "power.?off|reboot"
```

- A line such as `Reached target poweroff.target - System Power Off` means that
  the last stop was clean.
- No line means that the last stop was not clean, or that this computer does not
  keep old logs.

In both cases, Linux has now started and finished the open work. Shut it down
cleanly, and then capture.

An image that you captured after a power cut stays wrong. Capture a new one.

### Never capture a hibernated Linux

>[!warning] A capture can damage the files on the source computer
>FOS does not see that a Linux computer is hibernated, and it shows no message.
>**Start Linux, and then shut it down. Do not hibernate it.**

A hibernated Linux keeps its memory on the disk. That memory still describes the
files as they were. The *Single Disk - Resizable* type changes the file system
during the capture. At the next start, the old memory no longer matches the disk.
The Linux kernel documentation
[warns about data loss](https://docs.kernel.org/power/swsusp.html) when anything
on the disk changes during hibernation.

We tested that FOS moves file data in this case. We did not test the start after
it.

The *Multiple Partition Image* types do not resize the source. But the image
still holds the hibernated memory of the source computer. Do not use such an
image.

**Check** in one of these ways:

- Start Linux. If your open programs come back, it was hibernated. Shut it down
  with `sudo systemctl poweroff`.
- Or look at the swap partition without a start. Boot the computer into a debug
  capture task, and run this with the name of your swap partition:

    ```bash
    blkid -p -o value -s TYPE /dev/sda3
    ```

    `swsuspend` means that Linux is hibernated. `swap` means that this partition
    holds no hibernated Linux.

The second check does not work when Linux hibernates to a swap **file**. If you
are not sure, start Linux and shut it down.

## Disk layouts that need care

### All Disks: a disk without partitions

This section is about the image type *Multiple Partition Image - All Disks (Not
Resizable)*.

>[!danger] Data loss: a deploy can overwrite the wrong disk
>FOS skips a disk that has no partitions, and it does not tell you. The disk
>numbers in the image then no longer match the computer. **The deploy can erase
>or overwrite a disk that is not in the image.**

Disks without partitions are:

- a whole disk that is used for LVM
- a file system, such as btrfs, that was made on the whole disk
- a disk of a database that uses the whole disk
- a ZFS disk, if ZFS was put on it without partitions
- an empty disk

**Example.** A server has three disks of the same size. `sda` holds Linux, `sdb`
is a whole-disk LVM disk with your data, and `sdc` holds more partitions.

- The capture saves `sda` as disk 1 and `sdc` as disk 2. It says nothing about
  `sdb`.
- The deploy cannot tell the disks apart by size. It uses their order. So disk 2
  goes to `sdb`, your data disk.
- FOS writes the partition table of disk 2 over the start of `sdb`. It then
  erases the partition table of `sdc`, finds no disk 3 in the image, and stops
  with an error.

At a deploy, FOS compares the size of each disk with the sizes in the image. It
uses the order of the disks when a size does not match **exactly one** disk. This
happens when disks have the same size. It also happens when the new computer has
disks of other sizes. FOS then shows this line and continues:

```text
WARNING: Could not uniquely match disk for expected size 107374182400 (found 3 exact matches). Falling back to enumeration order.
```

**Check** for such disks:

```bash
lsblk -o NAME,SIZE,TYPE,FSTYPE
```

Look at each line with the type `disk`. A disk with no `part` lines below it is
not captured.

**What to do:**

- Disconnect these disks before the capture **and** before each deploy to a
  computer that has such a disk. Shut the computer down first.
- Or use *Single Disk - Resizable* or *Multiple Partition Image - Single Disk*.
  These types write to one disk only. When the computer has more than one disk,
  set **Host Primary Disk** on the **General** tab of the host, so that FOS uses
  the correct one.
- Back up the data disks in another way. FOG does not save them.

### btrfs on two or more devices

FOS copies each partition alone. It does not know that several partitions are one
btrfs file system.

>[!warning] The capture succeeds, but the image cannot be restored
>You see the problem only at the deploy. Do not erase the source computer
>because the capture was successful.

The deploy stops with a message like this, even on a partition of the same size:

```text
Target partition size(630 MB) is smaller than source(1259 MB)
```

**Check:**

```bash
sudo btrfs filesystem show
```

`Total devices 1` is safe. `Total devices 2` or more is not.

**What to do:** no FOG image type saves such a file system correctly today. Keep
Linux on a btrfs with one device, and image that disk. Put the data on another
file system, and back it up in another way, for example with
[`btrfs send`](https://btrfs.readthedocs.io/en/latest/btrfs-send.html).

### Encrypted disks (LUKS)

FOS cannot read a LUKS partition. It copies the whole partition, sector by
sector. The image works, but note these points:

- **The image is large.** FOS cannot skip free space, and encrypted data does not
  compress well. Expect an image near the size of the partition.
- **The partition does not shrink or grow.** The new disk must have room for the
  full partition.
- **Every clone has the same encryption key and the same passphrase.** A person
  who knows the passphrase of one clone can open all of them. A new passphrase
  does not change the encryption key.

**Check:** `lsblk -f` shows `crypto_LUKS` for an encrypted partition.

**What to do:** the simple way is to capture Linux without encryption. Encrypt
each computer when you set it up.

If you deploy an encrypted image, change both on each clone. **Make a backup
first.** Use the name of the encrypted partition:

```bash
sudo cryptsetup luksChangeKey /dev/sda3
sudo cryptsetup reencrypt /dev/sda3
```

[`luksChangeKey`](https://man7.org/linux/man-pages/man8/cryptsetup-luksChangeKey.8.html)
changes the passphrase.
[`reencrypt`](https://man7.org/linux/man-pages/man8/cryptsetup-reencrypt.8.html)
makes a new encryption key and writes all data again. Run them in this order, as
the manual says. Read the manual page of `reencrypt` before you use it. A power
cut during this step can lose data on an old LUKS1 partition.

### LVM snapshots

FOS cannot open an LVM snapshot. The kernel of FOS has no support for it. The
capture stops when FOS starts the volume group (from the code):

```text
Could not activate volume group vg0
```

**Check:**

```bash
sudo lvs -o vg_name,lv_name,lv_role
```

A snapshot has the word `snapshot` in the last column.

**What to do:** remove the snapshot before the capture. This deletes the old
state that the snapshot kept. The volume itself stays as it is now. Use the names
from the list:

```bash
sudo lvremove vg0/my-snapshot
```

Give [`lvremove`](https://man7.org/linux/man-pages/man8/lvremove.8.html) the name
of the **snapshot**. If you give it the name of the volume, it deletes the volume
and all its snapshots.

To keep the snapshot, set the kernel argument `skiplvm=1` on the host. FOS then
copies the whole LVM partition, sector by sector. See
[[lvm-imaging|LVM and Imaging]].

### Logical partitions and a smaller disk

This is about older disks with an MBR partition table, and the *Multiple
Partition Image* types. These types need a disk of the same size or larger.

>[!warning] Partitions can be missing after the deploy
>On a smaller disk, FOS cannot write the logical partitions. It shows `Failed` on
>the line below, and then **the deploy continues**. The logical partitions and
>their files are not on the clone.

```text
Inserting Extended partitions (Original)
```

**Check:**

```bash
sudo fdisk -l /dev/sda
```

`Disklabel type: dos` means MBR. Partitions with number 5 or higher are logical
partitions. Older Debian and Ubuntu installs often have `/home` or swap there.

**What to do:** deploy to a disk of the same size or larger. For a smaller disk,
capture again with *Single Disk - Resizable*.

### First partition at sector 63

This is about older computers that start in BIOS mode from a disk with an MBR
partition table. The GRUB boot loader keeps a part of itself between the start of
the disk and the first partition. When the first partition starts at sector 63 or
sector 8, FOS saves only the first sector of the disk. That part of GRUB is then
missing on the clone, and the clone cannot start. The missing part was tested. The
failed start was not.

**Check:** run `sudo fdisk -l /dev/sda`, and read the **Start** column of the first
partition. `2048` is safe. `63` is common on disks from the time of CentOS 5 and
6.

**What to do**, one of these:

- Install GRUB again on each clone. Start the clone from a Linux rescue disk, open
  the installed system, and run `grub-install /dev/sda`. The command is
  `grub2-install` on Fedora, Red Hat and SUSE. See the
  [GRUB manual](https://www.gnu.org/software/grub/manual/grub/grub.html#Installing-GRUB-using-grub_002dinstall).
- Or use the *Raw Image* type. It copies every sector of the disk. It is slow,
  and the new disk must be the same size or larger.

### XFS or btrfs inside LVM on a larger disk

No data is lost here. With *Single Disk - Resizable*, FOS makes the LVM volume
larger on a larger disk. It makes an ext4 file system larger too. It does not do
this for XFS and btrfs (from the code). `df -h /` then still shows the old size.

XFS on a normal partition, without LVM, also keeps its old size after a
*Single Disk - Resizable* deploy to a larger disk. The partition grows, but the
file system in it does not. This was tested. The same command fixes it.

Run one of these on the clone, for the file system that `/` uses:

```bash
sudo xfs_growfs /
sudo btrfs filesystem resize max /
```

See [`xfs_growfs`](https://man7.org/linux/man-pages/man8/xfs_growfs.8.html) and
[`btrfs filesystem resize`](https://btrfs.readthedocs.io/en/latest/btrfs-filesystem.html).

## Give each clone its own identity

A clone is an exact copy. FOS changes no file inside a Linux system. So all
clones share these items until you change them:

| Item | What can happen | Who changes it |
|---|---|---|
| Machine ID (`/etc/machine-id`) | Computers that use systemd-networkd can ask the DHCP server for the same IP address | You |
| SSH host keys (`/etc/ssh/ssh_host_*`) | One clone can pose as another | You |
| Host name | All clones have the name of the source computer | The FOG agent, if it is installed and the **Hostname Changer** module is on. FOS changes the name on Windows only. See [[fog-agent\|FOG Agent]] |
| UUIDs of file systems and swap | Nothing. `/etc/fstab` needs them | Leave them. Do not put two clones of one disk in the same computer |

You can reset the machine ID before the capture, on the source computer. Every
clone then makes its own ID at its first start. The SSH host keys depend on the
distribution.

### Machine ID

Do this as the **last step** before the capture:

```bash
sudo truncate -s 0 /etc/machine-id
ls -l /var/lib/dbus/machine-id
```

Look at the output of the second command:

- It shows `-> /etc/machine-id`, or there is no such file. Do nothing more.
- It shows a normal file, without an arrow. This is common on Debian. Delete the
  file and make a link. If you do not, Linux takes the old ID from this file:

    ```bash
    sudo rm /var/lib/dbus/machine-id
    sudo ln -s /etc/machine-id /var/lib/dbus/machine-id
    ```

Then shut down with `sudo systemctl poweroff`, and capture. If Linux starts again
before the capture, it makes a new ID. Do the step again.

Empty the file. Do not delete it. An empty file is what
[the systemd manual](https://www.freedesktop.org/software/systemd/man/latest/machine-id.html#Initialization)
recommends for an image that goes to many computers.

**Clones that you already deployed:** run the same commands on each clone, and
restart it. The new ID also starts a new folder for the system log. `journalctl`
then shows only the new entries.

The systemd guide
[Building Images Safely](https://systemd.io/BUILDING_IMAGES/) lists a few more
files that an image should not share.

### SSH host keys

| Distribution | Delete the keys before the capture? | Why |
|---|---|---|
| Fedora, Red Hat, Rocky Linux, AlmaLinux | Yes | The SSH server makes missing keys when it starts |
| openSUSE, SUSE | Yes | The same |
| Arch Linux | Yes | The same |
| Debian, Ubuntu | **No. Do it on each clone** | The SSH server does not make missing keys at a normal start, and then it does not start. Debian 13 has a service for this, but it does not run after you empty the machine ID file |

**Before the capture**, where the table says yes:

```bash
sudo rm /etc/ssh/ssh_host_*
```

**On each clone**, on Debian and Ubuntu, or on any clone that you already
deployed:

```bash
sudo rm /etc/ssh/ssh_host_*
sudo ssh-keygen -A
sudo systemctl restart ssh
```

The service is `sshd` on the other distributions.
[`ssh-keygen -A`](https://man.openbsd.org/ssh-keygen.1#A) makes each host key that
is missing. It does not replace a key that exists, so delete the old keys first.

A person who connected to the clone before sees a warning that the host key
changed. This is correct.

### Host name

With the FOG agent and the **Hostname Changer** module, the computer takes the
name of its host in FOG. Without the agent, set the name on each clone:

```bash
sudo hostnamectl set-hostname lab-pc-01
```

On Debian and Ubuntu, also change the old name in `/etc/hosts`.

## See also

- [[lvm-imaging|LVM and Imaging]]
- [[raid-imaging|RAID and Imaging]]
- [[sector-size-imaging|Sector Sizes and Imaging]]
- [[uefi-boot-entries|Managing UEFI Boot Entries (efibootmgr)]]
