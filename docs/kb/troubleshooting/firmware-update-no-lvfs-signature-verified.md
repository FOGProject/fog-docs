---
title: Firmware Update Refused - No LVFS Signature Verified
aliases:
    - Firmware Update Refused - No LVFS Signature Verified
description: The Firmware Update task prints "No firmware updates - no LVFS signature on the metadata verified" and installs nothing
context_id: firmware-update-no-lvfs-signature-verified
tags:
    - 1_6-changes
    - 1_7-changes
    - troubleshooting
    - fos
    - firmware
---

# Firmware Update Refused - No LVFS Signature Verified

>[!info] Applies to FOG 1.7 and later

## Symptom

The Firmware Update task runs "Checking the metadata signature" and it shows "Failed". FOS then prints this line, installs nothing, and completes the task:

```
 * No firmware updates: no LVFS signature on the metadata verified
```

## Cause

FOS installs an update only when the LVFS signature on the metadata verifies. See [[management/web/tasks#How FOG checks trust|Task Management]]. FOS refuses the metadata for one of two reasons:

- The FOS init has no GnuTLS support. The `jcat-tool` program of that init cannot check a PKCS#7 signature.
- The metadata that the FOG server cached is damaged, or it is not from the LVFS.

## Fix

1. Use FOS from the Latest release that includes [fos#244](https://github.com/FOGProject/fos/pull/244). It enables GnuTLS.
2. On the FOG server, delete the cached `firmware.xml.zst` and `firmware.xml.zst.jcat` in the `firmware` directory of the FOG base directory. On a default install this is `/opt/fog/firmware`. FOG downloads both files again at the next Firmware Update task.
3. Run the task again.

If the line comes back, check that the FOG server has outbound HTTPS access to `cdn.fwupd.org`. See [[management/web/tasks#The firmware cache on the FOG server|Task Management]].

## Older FOS

An older FOS init does not know the `fwupdate` mode. It stops the task with this message, installs nothing, and stores nothing:

```
Fatal Error: Unknown mode :: fwupdate
```

The message ends with the script name and the arguments that FOS passed.

The fix is the same: use FOS from the Latest release that includes fos#244.
