---
title: TPM, BitLocker and Windows Hello after imaging
aliases:
    - TPM, BitLocker and Windows Hello after imaging
    - BitLocker recovery after deploy
    - Windows Hello PIN lost after imaging
    - Clearing the TPM
description: Why a deployed Windows image asks for a BitLocker recovery key or drops the Windows Hello PIN, what to do on the reference machine before capture, how to repair each after deploy, and when clearing the TPM is the right fix
context_id: tpm-bitlocker-windows-hello
tags:
    - how-to
    - windows
    - bitlocker
    - windows-hello
    - tpm
    - capture
    - deploy
    - post-download
---

# TPM, BitLocker and Windows Hello after imaging

Two things in a Windows image stop working the moment the image lands on a
different machine: **BitLocker**, which asks for a recovery key at boot, and
**Windows Hello**, which tells the user their PIN is no longer available. Both
are working as designed, both are avoidable, and both are repairable. This
page covers all three angles.

>[!info] This page describes FOS Latest from 2026-12-27
>A FOS older than 2026-12-27 refuses every partition with BitLocker data, also a
>suspended one, so decrypt it fully with `manage-bde -off C:` before a capture.

>[!warning] A PC deployed from an image of a BitLocker disk starts encrypting itself again
>Windows 11 does this by itself, minutes after the first start. Wait until it is
>done before you capture that PC. See
>[A deployed PC starts encrypting itself again](#a-deployed-pc-starts-encrypting-itself-again).

>[!note] Terms used on this page
>The **TPM** (Trusted Platform Module) is a small chip, or a firmware
>equivalent, that holds secrets *for one machine* and never hands them out
>as files. **PCRs** are the TPM's tally of what booted: firmware, Secure Boot
>keys, boot loader. A BitLocker **protector** is one way of unlocking a
>volume; the usual one is the TPM releasing the key only when the PCRs match
>what they were when the protector was made. The **recovery key** is the
>48-digit fallback protector. **Windows Hello** is the PIN, face or
>fingerprint sign-in; the PIN is not a password, it unlocks a key the TPM
>made, and that key lives only in that TPM.

## Why imaging breaks them

An image is a copy of the disk. The TPM is not on the disk. Everything Windows
sealed to the reference machine's TPM is therefore on the new machine's disk
with nothing that can open it:

| | On the reference machine | After deploy on another machine |
|---|---|---|
| BitLocker TPM protector | TPM releases the key when the PCRs match | This TPM never held the key. Windows falls back to the **recovery key** prompt |
| Windows Hello PIN | PIN unlocks a key inside the TPM | The key does not exist here. Windows reports **the PIN is no longer available** |
| A clean, unencrypted disk with no PIN enrolled | Nothing sealed | Nothing to break. Windows provisions the new TPM by itself on first boot |

The same thing happens on the *same* machine when the TPM is cleared, or when
a firmware change alters the PCRs. Enrolling Secure Boot keys changes PCR 7,
which is why [the ESP boot page](https://docs.fogproject.org/en/latest/kb/how-tos/local-esp-boot/) and
[Setup Mode enrollment](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-setup-mode-enrollment/) tell you to
suspend BitLocker first.

## What FOG does, and does not do

- **FOS refuses to capture a partition that BitLocker protects.** It never asks
  for a recovery key. What it does depends on the state of BitLocker:

  | BitLocker suspended, or no key set yet | BitLocker protection on |
  |---|---|
  | Captured without a key. See [Capture without decrypting](#capture-without-decrypting) | Refused. Suspend or decrypt first |

- **FOG never touches the TPM.** Nothing in a deploy task reads, clears or
  provisions it. The FOS kernel is built without the TPM driver, so a
  post-download script cannot reach it either.
- **A post-download script can edit files on the deployed disk**, which is
  enough to fix the Windows Hello side. See [Fix it during the deploy](#fix-it-during-the-deploy)
  below.

## Before you capture

Do this on the reference machine, before the Sysprep step in
[[capture-an-image|Capture an Image]].

**Decrypt BitLocker fully.** This is the simple way. You can also
[capture without decrypting](#capture-without-decrypting). To decrypt, run
this from an elevated command prompt:

```
manage-bde -off C:
manage-bde -status C:
```

Wait until `-status` shows `Conversion Status: Fully Decrypted` and
`Protection Status: Protection Off`. Decryption of a large disk takes a while;
the capture will fail if you start it early. Do the same for any data
volume the image carries.

**Do not enroll a Windows Hello PIN on the reference machine.** Build it as a
local administrator signing in with a password. A PIN enrolled here is
useless on every machine the image lands on, and it leaves behind the
container that produces the error instead of a clean set-up prompt.

**Keep Windows from re-encrypting behind your back.** Windows 11 turns on
device encryption by itself after setup, on hardware that supports it. It also
encrypts a new data partition on an internal disk by itself. It
stores the recovery key in the Microsoft or Entra account that signs in. To
turn BitLocker on yourself after deploy instead, set
[PreventDeviceEncryption](#stop-the-automatic-encryption) in the image before
Sysprep.

Then Sysprep and capture as usual. An image prepared this way deploys with
nothing to repair.

### Stop the automatic encryption

Do one of these on the reference PC, before Sysprep:

- **Registry value.** Windows reads it before it starts the automatic
  encryption. It is part of the image, so it also works on the deployed PCs.
  From an elevated command prompt:

  ```
  reg add HKLM\SYSTEM\CurrentControlSet\Control\BitLocker /v PreventDeviceEncryption /t REG_DWORD /d 1 /f
  ```

  Microsoft documents it under
  [Disable device encryption](https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/#disable-device-encryption).
- **Settings.** Turn off **Settings → Privacy & security → Device encryption**.
  Microsoft says that Windows then no longer turns device encryption on by
  itself. For an image, use the registry value: Microsoft does not say if the
  switch also counts for a PC deployed from the image.

The registry value does not decrypt a disk that is already encrypted. For
that, use `manage-bde -off C:`.

>[!warning]
>With the automatic encryption off, the disks of the deployed PCs are not
>encrypted until you turn BitLocker on. See
>[Turning it on, on the new machine](#turning-it-on-on-the-new-machine).
>Microsoft recommends to keep device encryption on, and does not recommend the
>registry value on
>[devices with the Recall feature](https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/oem-bitlocker#disable-bitlocker-automatic-device-encryption).

### Capture without decrypting

FOS captures a disk that has BitLocker data when the key is on the disk,
unprotected. FOS then needs no recovery key and asks for nothing. Two states
count:

- **BitLocker is on, but no key is set yet.** Windows 11 encrypts the disk
  after setup and leaves a **clear key** on it. The clear key goes away when
  the recovery key is stored in a Microsoft account, in Entra ID or in Active
  Directory. On a PC with only local accounts it stays.
- **BitLocker is suspended.** To suspend it until you resume it yourself, run
  this from an elevated command prompt:

  ```
  manage-bde -protectors -disable C: -RebootCount 0
  ```

  Resume it after the capture with `manage-bde -protectors -enable C:`.
  Without `-RebootCount 0`, Windows resumes it at the next restart.

Before the capture, `manage-bde -status C:` must show all three:

| Line | Value |
|---|---|
| `Conversion Status` | `Used Space Only Encrypted` or `Fully Encrypted` |
| `Percentage Encrypted` | `100.0%` |
| `Protection Status` | `Protection Off` |

Check every other volume of the disk too, also a new data partition: Windows can
encrypt it by itself. `manage-bde -status` without a drive letter lists all
volumes. Then shut down fully with
`shutdown /s /t 0`. A normal shutdown with Fast Startup leaves Windows
hibernated. Only a *Single Disk - Resizable* capture can use such a disk. See
[[capture-fast-startup-windows-cache|Capture of a Windows That Used Fast Startup]].

What to know about such a capture:

- **The image is stored not encrypted.** Anyone who can read the image store
  can read the files in it, as with any other image. A PC deployed from it
  starts without BitLocker.
- **FOS only reads the BitLocker partition.** It does not change it on the
  source PC.
- **A resizable image fits a smaller disk.** FOS makes the partition smaller in
  memory, and not on the disk of the source PC. When that is not possible, the
  partition keeps its full size. See
  [When the partition keeps its full size](#when-the-partition-keeps-its-full-size).
- **It applies to the Single Disk and Multiple Partition image types.** For a
  WIM image, BitLocker must be off. See
  [WIM Capture Finds a BitLocker Signature](https://docs.fogproject.org/en/latest/kb/troubleshooting/wim-capture-bitlocker/).

FOS prints this line for each such partition:

```
 * BitLocker is not active on /dev/sda3. FOS captures it without a key. The image is not encrypted.
```

![[capture-bitlocker-not-active.png|FOS capture screen: BitLocker is not active on /dev/sda3. FOS captures it without a key. The image is not encrypted.]]
*FOS found a BitLocker partition that it can read without a key.*

FOS still refuses a disk with BitLocker protection on. For every refusal and
what to do, see
[[capture-refused-bitlocker-encrypting|Capture Stops at a BitLocker Partition]].

#### When the partition keeps its full size

A *Single Disk - Resizable* capture shows one of two lines for each such
partition. With this line, the image fits a smaller disk:

```
 * /dev/sda3 is shrunk on a temporary layer in memory. The disk is not changed.
```

With this line, the disk of the target PC must have room for the full partition.
The end of the line is the reason:

```
 * /dev/sda3 keeps its size in this capture: not enough memory for a temporary layer (2310 MiB needed, 1846 MiB free).
```

![[capture-bitlocker-keeps-size.png|FOS keeps the size of /dev/sda3 because there is not enough memory]]

The capture goes on in both cases, and the image is good. On a larger disk the
partition grows.

**Why memory counts:** FOS only reads the partition, so everything that the shrink
changes goes to memory. That is the data that Windows has near the end of the
partition, and a little more. FOS also keeps 1 GiB free for the capture.

| Reason in the line | What to do for a smaller image |
|---|---|
| `not enough memory for a temporary layer (... MiB needed, ... MiB free)` | Use a PC with more memory, or decrypt with `manage-bde -off C:` first |
| `Windows did not shut it down cleanly, or it has errors` | Start Windows, run `chkdsk C: /scan`, shut down with `shutdown /s /t 0`, and capture again |
| `it cannot get smaller` | Free some space in Windows. Some volumes cannot shrink at all |
| `this FOS kernel has no layer support` | Use the FOS kernel and init of the same release. A custom kernel needs loop devices and the snapshot target of Device Mapper |
| `it is a fixed size partition`, `it is not part of this capture` | Nothing. This is normal |
| `the volume check failed`, `the shrink failed`, `it could not be mounted`, `the temporary layer could not be made` | Capture again. If the line comes back, decrypt with `manage-bde -off C:` first |

If the temporary layer fails while FOS already stores the partition, the capture
stops, and the image is not valid. Capture again.

The capture with a smaller partition was not tested on a real computer yet.

## A deployed PC starts encrypting itself again

**A PC that you deploy from an image of a BitLocker disk starts to encrypt its
disk again, by itself.** You do not have to turn anything on. In our test,
Windows 11 started within minutes of the first start.

The image holds no BitLocker, so the new disk starts without it. Windows then
sees a PC that supports device encryption, and turns it on.

This matters when you capture that PC. The typical case is: deploy an image,
make a quick change, capture again.

FOS refuses the capture until Windows is done:

```
Windows is still encrypting or decrypting it. Wait until Windows is done, then capture again.
```

**Before you capture a deployed PC:**

1. Start Windows and open a command prompt as administrator.
2. Run this command:

   ```
   manage-bde -status C:
   ```

   ![[windows-manage-bde-encryption-in-progress.png|Command Prompt output of manage-bde -status C: with Conversion Status Encryption in Progress, Percentage Encrypted 74.1% and Protection Status Protection Off]]
   *Windows is not done: do not capture yet.*

3. Wait until `Conversion Status` shows `Used Space Only Encrypted` or
   `Fully Encrypted`, and `Percentage Encrypted` shows `100.0%`.
   `Encryption in Progress` means that Windows is not done. Keep a laptop on
   its power supply: Windows can pause the encryption on battery or while
   somebody uses the PC.

   ![[windows-manage-bde-encryption-done.png|Command Prompt output of manage-bde -status C: with Conversion Status Used Space Only Encrypted, Percentage Encrypted 100.0% and Protection Status Protection Off]]
   *Windows is done: you can capture.*

4. Look at `Protection Status`. If it shows `Protection On`,
   [suspend BitLocker](#capture-without-decrypting) first.
5. Shut down fully:

   ```
   shutdown /s /t 0
   ```

6. Capture the PC.

What we saw in a test with Windows 11 on a 64 GB disk:

- FOS refused the capture while Windows was still encrypting. The disk and the
  image from before did not change. After Windows was done, the capture worked.
- The percentage does not start at 0, and it does not rise evenly. It stood at
  about 74 percent for some minutes, and then went to 100 percent quickly. A
  number that stands still for a while is normal.
- You can shut the PC down while Windows encrypts. Windows goes on by itself at
  the next start. FOS refuses the capture until it is done.

To avoid the wait, stop Windows from doing this in the image. See
[Stop the automatic encryption](#stop-the-automatic-encryption).

## After deploy: BitLocker

### Turning it on, on the new machine

The right time to enable BitLocker is after deploy, on the machine that will
keep the disk, so the protector is made by that machine's TPM. Any of these
work; pick the one your site already manages keys with:

- Group Policy or Intune/MDM encryption policy, which also escrows the
  recovery key to Active Directory or Entra.
- The FOG client running a snapin, or a script at first logon, that runs:

  ```
  manage-bde -on C: -RecoveryPassword -SkipHardwareTest
  ```

  Capture the recovery password it prints. Add `-UsedSpaceOnly` on a freshly
  deployed disk to make it fast.

>[!warning]
>Store recovery keys somewhere other than the machine. A machine you cannot
>unlock after a firmware update, a TPM clear or a motherboard swap is a
>machine you reimage, and reimaging it is what put you on this page.

### The recovery key prompt

If a machine boots to the blue BitLocker recovery screen after a deploy, a
firmware change or a TPM clear, the TPM protector no longer opens the volume.
Enter the recovery key to get in, then make a fresh TPM protector from an
elevated command prompt:

```
manage-bde -protectors -delete C: -type TPM
manage-bde -protectors -add C: -tpm
manage-bde -protectors -get C:
```

The last line should list a TPM protector alongside the numerical password.
Reboot: the volume unlocks without a prompt.

>[!tip]
>If you know a PCR change is coming, suspend first and resume afterward, and
>there is no prompt at all. `manage-bde -protectors -disable C:` before the
>change, `manage-bde -protectors -enable C:` after it. Resuming re-seals the
>key to the PCRs as they are now.

## After deploy: Windows Hello

### What the user sees

After signing in with a password, Windows shows one of:

- *Your PIN is no longer available due to a change to the security settings
  on this device. Click to set up your PIN again.*
- *Something went wrong* with a code such as `0x80090016` (keyset does not
  exist) or `0x80090010` when trying to set a new PIN.

The first is Windows noticing the mismatch and offering the fix. Clicking
through and setting a new PIN is the whole repair; the same applies to
fingerprint and face enrollment. The second means the old container is in
the way.

### Clearing the old container

Windows keeps the Hello enrollment in one folder. Removing it makes the next
sign-in behave like a machine that never had a PIN. From an elevated command
prompt:

```
sc stop NgcSvc
sc stop NgcCtnrSvc
takeown /F "%WINDIR%\ServiceProfiles\LocalService\AppData\Local\Microsoft\Ngc" /R /A /D Y
icacls "%WINDIR%\ServiceProfiles\LocalService\AppData\Local\Microsoft\Ngc" /grant Administrators:F /T
rd /S /Q "%WINDIR%\ServiceProfiles\LocalService\AppData\Local\Microsoft\Ngc"
```

Reboot, sign in with the password, and set up the PIN from
**Settings :octicons-arrow-right-24: Accounts :octicons-arrow-right-24: Sign-in
options**. On Entra-joined machines Windows Hello for Business re-registers
the new key with Entra on its own; nothing needs deleting on the identity side.

### Fix it during the deploy

The folder above is just files on the deployed disk, so FOS can remove it
before the machine ever boots Windows. That turns the error into the clean
first-time prompt on every deployed machine, with no visit and no user
confusion. Save this in the post-download script set of your storage group, as
`/opt/fog/fos-scripts/<id>/postdownload/clear-hello.sh`. An older FOS ignores
`fosscripts=` and keeps reading the share, `/images/postdownloadscripts/`. A
script that runs a file from a share reopens the hole.

```bash
#!/bin/bash
# /opt/fog/fos-scripts/<id>/postdownload/clear-hello.sh
# Remove the Windows Hello container captured with the image. The keys it
# points at live in the reference machine's TPM, so on any other machine
# the container can only produce an error. Without it, Windows offers a
# clean "set up your PIN" on first sign-in.
getPartitions "$hd"
for part in $parts; do
    ntfs-3g -o remove_hiberfile,rw "$part" /mnt >/dev/null 2>&1 || continue
    ngc=/mnt/Windows/ServiceProfiles/LocalService/AppData/Local/Microsoft/Ngc
    if [[ -d $ngc ]]; then
        echo " * Clearing Windows Hello container on $part"
        rm -rf "$ngc"
    fi
    umount /mnt
done
```

Then call it from `fog.postdownload`:

```bash
. ${postdownpath}clear-hello.sh
```

`getPartitions` and `$hd` come from the imaging environment, which the script
inherits because `fog.postdownload` is sourced. See
[[post-download-scripts|Post Download Scripts]] for the mechanism and the
other variables you can branch on if you only want this on some images.

## Clearing the TPM

Clearing wipes every key the TPM holds and puts it back to factory state.
Windows 10 and 11 provision a cleared TPM automatically on the next boot, so
for **imaging alone it is never required**: the deployed machine's TPM is
already its own, and the two repairs above do not need it. Clear it when:

- Hello still fails with `0x80090016` or *the device that is required by this
  cryptographic provider is not ready for use* after the container has been
  removed.
- The TPM is in lockout from too many failed attempts and the timeout is not
  clearing.
- The machine came from another organization's management and you want no
  trace of their keys.

>[!danger]
>Clearing the TPM destroys every BitLocker TPM protector on the machine.
>Have the recovery keys for every encrypted volume in hand, or decrypt first.
>Virtual smart cards and any other TPM-backed certificate are gone too.

It has to be done from the machine, signed in to Windows or at the firmware
setup screen. There is no way to do it from FOS, and no way to do it without
someone confirming at the keyboard on the next boot: the firmware asks
before it honors the request, precisely so that software cannot wipe a TPM
on its own.

- **From Windows:** elevated PowerShell, `Clear-Tpm`, then reboot. Or
  `tpm.msc` :octicons-arrow-right-24: **Clear TPM**. On reboot the firmware
  prompts to confirm; the key to press is on screen and differs by vendor.
- **From firmware setup:** the option sits under the security section. On
  Dell machines it is **Security :octicons-arrow-right-24: TPM 2.0 Security
  :octicons-arrow-right-24: Clear**.

After the clear, boot Windows once so it provisions the TPM, then set up
BitLocker and Hello as above.

## Quick reference

| You see | Cause | Do |
|---|---|---|
| FOS: `Found bitlocker signature in partition` at capture | BitLocker protection is on, or Windows still encrypts the disk | See [[capture-refused-bitlocker-encrypting\|Capture Stops at a BitLocker Partition]] |
| A deployed PC encrypts its disk by itself | Windows 11 turns device encryption on | Wait until it is done before a capture, or [stop it in the image](#stop-the-automatic-encryption) |
| BitLocker recovery screen after deploy | TPM protector was made by another TPM | Enter recovery key, delete and re-add the TPM protector |
| BitLocker recovery screen after a firmware or Secure Boot change | PCRs changed | Enter recovery key, re-add the protector; next time suspend first |
| *Your PIN is no longer available* | Hello key is in another TPM | Set up the PIN again when prompted |
| *Something went wrong* `0x80090016` setting a PIN | Old container in the way | Remove the `Ngc` folder, reboot, re-enroll; add the post-download script so it never recurs |
| Hello fails even after that, or TPM lockout | TPM state itself | Clear the TPM from Windows or firmware, with recovery keys in hand |
