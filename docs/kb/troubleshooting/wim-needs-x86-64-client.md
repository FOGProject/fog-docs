---
title: WIM Imaging Needs an x86_64 Client
aliases:
    - WIM imaging needs an x86_64 client
description: Why the boot menu refuses a WIM task on an ARM or 32-bit UEFI host
context_id: wim-needs-x86-64-client
tags:
    - troubleshooting
    - windows
    - boot-menu
---

# WIM Imaging Needs an x86_64 Client

## Symptom

A host boots for a WIM deploy or capture and does not start WinPE. The boot
menu shows:

```
WIM imaging needs an x86_64 client: wimboot does not run on ARM or 32-bit UEFI.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

## Cause

FOG starts WinPE with wimboot. wimboot runs only on x86_64 firmware, BIOS or
64-bit UEFI. The host booted on ARM firmware or on 32-bit UEFI.

## Fix

- Boot the host in 64-bit UEFI or BIOS mode, if its firmware has one.
- If the host has only ARM or 32-bit UEFI firmware, image it with a Partclone
  image instead.
