---
title: Using the FOG Boot Menu
description: The boot menu is effectively the same on both versions — 1.6 renamed the page
context_id: using-fog-boot-menu-versions
tags:
    - version-chooser
    - management
    - fos
    - fos-management
    - boot-menu
    - ipxe
---

# Using the FOG Boot Menu

The menu and its entries are substantially the same on both versions. 1.6
renamed this page from *Client Side Tasks*, and the **Enroll Secure Boot Key**
entry — which originated in 1.6.0 — has since been ported back to the 1.5.x
line, so it is available on either version.

- [[1.6/management/fos/using-fog-boot-menu|Using the FOG Boot Menu (1.6)]]
- [[1.5/management/fos/using-fog-boot-menu|Using the FOG Boot Menu (1.5)]]

>[!info] Which version am I on?
>Check **FOG Configuration → FOG Settings → General → FOG_VERSION** in the
>web UI, or the version string printed at the top of `installfog.sh`.


## Secure Boot during registration in FOG 1.9

When both the FOG server and FOS support the feature, the administrator can
enable **FOG_REGISTRATION_SB_SETUP** under **FOG Boot Settings**. After
successful Full Registration, Quick Registration, or a Quick Registration
Profile, FOS can enroll Secure Boot keys when the machine is in UEFI Setup
Mode. A technician enters Setup Mode in the firmware first. Keep the
BitLocker recovery key handy and check any OEM trust requirements before
using this option.

FOS verifies the platform key by reading it back. If it attempted a firmware
write, the client reboots before any deployment. The host record can show
`registration` as the source of the reported key installation. Verify Secure
Boot and the boot chain after the restart. The explicit `sbenroll=true` boot
argument can still prompt for MOK in User Mode. With the web option enabled,
a refusal to register skips enrollment even with that argument. In Setup Mode,
a missing manifest stops enrollment before any write. FOS presents the nonce
from the registration reply when reporting the result. The host record
reflects the client's report. See
[[kb/how-tos/secure-boot-setup-mode-enrollment#enroll-during-registration-in-fog-19|Setup Mode enrollment during registration]].
