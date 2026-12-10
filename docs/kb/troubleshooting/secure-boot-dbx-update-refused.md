---
title: Secure Boot dbx Update Refused
aliases:
    - Secure Boot dbx Update Refused
    - "cannot check FOG's Secure Boot shim; update the FOG server"
description: 'The Secure Boot dbx Update task prints a line that starts with "refused:", "skipped:" or "failed:" and writes nothing to the dbx'
context_id: secure-boot-dbx-update-refused
tags:
    - 1_6-changes
    - 1_7-changes
    - troubleshooting
    - fos
    - firmware
    - secure-boot
---

# Secure Boot dbx Update Refused

>[!info] Applies to FOG 1.7 and later, with FOS from the Latest release that includes fos#251.

## Symptom

The Secure Boot dbx Update task prints one result line, scans the host, and completes. The task writes nothing to the dbx. The line starts with `refused:`, `skipped:` or `failed:`. For example:

```
 * refused: cannot check FOG's Secure Boot shim; update the FOG server
```

## Cause

FOS checks the new dbx before it writes. A dbx update can stop the host from booting, or stop FOG from booting it with Secure Boot. FOS refuses the update when a check fails or cannot run. See [[management/web/tasks#Secure Boot dbx Update|Secure Boot dbx Update]].

## Fix

Find the line in this table. Each line is the text that FOS prints.

| Line | Cause | Fix |
|---|---|---|
| `refused: this host has a BitLocker volume` | A dbx change alters what the TPM measures. BitLocker then asks for its recovery key. | FOS has no option to skip this check. The task cannot run on this host. |
| `refused: cannot check FOG's Secure Boot shim; update the FOG server` | FOS could not get a shim from the FOG server. The server serves `MOK.der` but no shims, or a shim did not download. An older FOG server publishes no shims. | Update the FOG server with the installer. Run the task again. |
| `refused: this dbx update revokes the Secure Boot shim FOG serves; update FOG's Secure Boot binaries first` | The new dbx revokes a shim of the FOG server. The host could no longer boot FOG with Secure Boot. | Update the Secure Boot binaries of the FOG server. Run the task again. |
| `refused: this dbx update revokes a boot program on this host's disk: <file> on <device>; update it first` | The new dbx revokes a `*.efi` program on an EFI system partition (ESP) of the host. The line names the file and the ESP. | Update that boot program on the host. Run the task again. |
| `refused: cannot check <file> against the certificate revocation` | FOS could not check a boot program against an X509 entry of the new dbx. | The task cannot do the check on this host. Do not install the update with this task. |
| `refused: this dbx update holds an entry type FOS does not check` | The dbx has an entry that is not SHA256 or X509. FOS cannot tell what the entry revokes. | None. Current Microsoft dbx updates have only these two types. |
| `refused: cannot read the dbx update` | FOS could not read the update that the FOG server sent. | Run the task again. |
| `refused: the EFI system partition <device> did not mount, so its boot programs cannot be checked` | FOS mounts every ESP read-only to check its boot programs. One ESP did not mount. | Repair the ESP. Run the task again. |
| `skipped: fwupd found no Secure Boot dbx on this host` | fwupd does not list a Secure Boot dbx device on this host. | None. |
| `failed: the metadata gives no https location or no SHA-256` | The LVFS metadata for the update has no download location or no SHA-256 value. FOS does not install it. | Run the task again. |

FOS also prints `not a PE file, not checked: <file>` for a `*.efi` file that is not a program. This line is not a refusal.

## Older FOS

An older FOS init does not know the `fwdbx` mode. It stops the task with this message and writes nothing to the dbx:

```
Fatal Error: Unknown mode :: fwdbx
```

The message ends with the script name and the arguments that FOS passed. Use FOS from the Latest release that includes fos#251.
