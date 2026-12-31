---
title: Secure Boot Enrollment Warns That the Maker's Keys Were Not Kept
aliases:
    - Secure Boot Enrollment Warns That the Maker's Keys Were Not Kept
    - "Secure Boot keys that only this computer's maker added were not kept."
description: 'During Setup Mode enrollment, FOS warns that the db or KEK entries only the computer maker added were not kept'
context_id: secure-boot-enroll-maker-keys-not-kept
tags:
    - 1_9-changes
    - troubleshooting
    - fos
    - firmware
    - secure-boot
---

# Secure Boot Enrollment Warns That the Maker's Keys Were Not Kept

>[!info] This warning exists in FOS from the Latest release that includes fos#141. An older FOS drops these keys and shows no warning.

## Symptom

You run the Secure Boot enrollment task in Setup Mode, or register the host with enrollment on. FOS prints a warning that starts with this line:

```
Secure Boot keys that only this computer's maker added were not kept.
```

The next lines name the list, `db` or `KEK`, and one of these reasons:

- `FOS could not read the existing entries`
- `the firmware did not accept them`

## Cause

FOS adds the maker's entries to FOG's own set, writes the result, and reads it back.

- **FOS could not read the existing entries:** the variable was unreadable, or its contents were not a valid list.
- **The firmware did not accept them:** the firmware refused the longer list or stored something else, or a later key write failed. One possible reason is that the firmware has little space for variables.

FOS then writes the list with FOG's own set only. If no error follows the warning, the enrollment is complete, and Windows and FOG still boot.

What you lose depends on the list:

| List | Effect |
| --- | --- |
| `db` | A maker's recovery or diagnostic tool may not boot with Secure Boot on. |
| `KEK` | A key update that only the maker signed is refused. Updates that Microsoft signed still work. |

## Fix

If you do not need the maker's keys, you need no fix.

If you need them, use a route that does not replace the keys:

1. In the firmware setup, restore the factory Secure Boot keys.
2. Add FOG's certificate to `db` from the firmware menu, or use [MOK enrollment](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-mok-enrollment/).

See [Secure Boot: Setup Mode enrollment](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-setup-mode-enrollment/).
