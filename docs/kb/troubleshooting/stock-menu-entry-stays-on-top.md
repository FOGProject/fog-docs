---
title: Run Memtest86+ (or another stock entry) stays on the top boot menu instead of in Tools, Imaging or Secure Boot Enrollment
aliases:
    - Memtest86+ stays on the top boot menu
    - Stock boot menu entry not in its submenu
description: Why a stock boot menu entry stays on the top menu instead of in its submenu, and how to move it
context_id: stock-menu-entry-stays-on-top
tags:
    - troubleshooting
    - boot-menu
    - ipxe
---

# Run Memtest86+ (or another stock entry) stays on the top boot menu instead of in Tools, Imaging or Secure Boot Enrollment

## Symptom

A stock entry, for example **Run Memtest86+**, is on the top boot menu. It is
not in **Tools**, **Imaging** or **Secure Boot Enrollment**.

## Cause

A save on the entry's edit page stored empty arguments for the entry. The
update that moves stock entries into submenus skipped an entry with empty
arguments. FOG boots the entry the same way with or without the save.

## Fix

Upgrade to a build that has the fix
([FOGProject/fogproject#4191](https://github.com/FOGProject/fogproject/issues/4191)),
then run the schema update.

The schema update moves these entries if they have empty arguments and you did
not change them:

| Submenu | Entries |
|---|---|
| **Imaging** | **Deploy Image**, **Deploy Image by PIN**, **Join Multicast Session**, **Join Multicast Session by PIN** |
| **Secure Boot Enrollment** | **Enroll Secure Boot Key (MOK attended setup)** |
| **Tools** | **Run Memtest86+**, **Firmware Inventory**, **Firmware Update**, **Update Product Key** |

If your server has a **WinPE** submenu that is still unchanged on the top menu,
it moves into **Imaging** too. This happens only when the schema update also
moves one of the entries above into **Imaging**.

## Why an entry can still be on the top menu

The schema update leaves an entry where it is in these cases:

- You changed the entry. For example, you changed its description, its
  parameters, its arguments or which hosts see it, you made it the default
  item, or you gave it a hotkey.
- The entry has the order number that FOG gives it in its submenu. FOG reads
  this as an entry that you put back on the top menu.
- The submenu has a menu password or a network scope. The entry would then
  take that password or scope.
- You changed the submenu itself, for example its description or which hosts
  see it.

To move such an entry, use the workaround below. FOG does not let you move the
default item into a submenu. Make another item the default first.

## An entry that you moved back to the top moves again

An entry can move once more if you dragged it back to the top menu and then
saved it on its edit page. Drag it back to the top menu again.

## Workaround for older builds

Drag the entry into its submenu on the **Order Boot Menu** page, then save the
order. See
[The Order Boot Menu page](https://docs.fogproject.org/en/latest/management/fos/using-fog-boot-menu/#the-order-boot-menu-page).

An entry in a submenu is subject to that submenu's menu password and network
scope. Check them before you move the entry.

## See also

- [[kb/customization/ipxe#Submenus|Submenus]]
