---
title: Messages About an Encrypted Linux Partition
aliases:
    - Messages About an Encrypted Linux Partition
    - The encrypted partition is copied whole
    - Three wrong passphrases, so the capture stops
    - Nobody typed the new passphrase
    - Multicast cannot deploy this image
    - Linux opens the partition with the key file
description: What each FOS message about a LUKS partition means at a capture and at a deploy, and what to do
context_id: encrypted-linux-partition-messages
tags:
    - troubleshooting
    - linux
    - luks
    - capture
    - deploy
    - fos
---

# Messages About an Encrypted Linux Partition

>[!info] This page describes FOS Latest from 20261227-160151
>A FOS older than 20261227-160151 does not have these messages. It copies an encrypted
>partition whole, without a question.

**Search this page for the words on your screen.** In the messages, `/dev/sda3` is an
example. Your screen shows the name of your partition, and sometimes a function name in
brackets and more lines after the message.

How it works, and what to prepare:

- [[kb/how-tos/capture-linux#encrypted-disks-luks|Capture an encrypted disk (LUKS)]]
- [[kb/how-tos/deploy-an-image#an-image-of-an-encrypted-linux-partition|Deploy an image of an encrypted Linux partition]]

>[!note] The computer restarts after one minute
>After a stop, the computer restarts and can start the same task again. It then asks
>for the passphrase again. If nobody is there, cancel the task in FOG.

The messages were checked with automated tests, and some of them in virtual machines.
They were not tested on real computers yet.

## The capture stops

FOS never writes to the encrypted partition. Most of these stops come before FOS stores
anything. A raw copy is a
[copy of the whole partition](#fos-copies-the-whole-partition).

Some messages end with "press Enter at the passphrase for a raw copy". When another
passphrase opened this partition, FOS did not ask for it. The end is then
"press Enter at each passphrase question for a raw copy".

### The passphrase

| Message | Cause | What to do |
|---|---|---|
| `Three wrong passphrases for /dev/sda3, so the capture stops. Capture again. For a raw copy, press Enter at the passphrase, or type nothing.` | The passphrase is wrong, Caps Lock is on, or the keyboard layout is another one | Look at the layout in the prompt. Set [FOG_KEYMAP](https://docs.fogproject.org/en/latest/management/web/config/#boot-image-key-map) if it is wrong. Then capture again |
| `Nobody finished typing the passphrase for /dev/sda3, for example 5 minutes without a key, so the capture stops. Check that no key of the keyboard is stuck, then capture again. For a raw copy, press Enter at the passphrase, or type nothing.` | Somebody pressed a key and did not finish, or a key is stuck | Check the keyboard. Capture again, and type the passphrase, or do not touch the keyboard |
| `FOS could not open the encrypted partition /dev/sda3. This is not a wrong passphrase (cryptsetup exit code 4). Restart the computer, then capture again. If it fails again, press Enter at the passphrase for a raw copy.` | `cryptsetup`, the program that opens the partition, failed. The `Info:` line has the reason. The number can be another one | Do what the message says |

![[luks-three-wrong-stop.png|The capture stops after three wrong passphrases]]

### Linux on the computer

| Message | Cause | What to do |
|---|---|---|
| `Linux on /dev/sda3 was not shut down cleanly (/dev/vg0/root). Start Linux, shut it down with: systemctl poweroff, then capture again. Or press Enter at the passphrase for a raw copy.` | A power cut or a forced stop. FOS does not repair this in an encrypted partition | Start Linux, run `sudo systemctl poweroff`, and capture again |
| `Linux on this computer is hibernated (its memory is saved on /dev/vg0/swap_1).` and more text | Linux was hibernated, not shut down | Start Linux, run `sudo systemctl poweroff`, and capture again. See [[kb/how-tos/capture-linux#never-capture-a-hibernated-linux\|Never capture a hibernated Linux]] |

### The file /etc/crypttab

A clone gets a new encryption key. Linux on the clone could not open its disk with these
settings, so FOS stops. Do the steps in the message on the source computer. For each step
with an example, see
[[kb/how-tos/capture-linux#a-key-file-in-crypttab|A key file in crypttab]].

| Message | What to change in `/etc/crypttab` |
|---|---|
| `Linux opens /dev/sda3 with the key file /etc/keys/root.key, so a clone would not start. Set the key to none in /etc/crypttab, rebuild the initramfs (update-initramfs -u -k all or dracut -f --regenerate-all) and capture again, or press Enter at the passphrase for a raw copy.` | The third field: `none` |
| `Linux opens /dev/sda3 only with its present key (fixate-volume-key= in /etc/crypttab), so a clone would not start. Remove that option from /etc/crypttab, rebuild the initramfs (update-initramfs -u -k all or dracut -f --regenerate-all) and capture again, or press Enter at the passphrase for a raw copy.` | The fourth field: remove `fixate-volume-key=` and its value |
| `Linux opens /dev/sda3 only with one key slot (key-slot= or keyslot= in /etc/crypttab), but a clone has its passphrase in slot 0 and would not start. Remove that option from /etc/crypttab, rebuild the initramfs (update-initramfs -u -k all or dracut -f --regenerate-all) and capture again, or press Enter at the passphrase for a raw copy.` | The fourth field: remove `key-slot=` or `keyslot=` and its value |
| `Linux opens /dev/sda3 with a script (keyscript= in /etc/crypttab), so a clone would not start. Remove that option and set the key to none in /etc/crypttab, rebuild the initramfs (update-initramfs -u -k all or dracut -f --regenerate-all) and capture again, or press Enter at the passphrase for a raw copy.` | The fourth field: remove `keyscript=` and its value. The third field: `none` |

### Other stops

| Message | Cause | What to do |
|---|---|---|
| `Could not store the description of the encrypted partition /dev/sda3. Restart the computer, then capture again.` | FOS could not write a small file of the image. The storage node can be full | Check the free space on the storage node first |
| `FOS cannot read the LVM volumes in the encrypted partition any more: volume group vg0 spans 2 physical volumes. Capture again. If it fails again, press Enter at the passphrase for a raw copy.` | The volumes were readable at the check and not later. The text after the colon can be another one | Do what the message says |
| `Could not close the encrypted partition /dev/sda3. Restart the computer, then capture again.` | FOS could not release the partition. The `Info:` line has the reason | Do what the message says |
| `Could not unmount /dev/vg0/root. Restart the computer, then capture again.` | The same, for a file system in the partition | Do what the message says |

## FOS copies the whole partition

The capture goes on. The screen and the task log show this line:

```text
 * The encrypted partition /dev/sda3 is copied whole, so each clone has the encryption key and the passphrase of this computer. Reason: nobody typed its passphrase.
```

![[luks-raw-copy.png|Nobody typed the passphrase, so FOS copies the whole partition]]

The image works, but it is large, and the new disk must have room for the full
partition. See
[[kb/how-tos/capture-linux#when-fos-copies-the-whole-partition|When FOS copies the whole partition]].

| Reason | What to do for a small image |
|---|---|
| `nobody typed its passphrase` | Capture again, and type the passphrase within 60 seconds |
| `Enter was pressed without a passphrase` | Capture again, and type the passphrase |
| `a key of the keyboard is stuck` | Check the keyboard, and capture again |
| `it is LUKS version 1` | FOS stores files only from LUKS2. Install Linux again with LUKS2, or keep the raw copy |
| `GRUB opens it to start Linux` | `/boot` is in the encrypted partition. Install Linux with a separate `/boot`, or keep the raw copy |
| `the passphrase opens a key slot without argon2id, as GRUB needs it` | If GRUB does not open this partition, [add a second passphrase](#a-passphrase-with-argon2id) |
| `none of its key slots uses argon2id` | The same |
| `a change of its encryption (cryptsetup reencrypt) is not finished` | Start Linux, and run `sudo cryptsetup reencrypt --resume-only /dev/sda3`. Capture again when it is done |
| `the btrfs in it uses more than one device` | Keep the raw copy only as a backup: [[kb/how-tos/capture-linux#btrfs-on-two-or-more-devices\|btrfs on two or more devices]] |
| `volume group vg0 contains non-linear volumes (thin/RAID/cache/snapshot)` | Remove a snapshot, and capture again: [[kb/how-tos/capture-linux#lvm-snapshots\|LVM snapshots]]. For the other kinds, keep the raw copy |
| `volume group vg0 spans 2 physical volumes` | Keep the raw copy |
| `no volume group found on the physical volume` | Keep the raw copy |
| `the volume group in it is empty` | Keep the raw copy |
| `FOS cannot read each volume in it` | Restart the computer, and capture again. If it comes back, keep the raw copy |
| `FOS cannot store what is in it by its files (fogluks-sda3: ntfs)` | FOS stores ext2, ext3, ext4, XFS, btrfs and swap. Keep the raw copy |
| `the kernel argument skiplvm=1 is set, so FOS does not store the LVM volumes in it` | Remove `skiplvm=1` from the **Kernel Arguments** of the host, and capture again |
| `it uses the cipher aes-cbc-essiv:sha256` | FOS stores files only from the cipher `aes-xts-plain64`. Keep the raw copy |
| `it uses dm-integrity` | Keep the raw copy |
| `the disk encrypts it itself (OPAL)` | Keep the raw copy |
| `its data starts at an unusual place` | Keep the raw copy |
| `its header has an option that FOS does not know (name)` | Update FOS, and capture again. If it comes back, keep the raw copy |
| `FOS cannot read its header` | The header can be damaged. Start Linux, and run `sudo cryptsetup luksDump /dev/sda3` |

### A passphrase with argon2id

`argon2id` is the way in which LUKS2 normally protects a passphrase. FOS stores the files
only when the passphrase that you type uses it. Add a second, different passphrase in
Linux, and type that one at the capture:

```bash
sudo cryptsetup luksAddKey --pbkdf argon2id /dev/sda3
```

This command is from the manual of
[`cryptsetup luksAddKey`](https://man7.org/linux/man-pages/man8/cryptsetup-luksAddKey.8.html).
It was not tested with a FOG capture.

## The deploy stops before it erases the disk

Each of these messages, except the ones in the last table, says
`No disk was erased.` What was on the disk is still there.

### The new passphrase

| Message | Cause | What to do |
|---|---|---|
| `Nobody typed the new passphrase. An image with an encrypted partition needs a person at the computer. No disk was erased.` | No key within 5 minutes | Deploy again when a person is at the computer |
| `Nobody finished typing the new passphrase, for example 5 minutes without a key. Check that no key of the keyboard is stuck, then deploy again. No disk was erased.` | Somebody pressed a key and did not finish, or a key is stuck | Check the keyboard, and deploy again |
| `A key of the keyboard is stuck, so nobody can type the new passphrase. Check the keyboard, then deploy again. No disk was erased.` | Keys came before the question, and did not stop | Look for a stuck key, or for something that lies on the keyboard |
| `Three tries without the same passphrase twice. No disk was erased. Deploy again.` | The two passphrases were different three times. An empty one counts too | Deploy again, and type slowly |

### Multicast

| Message | Cause | What to do |
|---|---|---|
| `Multicast cannot deploy this image. Cancel the session, then deploy it with unicast. No disk was erased.` | Each computer needs its own passphrase and key | Cancel the multicast session in FOG. It does not end by itself. Then make normal deploy tasks |

### The size of the disk

| Message | Cause | What to do |
|---|---|---|
| `The disk /dev/sda is too small for the image. It has 6144 MiB, and the image needs at least 21893 MiB.` | The partitions of the image do not fit | Use a larger disk. See [[deploy-disk-too-small\|The Disk Is Too Small for the Image]] |
| `The encrypted partition 3 needs 10752 MiB, but it has only 8192 MiB on /dev/sda. Use a larger partition or disk. No disk was erased.` | An encrypted partition does not shrink | Use a disk or a partition of the size in the message, or larger |
| `FOS cannot tell how large partition 3 is on /dev/sda, or the image does not fit. Use a disk as large as the one of the image. No disk was erased.` | The disk is too small. Or you deploy one partition, and the disk does not have it | Use a disk as large as the one of the source computer. For one partition, make sure that it exists on the disk, or deploy **Everything** |
| `The size of partition 3 on /dev/sda is not a multiple of 4096 bytes, as its encryption needs. Change the size of the partition, then deploy again. No disk was erased.` | You deploy one partition, and the partition on the disk has an unusual size | Deploy the whole image (**Everything**), or change the size of the partition |

A `Sector size mismatch` has its own page:
[[sector-size-mismatch|Deploy Refused — Sector Size Mismatch]].

### The image

| Message | Cause | What to do |
|---|---|---|
| `A newer FOS captured the encrypted partition 3 of this image. Update FOS, then deploy again. No disk was erased.` | The FOS of this computer is older than the FOS of the capture | Update the kernel and the init |
| `The description of the encrypted partition 3 (d1p3.lvm) is not valid. Capture the image again. No disk was erased.` | The file is damaged, or somebody changed it | Copy the image again from a good storage node, or capture again |

### The computer

| Message | Cause | What to do |
|---|---|---|
| `This computer cannot make the encrypted partition. No disk was erased. Restart the computer, then deploy again. If it fails again, the text below says why.` | FOS tests the encryption in memory first, and the test failed | Do what the message says. The `Info:` line has the reason |
| `This computer has too little free memory to protect the passphrase well. No disk was erased. Use a computer with more memory, or an image without an encrypted partition.` | Less than 64 MiB of memory is free for this step | Do what the message says |

### Before a capture or a deploy

These two messages can come at a capture and at a deploy. They do not say that nothing
was written, but FOS has not written anything at this point.

| Message | Cause | What to do |
|---|---|---|
| `Could not close fogluks-sda3, which an earlier task left open. Restart the computer, then try again.` | For example, a debug task was stopped with Ctrl-C | Restart the computer |
| `A kernel argument locks the name luksPass, so FOS cannot keep a passphrase secret. Remove that argument, then try again.` | A kernel argument has a name that FOS uses | Look in the **Kernel Arguments** of the host and in the FOG settings, and remove it |

## The deploy stops after it erased the disk

**The computer does not start after these messages.** Deploy again.

| Message | Cause | What to do |
|---|---|---|
| `The description of the encrypted partition /dev/sda3 changed during the deploy. The disk is erased already. Deploy again when no capture or replication of this image runs.` It can also say `partition 3 on /dev/sda`. When you deploy only one partition, the sentence about the erased disk is missing, because the other partitions stay | The image changed on the server while the deploy ran | Do what the message says |
| `Could not make the encrypted partition /dev/sda3. Restart the computer, then deploy again.` | `cryptsetup` failed. The `Info:` line has the reason | Do what the message says. If it comes back, check the disk |
| `Could not open the encrypted partition /dev/sda3. Restart the computer, then deploy again.` | The same | The same |
| `Could not create swap on /dev/sda3. Restart the computer, then deploy again.` | FOS could not write to the partition | The same |
| `The image has no file d1p3.luks.img. Capture the image again.` | A file of the image is missing on the storage node | Do what the message says |
| `Could not close the encrypted partition /dev/sda3. Restart the computer, then deploy again.` | FOS could not release the partition. The `Info:` line has the reason | Do what the message says |

**An older FOS** shows this message for such an image, also after it erased the disk.
Update FOS, and deploy again:

```text
Image was captured with a newer LVM format (LUKSFORMAT 1), update FOS
```

A FOS without LVM support shows a warning that the image failed to restore. It then ends
the task as complete, but the encrypted partition is empty.

## Lines that do not stop the task

| Line | What it means | What to do |
|---|---|---|
| `This passphrase does not open /dev/sda3. Check the keyboard layout (us) and Caps Lock.` | A wrong passphrase at the capture | Type it again. You have three tries |
| `FOS stores the files of the encrypted partition /dev/sda3. The image is NOT encrypted on the server.` | The passphrase was correct | Protect the server: [[kb/how-tos/capture-linux#encrypted-disks-luks\|Encrypted disks (LUKS)]] |
| `The files also cross the network to the storage node without encryption (NFS).` | The capture uses NFS | Use a network that you trust, or HTTPS |
| `The files of the encrypted partitions cross the network from the storage node without encryption (NFS).` | The deploy uses NFS | The same |
| `FOS could not find in /etc/crypttab how Linux opens /dev/sda3. If it uses a key file, a clone does not start.` | FOS found no line for the partition, or could not read the file. The line comes at the capture and at the deploy | If the source computer asks for the passphrase at each start, do nothing. If not, see [[kb/how-tos/capture-linux#a-key-file-in-crypttab\|A key file in crypttab]] |
| `Other key slots of /dev/sda3: 1 (systemd-tpm2). They are not in the image. Set up TPM, FIDO2 and recovery keys again on each clone.` | The source computer has another way to open the disk | After the deploy, see [[kb/how-tos/capture-linux#tpm-and-recovery-keys-on-a-clone\|TPM and recovery keys on a clone]] |
| `Other key slots of /dev/sda3 on the captured computer: 1. They are not in the image. Set up TPM, FIDO2 and recovery keys again on this computer.` | The same, at the deploy | The same |
| `The two passphrases are not the same.` | A typing error at the deploy | Type the new passphrase again, twice |
| `An empty passphrase is not possible.` | You pressed only Enter at the deploy | Type a new passphrase |
| `The passphrase protection uses 256 MiB of memory, less than normal.` | The computer has little memory. A short passphrase is then easier to guess | Use a long passphrase |
| `/dev/sda3 has the partition type of swap, but it holds data (crypto_LUKS). FOS keeps the data.` | The partition table calls the partition swap, but it is encrypted | Nothing |
