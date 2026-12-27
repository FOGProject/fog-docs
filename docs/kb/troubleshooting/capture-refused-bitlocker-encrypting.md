---
title: Capture Stops — Windows Is Still Encrypting or Decrypting It
aliases:
    - Windows is still encrypting or decrypting it. Wait until Windows is done, then capture again.
    - Capture Stops at a BitLocker Partition
    - Found bitlocker signature in partition
    - BitLocker is active. Please disable BITLOCKER, or suspend it, before capturing an image.
description: What each BitLocker message of a FOS capture means, and what to do in Windows before you capture again
context_id: capture-refused-bitlocker-encrypting
tags:
    - troubleshooting
    - windows
    - bitlocker
    - capture
    - fos
---

# Capture Stops — Windows Is Still Encrypting or Decrypting It

>[!info] Applies to FOS from the Latest release that includes FOGProject/fos#331
>An older FOS shows one message for every BitLocker partition. See
>[An older FOS](#an-older-fos).
<!-- TODO-RELEASE: put the FOS Latest tag or date in the callout above -->

## Symptom

A capture stops before it stores anything. The message is:

```
Found bitlocker signature in partition /dev/sda3 header. Windows is still encrypting or decrypting it. Wait until Windows is done, then capture again.
```

![[capture-bitlocker-still-encrypting.png|FOS error screen: Found bitlocker signature in partition /dev/sda3 header. Windows is still encrypting or decrypting it.]]
*The capture stops while Windows still encrypts the disk.*

Often FOG deployed this PC a short time ago, and you made a quick change.

## Cause

**Windows 11 encrypts the disk of a deployed PC by itself.** It starts minutes
after the first start. FOS cannot read a disk that is only partly encrypted.

You see the same message while Windows decrypts a disk, for example after
`manage-bde -off C:`.

## Fix

1. Start Windows and open a command prompt as administrator.
2. Run `manage-bde -status C:`.
3. Wait until `Percentage Encrypted` shows `100.0%` and `Conversion Status`
   shows `Used Space Only Encrypted` or `Fully Encrypted`. After a decryption,
   wait for `Fully Decrypted`.
4. If `Protection Status` shows `Protection On`, suspend BitLocker:
   `manage-bde -protectors -disable C: -RebootCount 0`.
5. Shut down fully with `shutdown /s /t 0`.
6. Capture again.

To stop Windows from doing this on every deployed PC, change the image. See
[[kb/how-tos/tpm-bitlocker-windows-hello#Stop the automatic encryption|Stop the automatic encryption]].

## The other BitLocker messages

Most of these messages start with
`Found bitlocker signature in partition <partition> header.` The table shows the
text after it. FOS checks every partition before it stores anything.

| Text | Cause | What to do |
|---|---|---|
| `BitLocker is active. Please disable BITLOCKER, or suspend it, before capturing an image.` | BitLocker protection is on. FOS has no key and does not ask for one. | Suspend BitLocker with `manage-bde -protectors -disable C: -RebootCount 0`, or decrypt with `manage-bde -off C:`. Shut down fully, then capture again. |
| `Windows on it is hibernated or used Fast Startup. Shut Windows down fully (shutdown /s /t 0), then capture again.` | A normal shutdown with Fast Startup, or a hibernation. FOS only reads this partition, so it cannot remove the hibernation file. | Start Windows, run `shutdown /s /t 0`, then capture again. |
| `FOS cannot check that Windows on it is shut down. Shut Windows down fully (shutdown /s /t 0), then capture again.` | FOS cannot read the hibernation file. An example is a volume that needs a disk check. The `Info:` line has the reason. | Start Windows and run `chkdsk C: /scan`. Repair what it reports. Run `shutdown /s /t 0`, then capture again. |
| `This FOS kernel has no dm-zero support, which FOS needs to read the partition. Update the FOS kernel, or turn BitLocker off in Windows.` | The init is newer than the kernel, or the kernel is a custom one without `CONFIG_DM_ZERO`. | Update the kernel and the init to the same FOS Latest release. For a custom kernel, turn on `CONFIG_DM_ZERO`. |
| `FOS cannot open it. Please disable BITLOCKER before capturing an image.` | Another error of `cryptsetup`, the program that opens the partition. The `Info:` line has the reason. | Decrypt with `manage-bde -off C:`, wait for `Fully Decrypted`, then capture again. |
| `It opens without a key, but it holds no NTFS. Please disable BITLOCKER before capturing an image.` | The volume has another file system, such as exFAT or FAT32. | Decrypt that volume, then capture again. |
| `FOS could not close it again` | FOS could not release the partition after the check. The `Info:` line has the reason. | Restart the PC and capture again. If it comes back, decrypt the volume. |

![[capture-bitlocker-protection-on.png|FOS error screen: Found bitlocker signature in partition /dev/sda3 header. BitLocker is active. Please disable BITLOCKER, or suspend it, before capturing an image.]]
*The first message in the table: BitLocker protection is on.*

Two more messages stop a capture. They do not start with that text:

| Text | Cause | What to do |
|---|---|---|
| `Could not read the first sector of <partition>, so FOS cannot tell if BitLocker is on it. Check the disk.` | A read error on the disk. | Check the disk and its cable. |
| `The partition table on <disk> failed the check (sgdisk -v). FOS does not repair it, because the disk has a BitLocker partition (<partition>) that FOS only reads.` | The partition table is damaged. On a disk without BitLocker, FOS repairs it by default. | Repair the table with `gdisk` (GPT) or `fixparts` (MBR) from a debug task or another operating system. Or turn BitLocker off in Windows. Then capture again. |

## An older FOS

An older FOS refuses every BitLocker partition with this message, also a
suspended one:

```
Found bitlocker signature in partition /dev/sda3 header. Please disable BITLOCKER before capturing an image.
```

Decrypt the volume with `manage-bde -off C:` and wait for `Fully Decrypted`. Or
update FOS to Latest.

See also [[tpm-bitlocker-windows-hello|TPM, BitLocker and Windows Hello after imaging]].
