---
title: Secure Boot Enrollment Says "Already Trusted" and the Machine Stays in Setup Mode
aliases:
    - Secure Boot Enrollment Says Already Trusted in Setup Mode
    - "This certificate is already trusted by this machine. Nothing to do."
description: 'In Setup Mode, the Secure Boot enrollment task says the certificate is already trusted, writes no platform key, and the machine stays in Setup Mode'
context_id: secure-boot-enroll-already-trusted-setup-mode
tags:
    - 1_9-changes
    - troubleshooting
    - fos
    - firmware
    - secure-boot
---

# Secure Boot Enrollment Says "Already Trusted" and the Machine Stays in Setup Mode

>[!info] Fixed in FOS from the Latest release that includes fos#278. It affects FOG 1.6 and later with an older FOS.

## Symptom

The machine is in Setup Mode. You run the Secure Boot enrollment task, or register the host with enrollment on. FOS prints:

```
 * This certificate is already trusted by this machine. Nothing to do.
```

The host shows as trusted in FOG. But the firmware still reports Setup Mode, and Secure Boot does not enforce.

## Cause

FOS checked whether the machine already trusts FOG's certificate before it checked for Setup Mode. The certificate can still be in `db` or in `MokList` from an earlier enrollment. For example, a firmware "Reset to Setup Mode" can clear only the platform key (PK). FOS then stopped and did not write the PK. In Setup Mode the firmware enforces nothing, so the old certificate did not make the machine trusted.

## Fix

Update FOS to the Latest release, then run the enrollment task again. In Setup Mode, FOS now always writes PK, KEK and `db`. That write replaces PK. It keeps the maker's entries that are still in `db` and KEK. See [Secure Boot: Setup Mode enrollment](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-setup-mode-enrollment/).

**Workaround for an older FOS:** in the firmware setup, clear the Secure Boot keys, or remove FOG's certificate from `db`. Then run the task again.
