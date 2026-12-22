---
title: WIM Capture Finds a BitLocker Signature
aliases:
    - Found a BitLocker signature on the volume. Disable BitLocker before capturing an image.
description: Why the WinPE script stops a WIM capture when a volume carries a BitLocker signature
context_id: wim-capture-bitlocker
tags:
    - troubleshooting
    - windows
    - images
    - winpe
---

# WIM Capture Finds a BitLocker Signature

## Symptom

The WinPE script stops a capture. The message is:

```
Found a BitLocker signature on <volume>. Disable BitLocker before capturing an image.
```

The message shows on the WinPE screen and in the task log. The script opens a
command prompt. The full log is `X:\fogwinpe.log`.

This message is in FOG 1.9 and later.

## Cause

A volume of the source disk is encrypted with BitLocker. An image of an
encrypted volume is not usable. The script stops before it captures.

## Fix

- Start Windows on the source computer. Turn BitLocker off and wait until the
  decryption ends.
- Shut Windows down with `shutdown /s /t 0`.
- Start the capture again.
