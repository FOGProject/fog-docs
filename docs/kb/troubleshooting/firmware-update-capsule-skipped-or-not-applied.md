---
title: Firmware Update Skips a Capsule or the Capsule Is Not Applied
aliases:
    - Firmware Update Skips a Capsule or the Capsule Is Not Applied
    - the firmware did not apply the capsule
description: 'The Firmware Update task prints "skipped:" for a BIOS or UEFI capsule, or "failed: the firmware did not apply the capsule" after the reboot'
context_id: firmware-update-capsule-skipped-or-not-applied
tags:
    - 1_6-changes
    - 1_7-changes
    - troubleshooting
    - fos
    - firmware
---

# Firmware Update Skips a Capsule or the Capsule Is Not Applied

>[!info] Applies to FOG 1.7 and later, with FOS from the Latest release that includes fos#251.

## Symptom

A Firmware Update task shows one of these results for a BIOS or UEFI device:

```
 * <device>: skipped: this host has a BitLocker volume
```

```
 * <device>  <old version> -> <new version>  failed: the firmware did not apply the capsule
```

The first line means FOS did not stage the capsule. The second line means the host rebooted, and the device still had the old version.

## Cause

FOS cannot apply a capsule itself. It stages the capsule on the EFI system partition (ESP), and the firmware applies it at the next start. See [[management/web/tasks#BIOS and UEFI capsule updates|BIOS and UEFI capsule updates]].

FOS skips a capsule when a check fails. FOS never reboots without a reason.

## Fix

For a `skipped:` line, find the reason in this table.

| Line | Fix |
|---|---|
| `skipped: this host has a BitLocker volume` | FOS has no option to skip this check. A capsule changes what the TPM measures. |
| `skipped: no EFI system partition` | The host must have exactly one ESP. FOS never creates one. |
| `skipped: more than one EFI system partition` | The host must have exactly one ESP. FOS cannot tell which ESP the firmware reads. |
| `skipped: the EFI system partition <device> did not mount` | Repair the ESP. Run the task again. |
| `skipped: the firmware does not take capsule updates from disk` | The device does not report capsule-on-disk support. FOS cannot stage a capsule for it. |
| `skipped: this pass checks the capsules staged before the reboot; run the task again` | Start the task again. The run after a reboot only checks the staged capsules. |

For `failed: the firmware did not apply the capsule`:

1. Check that the host network booted after the reboot. Some BIOS updates reset the boot order. The task stays open until the host network boots again, or until you cancel it.
2. Check the version of the device on the **Firmware** tab of the host.
3. If the version is still old, the firmware did not apply the capsule. Run the task again. FOS removed the marker, so it stages the capsule once more.

If FOS cannot write the marker file, the result starts with `staged, not checked`. The firmware still applies the capsule at the next start. FOS does not check the result. Run the task again after the restart to check it.

In FOG 1.9 and later, the task ends as **Failed** when nothing was installed, and the task log has the reason. See [[management/web/tasks#How the task ends|How the task ends]]. Two more lines can show there:

| Line | Fix |
|---|---|
| `not confirmed: ...` | FOS checked three times after the restart and got no clear result. Look at the **Firmware** tab of the host, then run the task again. |
| `FOS could not read its note of the firmware update after the restart` | The marker file was damaged. Run the task again. |

## Older FOS

An older FOS skips every capsule. It prints "skipped: uefi_capsule is not part of this task" and goes on. Use FOS from the Latest release that includes fos#251.
