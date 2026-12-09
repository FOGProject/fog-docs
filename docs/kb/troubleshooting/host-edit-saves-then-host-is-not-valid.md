---
title: A Host Change Saves, Then Shows "Host is not valid!"
aliases:
    - Host is not valid!
    - This host name breaks the hostname rule
description: Why a change on a host's MAC Addresses tab or other tabs stayed saved while FOG showed "Host is not valid!", and what FOG shows now
context_id: host-edit-saves-then-host-is-not-valid
tags:
    - troubleshooting
    - hosts
---

# A Host Change Saves, Then Shows "Host is not valid!"

>[!info] FOG 1.6 and later
>The fix is in FOG 1.6 dev-branch builds after 2026-12-09. It ships in FOG 1.6.1.

## Symptom

On a host's edit page, you change something on a tab other than **General**,
for example you delete a MAC address on the **MAC Addresses** tab. FOG shows:

```
Host is not valid!
```

The change is saved anyway. This happens only on a host whose name breaks the
hostname rule: 1-15 letters, digits, or the characters `! @ # $ % ^ ( ) - ' { } . ~ _`.
For example, `LAB-CLASSROOM-PC-01` has 19 characters.

With the fix, FOG saves nothing and shows this message instead:

```
This host name breaks the hostname rule. Rename the host on the General tab first.
```

## Cause

FOG checks the host name when it saves the host, after the tab's own change.
The **MAC Addresses**, **Site**, **Power Management**, **Inventory Edits** and
**Service Settings** tabs write their change before that check. A host named
before FOG enforced the rule fails the check after the change is already saved.

## Fix

Update to a FOG version that has the fix. Then rename the host on the
**General** tab, and make the change again.

## Workaround on earlier versions

Rename the host on the **General** tab before you change anything on its other
tabs.
