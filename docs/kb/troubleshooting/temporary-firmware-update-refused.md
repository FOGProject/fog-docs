---
title: A Temporary Firmware Update Is Refused or Stays Open
aliases:
    - A Temporary Firmware Update Is Refused or Stays Open
    - This computer was not updated. No firmware was written
    - EFI cleanup could not be verified. The maintenance task stays open
description: 'The task log says "This computer was not updated. No firmware was written:", or the task stays open after the restart'
context_id: temporary-firmware-update-refused
tags:
    - 1_9-changes
    - troubleshooting
    - fos
    - firmware
---

# A Temporary Firmware Update Is Refused or Stays Open

>[!info] Applies to FOG 1.9 and later, with a FOS release that includes fos#319. See [[management/web/temporary-firmware-maintenance|Temporary Firmware Maintenance]].

## Symptom

One of these texts is in the task log or on the screen of the computer:

```
This computer was not updated. No firmware was written:
```

```
Not every firmware update of this computer was done:
```

```
EFI cleanup could not be verified. The maintenance task stays open.
```

## Cause

- **"No firmware was written":** FOS refused the update before it changed anything. The task is **Failed**. The lines below the text give the reason for each device.
- **"Not every firmware update":** one update went in, and another one did not. The lines give the reason.
- **"The maintenance task stays open":** after the restart, FOS could not check the update or remove its files. The task waits for another start from the network.

## Fix: the update was refused

Find the text that follows `skipped:` or `failed:`. Correct the cause, and start a new update.

### The FOG server

| Text | Fix |
|---|---|
| `the EFI helper on the FOG server is not signed by the server's own key. Run the FOG installer again to sign it` | Run the FOG installer again on the server. |
| `the FOG server's signed EFI helper or trust anchor could not be fetched` | Run the FOG installer again on the server. |
| `the FOG server's signed iPXE shim could not be fetched` | Run the FOG installer again on the server. |
| `the server did not advertise NVRAM maintenance` | Update the FOG server. |
| `the FOS fwupd build lacks scoped NVRAM staging` | Update FOS, or use an official FOS build. |
| `the server did not authorize this firmware write` | Check that the release is still approved. Start a new update. |
| `FOS got no answer to its request to write this firmware` | Check the network between the computer and the FOG server. Start the computer from the network again. |
| `could not download <file>`, `HTTP <code> for <file>` | Check that the FOG server can reach the internet, or that its firmware cache has the file. |
| `<file> does not match the SHA-256 in the signed metadata` | Remove the file from the firmware cache of the server. |

### The computer

| Text | Fix |
|---|---|
| `native NVRAM maintenance requires x64 UEFI and enforcing Secure Boot` | Turn on UEFI mode and Secure Boot in the BIOS setup. |
| `the FOG signing anchor is absent from firmware db and MOK` | Enroll the key of the FOG server. See [[1.6/kb/how-tos/secure-boot-signing\|Secure Boot signing]]. |
| `BootNext has not been tested for this device; changing BootOrder remains prohibited` | FOS does not update this model or BIOS version. Use the tool of the manufacturer. |
| `a one-time start (BootNext) is already set, and its update can still wait. Restart this computer once and try again` | Restart the computer once, and try again. |
| `this computer has no boot order (the EFI variable BootOrder is missing or not readable). Set a boot order in the BIOS setup and try again` | Set a boot order in the BIOS setup. |
| `FOS could not read the EFI variable <name>` | Restart the computer, and try again. |
| `no free boot entry` | Remove old boot entries in the BIOS setup. |
| `another fwupd capsule transaction owns EFI variable <name>` | Start the installed system, and let its own firmware update finish. |
| `fwupdtool did not finish the check in 5 minutes` | Restart the computer, and try again. |
| `one maintenance task stages one capsule. Run a new task for this device after this one` | Start a new update for this device. |
| `NVRAM delivery requires its own maintenance task` | Start a new update for this device. |

### The disk

| Text | Fix |
|---|---|
| `this host has a BitLocker volume` | Decrypt the disk first. A firmware update changes what the TPM measures. |
| `no EFI system partition` | The computer needs one EFI system partition. FOS never makes one. |
| `more than one EFI system partition` | Remove the other disk or the USB stick. |
| `the EFI system partition <device> did not mount` | Repair the partition. |
| `no mounted GPT ESP with known partition values` | The disk needs a GPT partition table. |
| `the folder EFI/fog-fwupd/<hash> of this task is already on the EFI system partition. Delete the folder, or cancel the task and make a new one` | Cancel the task, and start a new update. |
| `direct db trust, but an old shim is on the ESP`, `<path> is on the ESP already, with other content` | Delete the folder that the text names. |

### Something is left from an earlier update

These texts end with "It is from an earlier FOG firmware task. FOS keeps it, because that task can still wait for its check. Finish or cancel that task first."

| Text | Does it stop the new update? | Fix |
|---|---|---|
| `The EFI variable <name> is still on this computer.` | Yes | Finish or cancel the earlier task. Then start Linux on the computer, and run as root the two commands that the text gives. |
| `The boot entry Boot<n> (FOG Firmware Maintenance) is still on this computer.` | No | Finish or cancel the earlier task. Then remove the entry with the command that the text gives. |
| `The folder EFI/fog-fwupd/<hash> is still on the EFI system partition.` | No | Finish or cancel the earlier task. Then delete the folder. |

## Fix: the task stays open

1. Read the line before "EFI cleanup could not be verified". It gives the cause.
2. Remove other disks and USB sticks.
3. Start the computer from the network again. FOS repeats the check.

To use the computer before that, cancel the task in FOG. The computer then starts its installed system.

| Line before it | Meaning and fix |
|---|---|
| `Firmware update status 1 (<when>): the EFI helper did not give the capsule to the firmware.` | The update did not start. The old version is still installed. |
| `Firmware update status 2 (<when>): the EFI helper gave the capsule to the firmware. The installed version shows the result.` | Normal. Compare the version of the BIOS. |
| `Firmware did not consume this task's BootNext selection; the EFI helper start is unverified.` | The BIOS did not use the one-time start. If it happens again, use the tool of the manufacturer. |
| `FOS cannot read the EFI variables of this computer. Start FOS in UEFI mode.` | Set UEFI mode in the BIOS setup. |
| `BootOrder is not readable, or names only Boot<n>, so FOS did not remove Boot<n>.` | Set a boot order in the BIOS setup. FOS never leaves an empty one. |
| `The firmware refused to remove the EFI variable <name>.`, `The firmware refused to remove Boot<n>.` | Restart the computer. If the text comes back, remove the entry in the BIOS setup. |
| `FOS could not empty the folder EFI/fog-fwupd/<hash> on the EFI system partition. It holds a file that is not from FOG, or it is read-only.` | Delete the folder. |
| `FOS found more than one EFI system partition (<devices>), so it cannot tell which one holds the files of the update.` | Remove other disks and USB sticks. |

## The computer cannot be registered after a refused update

FOG keeps the temporary host for 24 hours, so you can read the report. An administrator can release it at once. See [[management/web/temporary-firmware-maintenance#Release a temporary host|Release a temporary host]].
