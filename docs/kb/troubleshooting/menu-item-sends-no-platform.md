---
title: A Custom Menu Item Sends No Computer Fields or Platform
aliases:
    - EFI Computer Gets the BIOS Exit Type After a Menu Item
    - Menu Item Sends No sysuuid
description: Why FOG got no SMBIOS fields or platform from a custom iPXE menu item, and used the BIOS exit type for an EFI computer
context_id: menu-item-sends-no-platform
tags:
    - troubleshooting
    - boot-menu
    - ipxe
---

# A Custom Menu Item Sends No Computer Fields or Platform

## Symptom

You select a menu item that has its own **Menu Parameters** with a `params`
line. You see one of these:

- An EFI computer gets the BIOS exit type after the item.
- FOG does not get the SMBIOS fields of the computer, such as the UUID or the
  serial number.

## Cause

FOG added the SMBIOS fields at the end of the script. The script stops its
list of fields at the first absent network card. So most computers did not send
them. The script did not send `platform` or `buildarch`.

## Fixed in

The fix is on `dev-branch` now (FOGProject/fogproject#3558). It is in stable
with the next release.

FOG now adds these fields right after the `params` line. It does not add a
field that the item sends itself. An item with no `params` line does not
change. You do not have to edit your menu items.

## Workaround for older versions

Add these lines to **Menu Parameters**, right after the `params` line:

```
param platform ${platform}
param buildarch ${buildarch}
param sysuuid ${uuid}
param sysserial ${serial}
param mbserial ${board-serial}
param caseasset ${asset}
```
