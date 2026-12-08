---
title: Quick Registration Reports a MAC Conflict, or Leaves Out the Secondary MACs
aliases:
    - Quick Registration Reports a MAC Conflict, or Leaves Out the Secondary MACs
    - MAC address is already in use by another host after Done, without imaging
    - Quick Registration host shows only its primary MAC
description: Quick Registration prints "MAC address is already in use by another host" after the host is created, and a host from a profile or auto-populate keeps only its primary MAC
context_id: quick-registration-mac-conflict-and-missing-macs
tags:
    - troubleshooting
    - hosts
    - registration
    - primary-mac
---

# Quick Registration Reports a MAC Conflict, or Leaves Out the Secondary MACs

This page covers two symptoms of the same code path in Quick Registration. The first is a message that reports a conflict that does not exist. The second is a host that is missing its secondary MAC addresses.

>[!info] Fixed in FOG 1.6 dev-branch
>On `dev-branch` now; in stable with the next release. Servers on an older build have both problems. See [[#Workaround]].

## Symptom

You see one or both of these:

- A machine registers with Quick Registration. The host is created, but the FOS screen shows `Done, without imaging!MAC address is already in use by another host:` followed by the machine's own MAC address and host name.
- A machine with two or more network adapters registers with a Quick Registration profile or with auto-populate (`FOG_QUICKREG_AUTOPOP`). The new host shows only its primary MAC address on the **MAC/WOL** tab.

## Cause

When no profile applies and `FOG_QUICKREG_AUTOPOP` is off, FOG runs the manual Quick Registration and creates the host. The old code then kept going and tried to create the same host a second time. FOG correctly refused the second attempt, because the MAC address now belonged to the first host. FOG printed that refusal after the success message. The check is correct. The host was already created, so the registration worked.

The profile and auto-populate path never added the secondary MAC addresses. The manual path and the full registration path did add them. A host that registered through a profile or auto-populate kept only its primary MAC.

## Fix

Quick Registration now stops after it creates the host, so the message does not appear. The profile and auto-populate path now adds the secondary MAC addresses after it saves the host. The fix is in FOG 1.6 `dev-branch`.

## Workaround

For the message, no action is needed. The host exists and is complete. Ignore the message.

For the missing MAC addresses, add them to each host by hand:

1. Open **Host Management** in the web UI, then **List All Hosts**.
2. Open the host.
3. Open the **MAC/WOL** tab.
4. Enter the missing MAC address in the add field. Then click **Add**.
5. Repeat for each missing MAC address.

## Related

- [[1.6/management/web/hosts|Host Management]]
- [[quick-registration-duplicate-host-names|Two hosts get the same name with Quick Registration]]
