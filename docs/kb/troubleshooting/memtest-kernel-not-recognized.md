---
title: FOG_MEMTEST_KERNEL Shows "This name is not a recognized file in the boot directory"
aliases:
    - This name is not a recognized file in the boot directory
    - mt86plus_x86_64 not recognized
    - Memtest86+ classified as a kernel
description: Why FOG 1.6.1 warns on the default FOG_MEMTEST_KERNEL value mt86plus_x86_64, and why the memory test still boots
context_id: memtest-kernel-not-recognized
tags:
    - troubleshooting
    - settings
    - boot-menu
---

# FOG_MEMTEST_KERNEL Shows "This name is not a recognized file in the boot directory"

>[!info] FOG 1.6 and later
>Fixed in FOG 1.6 dev-branch builds after the fix for [issue #2241](https://github.com/FOGProject/fogproject/issues/2241) merges. It reaches stable with the next monthly stable release.

## Symptom

In **FOG Configuration → FOG Settings**, the `FOG_MEMTEST_KERNEL` field shows this warning under its value:

```
This name is not a recognized file in the boot directory.
```

The value is `mt86plus_x86_64`, the default that FOG installs. The file exists in the boot directory and downloads over HTTP.

## Cause

FOG reads each file in the boot directory to decide what it is: a FOS kernel, a FOS init, or a boot payload. `FOG_MEMTEST_KERNEL` lists boot payloads only.

Memtest86+ 6.0 and later is built to boot like a Linux kernel. It has the same headers as a kernel. FOG therefore classified it as a FOS kernel, and the setting did not list it.

## Fix

Update to a FOG version that has the fix. FOG now reads the version text inside the file. Memtest86+ reports its own name and version, for example `Memtest86+ v9.00`, and a Linux kernel reports a release number. FOG classifies the file again on the next page load, so the warning goes away without other action.

## Workaround on earlier versions

No action is needed. The warning comes from the settings page only. The boot menu uses the value of `FOG_MEMTEST_KERNEL` as it is, so **Run Memtest86+** still loads `mt86plus_x86_64`.

Do not change the value to clear the warning.

## See also

- [[management/fos/using-fog-boot-menu|Using the FOG Boot Menu]]
