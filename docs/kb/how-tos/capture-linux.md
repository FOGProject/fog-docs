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

>[!info] This page describes FOS Latest from 2026-12-27
>With a FOS older than 2026-12-27, the new stops and warnings on this page are
>missing, so shut Linux down cleanly before each capture, and disconnect each
>disk that is not in an *All Disks* image before a deploy.

>[!info] How we know
>Most of this page was tested on disk image files with the tools that FOS uses.
>A line that says **from the code** was read in the FOS code and not tested.
>**The new stops and the All Disks rules were not tested on real computers yet.**

## Check these first

| Your computer | What can happen | Section |
|---|---|---|
| Lost power, or was forced off | FOS finishes the open work, or the capture stops | [Shut Linux down cleanly](#shut-linux-down-cleanly) |
| Is hibernated | The capture stops. FOS does not find every hibernated Linux | [Never capture a hibernated Linux](#never-capture-a-hibernated-linux) |
| Has a disk without partitions, and you use the *All Disks* image type | That disk is not in the image, and a deploy can stop | [A disk without partitions](#all-disks-a-disk-without-partitions) |
| Has more disks than the *All Disks* image that you deploy | The deploy can stop. In one case FOS can still choose the wrong disk | [How FOS chooses the disks](#all-disks-how-fos-chooses-the-disks) |
| Has btrfs on two or more devices | The image cannot be restored | [btrfs](#btrfs-on-two-or-more-devices) |
| Is encrypted with LUKS | Somebody must type the passphrase at the capture. Without it, the image is large and every clone has the same key | [LUKS](#encrypted-disks-luks) |
| Has an LVM snapshot | Large image that does not fit a smaller disk | [LVM](#lvm-snapshots) |
| Has logical partitions, and the new disk is smaller | Partitions are missing after the deploy | [Logical partitions](#logical-partitions-and-a-smaller-disk) |
| Has its first partition at sector 63 or 8 | The clone does not start | [Sector 63](#first-partition-at-sector-63) |

## Before the capture

### Shut Linux down cleanly

>[!warning] Shut Linux down before each capture
>FOS can finish the open work after a power cut, but not in every case. **A clean
>shutdown is still the safe way.** After a power cut, start Linux once, let it
>start completely, and shut it down. Then capture.

Linux writes some changes to a journal first, and to their final place later. A
clean shutdown finishes this work. After a power cut, the work is still open.
Linux finishes it at the next start.

An image without that work can have old or damaged files. So FOS finishes it
before it copies the file system. **This writes to the source disk**, as the next
start of Linux would. FOS does not write to a file system without open work for
this.

| File system | *Single Disk - Resizable* | *Multiple Partition Image* types |
|---|---|---|
| ext3, ext4 | FOS checks and repairs the file system | FOS finishes the open work. It repairs nothing else |
| XFS, btrfs | FOS mounts and unmounts the file system, which finishes the open work | The same |
| F2FS | Copied as it is, with no message (from the code) | The same |

FOS does the same for the volumes in an LVM group. It does not do it for an LVM
group that it copies raw, or for the *Raw Image* type. These copies hold the open
work too. In an [encrypted partition](#encrypted-disks-luks), FOS never finishes the
work. The capture stops when you typed the passphrase.

FOS shows this line for each file system with open work:

```text
 * Finishing the last writes on sda2.................Done
```

**When FOS cannot finish the work, the capture stops** before it stores anything:

```text
Linux was not shut down cleanly, and FOS cannot finish the last writes on /dev/sda2. An image of it could have damaged files. Start Linux, shut it down with: systemctl poweroff, then capture again.
```

Do what the message says.

**When FOS cannot read the state of an ext or btrfs file system, the capture goes
on.** The screen and the task log show a warning:

```text
FOS cannot read the state of the extfs file system on /dev/sda2. If it was not shut down cleanly, the image can have old files.
```

Start Linux, shut it down, and capture again.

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

An image that already has wrong files stays wrong. Capture a new one.

### Never capture a hibernated Linux

>[!warning] FOS stops the capture, but it does not find every hibernated Linux
>A capture of a hibernated Linux can damage the files on the source computer.
>**Start Linux, and then shut it down. Do not hibernate it.**

A hibernated Linux keeps its memory on the disk. That memory still describes the
files as they were. When a capture changes the file system, the old memory no
longer matches the disk at the next start. The Linux kernel documentation
[warns about data loss](https://docs.kernel.org/power/swsusp.html) when anything
on the disk changes during hibernation.

FOS looks for that memory in the swap areas. When it finds it, the capture stops
before the first write to the disk:

```text
Linux on this computer is hibernated (its memory is saved on /dev/sda3). A capture now can damage this computer, and the image would not start correctly. Start Linux, shut it down with: systemctl poweroff, then capture again.
   If this message comes back, the swap area has an old mark that no Linux removes. Only when no Linux on this computer is hibernated: start Linux, find the swap area with: sudo blkid -t TYPE=swsuspend, then remove the mark with: sudo swapon DEVICE. It keeps the UUID and the label.
```

![[capture-hibernated-linux.png|The FOS error: Linux on this computer is hibernated]]

Replace `DEVICE` in the last command with the name that `blkid` shows.

**FOS does not see the hibernation in these cases:**

- Linux hibernates to a swap **file**.
- The swap area is encrypted, and nobody types the passphrase at the capture.
- The swap area is an LVM volume that has a snapshot, or that is not a plain
  (linear) volume.
- The image type is *Raw Image*. FOS does not look then.

FOS also looks at the other disks of the computer. For an image of one disk, it
does so only when that disk has a Linux file system or LVM.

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

This section and the next one are about the image type *Multiple Partition Image -
All Disks (Not Resizable)*.

**FOS does not capture a disk that has no partitions.** The capture goes on. The
screen and the task log name the disk:

```text
 * /dev/sdb (931.5G, ST1000DM010-2EP102) has no partitions, so it is not in the image.
```

When no disk of the computer has partitions, the capture stops.

Disks without partitions are:

- a whole disk that is used for LVM
- a file system, such as btrfs, that was made on the whole disk
- a disk of a database that uses the whole disk
- a ZFS disk, if ZFS was put on it without partitions
- an empty disk

**Example.** A server has three disks of the same size. `sda` holds Linux, `sdb`
is a whole-disk LVM disk with your data, and `sdc` holds more partitions.

- The capture saves `sda` as disk 1 and `sdc` as disk 2. It says that `sdb` is not
  in the image.
- At a deploy to this server, FOS finds three disks for an image of two. The sizes
  do not help. FOS stops before it erases anything.
- You name `sda` and `sdc` in **Host Primary Disk**, and deploy again. FOS leaves
  `sdb` alone.

**Check** for such disks:

```bash
lsblk -o NAME,SIZE,TYPE,FSTYPE
```

Look at each line with the type `disk`. A disk with no `part` lines below it is
not captured.

**What to do:**

- Before a deploy to a computer that has such a disk,
  [name the disks of the image](#all-disks-how-fos-chooses-the-disks) in
  **Host Primary Disk**. Or shut the computer down and disconnect the data disk.
- Or use *Single Disk - Resizable* or *Multiple Partition Image - Single Disk*.
  These types write to one disk only. When the computer has more than one disk,
  set **Host Primary Disk** on the **General** tab of the host, so that FOS uses
  the correct one.
- Back up the data disks in another way. FOG does not save them.

### All Disks: how FOS chooses the disks

At a deploy, FOS decides which disk gets which disk of the image. It does this
before it erases anything, in this order:

- **Host Primary Disk.** The disks that you name are disk 1, disk 2 and so on of
  the image.
- **The exact size.** FOS uses the sizes when they give each disk of the image that
  is left a disk.
- **The order of the disks.** FOS uses it only when the computer has no more
  internal disks than the image.

**When the computer has more internal disks than the image, and the sizes do not
decide, FOS stops.** For the messages and what to do, see
[[all-disks-which-disk|FOS Cannot Tell Which Disk Is for Which Disk of the Image]].

>[!danger] One risk stays: a data disk of the same size
>The computer has more disks than the image. A data disk has exactly the size of a
>disk of the image, and the disk that you mean has another size. **FOS then
>overwrites the data disk.** All 1 TB disks often have the same exact size. Name
>the disks by serial number, or disconnect the data disk.

**When the computer has as many internal disks as the image, or fewer, a deploy
writes to all of them.** With fewer disks, it deploys the first disks of the image
and shows a warning. An image with an operating system on disk 1 and data on disk 2
then gives a computer without the data.

**USB disks and other removable disks:**

- **At a deploy, FOS does not write to a USB disk by itself** when the computer has
  another disk. To deploy to it, name it in **Host Primary Disk**.
- FOS can also stop when a USB disk has the exact size of a disk of the image. That
  USB disk can be the one that the image is of.
- **At a capture, a USB disk with partitions is in the image too.** Remove USB
  sticks before you capture.

**Name the disks by serial number.** A name such as `/dev/sda` can change between
two starts. A serial number does not.

1. Start Linux on the computer, and list the serial numbers:

    ```bash
    lsblk -d -o NAME,SIZE,MODEL,SERIAL,TRAN
    ```

2. Open the host in FOG. On the **General** tab, set **Host Primary Disk** to the
   serial numbers, in the order of the image, with commas between them:

    ```text
    S3Z8NB0K123456,ZN1A2B3C
    ```

3. Click **Update**, and deploy.

Each computer has its own serial numbers, so set the field for each host. The field
also counts at a capture: the disks that you name are the first disks of the image.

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

>[!info] This section describes FOS Latest from 20261227-160151
>A FOS older than 20261227-160151 never asks for the passphrase and always
>[copies the whole partition](#when-fos-copies-the-whole-partition).

**Be at the computer when the capture starts, and type the passphrase of the
disk.** FOS then stores only the files, and each clone gets its own encryption key.
If nobody types within 60 seconds, FOS copies the whole partition.

>[!danger] The image on the server is NOT encrypted
>FOS stores the files without encryption. A person who can read the image folder can
>read every file, also saved passwords and key files. Over NFS, which FOG uses by
>default, **the files also cross the network without encryption**.
>
>Protect the server and the storage nodes. Use a network that you trust, or turn on
>[Accept captures over HTTPS](https://docs.fogproject.org/en/latest/management/web/storage-node/#accept-captures-over-https)
>and [HTTPS Image Deploy](https://docs.fogproject.org/en/latest/kb/reference/https-deploy/). If the image must stay
>encrypted, press Enter at the passphrase. FOS then copies the whole partition.

**Check:** `lsblk -f` shows `crypto_LUKS` for an encrypted partition. This command
shows the version, `1` or `2`. Use the name of your encrypted partition:

```bash
sudo cryptsetup luksDump /dev/sda3 | grep Version
```

#### Before you capture

- Know the passphrase, and test it: `sudo cryptsetup open --test-passphrase /dev/sda3`.
  No error means that it is correct.
- If Linux starts without a question for the passphrase, it uses a TPM or a key file.
  With [a key file](#a-key-file-in-crypttab), change that first. If you have only the
  key file and no passphrase, add a passphrase before you change anything:
  `sudo cryptsetup luksAddKey --key-file /etc/keys/root.key /dev/sda3`.
- With *Single Disk - Resizable*, the disk needs one more partition that FOS can
  resize. A normal `/boot` partition is enough.
- Shut Linux down with `sudo systemctl poweroff`. **FOS does not finish open work in
  an encrypted partition**, because it never writes to it. The capture stops, and you
  start again.

#### At the capture

FOS asks before it stores anything:

```text
 * Type the passphrase to store the files of /dev/sda3, not the whole partition. Keyboard layout: us
   Passphrase for the encrypted partition /dev/sda3 (Enter: raw copy, 60 seconds):
```

![[luks-capture-prompt.png|FOS asks for the passphrase of the encrypted partition and waits 60 seconds]]

**Wait for the question, then type the passphrase and press Enter.** The screen shows nothing
while you type. FOS ignores what you type before the question, and early keys can be readable
on the screen.

| What you do | What happens |
|---|---|
| You type the correct passphrase | FOS stores the files |
| You press only Enter | FOS copies the whole partition |
| You type nothing for 60 seconds | FOS copies the whole partition. It does not ask for the other encrypted partitions |
| You type a wrong passphrase | You get three tries. Then the capture stops |
| You start to type and do not finish | The capture stops after 5 minutes without a key. It does not make a raw copy |
| You press Ctrl-C | Nothing changes, and FOS makes the raw copy after the 60 seconds. To stop the capture, turn the computer off |

**The keyboard has the US layout**, unless you set another one in
[FOG_KEYMAP](https://docs.fogproject.org/en/latest/management/web/config/#boot-image-key-map). The prompt shows the
layout. On a German keyboard with the US layout, for example, `y` and `z` are
swapped.

With more than one encrypted partition, FOS tries the passphrase that you typed on
the next partition too. It asks again only when that does not open it.

After the correct passphrase, FOS shows these lines, also in the task log. The second
one is missing when the capture uses HTTPS:

```text
 * FOS stores the files of the encrypted partition /dev/sda3. The image is NOT encrypted on the server.
 * The files also cross the network to the storage node without encryption (NFS).
```

![[luks-not-encrypted.png|FOS says that the image is not encrypted on the server]]

If the capture stops, see
[[encrypted-linux-partition-messages|Messages About an Encrypted Linux Partition]].

#### What the image holds

- The used parts of each file system in the encrypted partition, without encryption.
- For swap, only its UUID.
- Not the encryption key and not the passphrase of the source computer.
- Not the other ways to open the disk: a TPM, a FIDO2 key, a recovery key or a second
  passphrase. [Set them up again on each clone](#tpm-and-recovery-keys-on-a-clone).

**The encrypted partition keeps its size.** With *Single Disk - Resizable* on a larger
disk, all the new space goes to the partitions that FOS can resize, usually only `/boot`.
For a larger encrypted partition, capture from a computer that already has the size you
want. To keep `/boot` as it is, use *Multiple Partition Image - Single Disk (Not
Resizable)*. Every partition then keeps its size and place, and the extra space stays
free at the end of the disk.

At a deploy, a person types a **new** passphrase at each computer. See
[[kb/how-tos/deploy-an-image#an-image-of-an-encrypted-linux-partition|An image of an encrypted Linux partition]].

#### Which setups work

| Setup | What FOS does |
|---|---|
| LUKS2 with ext4, XFS, btrfs on one device, or swap | Stores the files |
| LUKS2 with LVM on one partition and plain (linear) volumes, the usual "encrypted LVM" of an installer | Stores the files of each volume |
| LUKS1 | Copies the whole partition, without a question |
| GRUB opens the encrypted partition, because `/boot` is in it | Copies the whole partition |
| btrfs on two or more devices, LVM on two or more partitions, LVM snapshots, thin or RAID volumes | Copies the whole partition |
| F2FS, NTFS or FAT inside | Copies the whole partition |
| Image type *Raw Image* | Copies the whole disk, without a question |
| Linux opens the partition with a [key file](#a-key-file-in-crypttab) | The capture stops |
| Linux is hibernated, or was not shut down cleanly | The capture stops |

For the full list of reasons, see
[[kb/troubleshooting/encrypted-linux-partition-messages#fos-copies-the-whole-partition|FOS copies the whole partition]].

#### A key file in crypttab

A clone has a new encryption key, so the old key file does not open it. The clone
would not start. So the capture stops and names the key file:

```text
Linux opens /dev/sda3 with the key file /etc/keys/root.key, so a clone would not start. Set the key to none in /etc/crypttab, rebuild the initramfs (update-initramfs -u -k all or dracut -f --regenerate-all) and capture again, or press Enter at the passphrase for a raw copy.
```

![[luks-key-file-stop.png|The capture stops because Linux opens the partition with a key file]]

**The same steps with an example**, on the source computer:

1. Open `/etc/crypttab`. The third field is the key file. Change it to `none`:

    ```text
    sda3_crypt UUID=1b2c3d4e-0000-4000-8000-123456789abc /etc/keys/root.key luks
    sda3_crypt UUID=1b2c3d4e-0000-4000-8000-123456789abc none luks
    ```

    The first line is before the change, the second line is after it.

2. Rebuild the initramfs. On Debian and Ubuntu:

    ```bash
    sudo update-initramfs -u -k all
    ```

    On Fedora, Red Hat, Rocky Linux and AlmaLinux:

    ```bash
    sudo dracut -f --regenerate-all
    ```

3. Restart. **Linux must now ask for the passphrase.** If it does not, do not capture.
4. Shut down with `sudo systemctl poweroff`, and capture again.

FOS reads `/etc/crypttab` only **inside** the encrypted partitions. It does not see
these cases, and then a clone does not open the partition:

- Linux is on a normal partition, only another partition (such as `/home`) is
  encrypted, and it has a key file.
- The key file is on the kernel command line (`rd.luks.key=`).
- You changed `/etc/crypttab`, but you did not rebuild the initramfs.

When FOS finds no line for the partition, it shows this and goes on:

```text
 * FOS could not find in /etc/crypttab how Linux opens /dev/sda3. If it uses a key file, a clone does not start.
```

The deploy shows the same line. If Linux asks for the passphrase at each start, you can ignore it.

#### TPM and recovery keys on a clone

When the source computer has more than one way to open the disk, FOS says so at the
capture and at the deploy. A clone then asks for the new passphrase at the start. Set
the rest up again on each clone, with the tool that you used before:

```bash
sudo systemd-cryptenroll --tpm2-device=auto /dev/sda3
sudo systemd-cryptenroll --recovery-key /dev/sda3
sudo clevis luks bind -d /dev/sda3 tpm2 '{}'
```

The first and the third command both set up the TPM. Use only one of them. See the
manual of
[`systemd-cryptenroll`](https://www.freedesktop.org/software/systemd/man/latest/systemd-cryptenroll.html)
and of [`clevis`](https://github.com/latchset/clevis).

#### When FOS copies the whole partition

FOS copies the partition sector by sector, as an older FOS always does. The screen and
the task log say why:

```text
 * The encrypted partition /dev/sda3 is copied whole, so each clone has the encryption key and the passphrase of this computer. Reason: nobody typed its passphrase.
```

![[luks-raw-copy.png|Nobody typed the passphrase, so FOS copies the whole partition]]

The image works, but note these points:

- **The image is large.** FOS cannot skip free space, and encrypted data does not
  compress well. Expect an image near the size of the partition.
- **The partition does not shrink or grow.** The new disk must have room for the
  full partition.
- **Every clone has the same encryption key and the same passphrase.** A person
  who knows the passphrase of one clone can open all of them. A new passphrase
  does not change the encryption key.
- **The image stays encrypted on the server.**

**What to do:** capture again, and type the passphrase. When FOS cannot store the files
of your setup, capture Linux without encryption, and encrypt each computer when you
set it up.

If you deploy such an image, change both on each clone. **Make a backup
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

#### What was tested

- **In virtual machines, with FOG tasks:** Debian 13 with encrypted LVM and Fedora 45 with
  encrypted btrfs, captured and deployed with *Single Disk - Resizable*, also to a larger
  disk, and with both *Multiple Partition Image* types. The clones started with the new
  passphrase and refused the old one.
- **In virtual machines, with nobody at the keyboard:** the capture made a raw copy, and
  its clone started with the old passphrase. The deploy stopped and left the disk as it
  was.
- **In virtual machines, the stops:** three wrong passphrases, a stuck key, a key file, a
  hibernated Linux, a Linux that lost its power, a disk that is too small, and multicast.
  Each one left the disk as it was.
- **In virtual machines, also:** a TPM, LUKS1, two encrypted partitions, an MBR disk, HTTPS,
  and a computer with 2 GB of memory.
- **Only with automated tests:** the other reasons for a raw copy and the other stops.
- **Not tested:** real computers, and the commands for `clevis` and recovery keys.

### LVM snapshots

When a volume group has a snapshot, FOS copies the whole LVM partition, sector by
sector (from the code). The capture works, but the image is large, and the
partition does not shrink. FOS shows:

```text
 * LVM layout is not supported for per-LV capture: volume group vg0 contains non-linear volumes (thin/RAID/cache/snapshot)
 * Falling back to raw capture of the whole physical volume
```

**Check:**

```bash
sudo lvs -o vg_name,lv_name,lv_role
```

A snapshot has the word `snapshot` in the last column.

**What to do:** for a small image that fits other disks, remove the snapshot before
the capture. This deletes the old state that the snapshot kept. The volume itself stays as it is now. Use the names
from the list:

```bash
sudo lvremove vg0/my-snapshot
```

Give [`lvremove`](https://man7.org/linux/man-pages/man8/lvremove.8.html) the name
of the **snapshot**. If you give it the name of the volume, it deletes the volume
and all its snapshots.

See [[lvm-imaging|LVM and Imaging]].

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

The *All Disks* type stops before it erases anything when a partition of the image
starts behind the end of the new disk. The *Single Disk* type warns, and names the
partitions that will not exist. It stops when no partition with files would exist.
See [[deploy-disk-too-small|The Disk Is Too Small for the Image]].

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

From FOS 20261227-182651, a *Single Disk - Resizable* deploy to a larger disk also makes
these file systems larger:

- XFS on a normal partition
- XFS and btrfs on an LVM volume

![[fos-lvm-volumes-grow.png|The end of a deploy to a larger disk. The lines Resizing btrfs volume, Resizing extfs volume and Resizing xfs volume each end with Done]]

The `conflicting device node` lines in the picture are harmless.

When a file system cannot get larger, the deploy continues. FOS shows
`FOS could not finish growing the xfs file system on` with the device and the
command below, and the server gets the same warning. The clone works, but the
file system keeps its old size.

An older FOS makes only the partition and the volume larger. No data is lost.
`df -h /` then still shows the old size.

To make the file system larger on such a clone, run one of these on it, for the
file system that `/` uses:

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
| Host name | All clones have the name of the source computer | The FOG agent, if it is installed and the **Hostname Changer** module is on. FOS changes the name on Windows only. See [FOG Agent](https://docs.fogproject.org/en/latest/management/web/fog-agent/) |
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

- [[encrypted-linux-partition-messages|Messages About an Encrypted Linux Partition]]
- [[all-disks-which-disk|FOS Cannot Tell Which Disk Is for Which Disk of the Image]]
- [[lvm-imaging|LVM and Imaging]]
- [[raid-imaging|RAID and Imaging]]
- [[sector-size-imaging|Sector Sizes and Imaging]]
- [[uefi-boot-entries|Managing UEFI Boot Entries (efibootmgr)]]
