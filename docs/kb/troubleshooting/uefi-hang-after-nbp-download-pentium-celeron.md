---
title: UEFI Client Hangs After "Succeed to download NBP file" (Pentium and Celeron)
aliases:
    - Succeed to download NBP file
    - NBP file downloaded successfully
    - iPXE hangs before banner
description: Why some UEFI clients hang right after the NBP download with iPXE v2.0.0-fog.10, and how to fix it
context_id: uefi-hang-after-nbp-download-pentium-celeron
tags:
    - troubleshooting
    - ipxe
    - uefi
---

# UEFI Client Hangs After "Succeed to download NBP file" (Pentium and Celeron)

## Symptom

A UEFI client downloads the iPXE binary and then stops. The firmware shows
one of these lines, and nothing follows:

```
Downloading NBP file...
Succeed to download NBP file.
```

```
NBP file downloaded successfully.
```

There is no iPXE banner. On some models the screen goes black. The TFTP log
shows the client fetch `snponly.efi` or `ipxe.efi`, then no further request:
no `autoexec.ipxe`.

Other models on the same network boot normally. Secure Boot makes no
difference. A newer BIOS does not help.

## Cause

iPXE `v2.0.0-fog.10` was built with a compiler that targets newer CPUs by
default. Its 64-bit `.efi` binaries use instructions (BMI2) that Pentium and
Celeron CPUs do not have. Such a client stops on the first one, before iPXE
can print anything. Core i3, i5 and i7 CPUs have these instructions, so the
same model with a Core CPU boots normally.

Reported on Dell OptiPlex 3050 and 3080. Any UEFI client with a Pentium,
Celeron or older CPU can be affected. BIOS (legacy) clients and 32-bit UEFI
are not affected.

## What to do

Update to a FOG version that pins iPXE `v2.0.0-fog.11` or later.

Until then, replace `snponly.efi` (or `ipxe.efi`) in the TFTP root with the
same file from iPXE `v2.0.0-fog.9`. The installer reports it as one of "your
own copies" and keeps it. With the same release, it also keeps it after
signing it for Secure Boot. Before that release, the next install replaces
it, so copy it back after each install.

## Fixed in

The fix is on `dev-branch` now. It reaches `stable` with the next release
after 1.7.0. (fogproject#2716, fog-ipxe#16)
