---
title: Two hosts get the same name with Quick Registration
aliases:
    - Two hosts get the same name with Quick Registration
    - Quick Registration duplicate host names
    - Quick Registration same host name
description: Machines that quick-register at the same moment can get the same host name, because they read the same FOG_QUICKREG_SYS_NUMBER
context_id: quick-registration-duplicate-host-names
tags:
    - troubleshooting
    - hosts
    - registration
---

# Two hosts get the same name with Quick Registration

Two hosts get the same name with Quick Registration. This happens when several machines quick-register at the same moment.

>[!info] Fixed in FOG 1.6 dev-branch builds after 2026-11-29
>Builds before that date have this problem. See [[#Workaround for older versions]].

## Symptom

You register many machines at once with **Quick Registration and Inventory**. The host name comes from the `FOG_QUICKREG_SYS_NAME` pattern, for example `PC-****`. Afterward, the host list shows two or more hosts with the same name, for example two hosts named `PC-0042`.

## Cause

Quick Registration builds each name from the setting `FOG_QUICKREG_SYS_NUMBER`. The old code read the number, saved the host, and only then wrote the next number back.

When several machines register at the same moment, each one reads the same number before any of them saves. Each machine then builds the same name. Host names have no unique index in the database, so the server accepts all of the hosts.

## Fix

Each machine now claims its number on the server in one step. No two machines can claim the same number. The fix is in FOG 1.6 dev-branch builds after 2026-11-29.

If the claim fails, FOG writes a message to its log and uses the stored number. A name that already exists is skipped, and FOG tries the next number.

## Workaround for older versions

Use one of these methods:

- Register the machines a few at a time, not all at once.
- Rename the duplicates after the registration.

To find the duplicates:

1. Open **Host Management** in the web UI, then **List All Hosts**.
2. Sort the list by name.
3. Look for two rows with the same name.
4. Open each duplicate, and change its name. Then click **Update**.

## Related

- [[1.6/management/web/hosts|Host Management]]
