---
title: The Keyboard Focus Goes to the Top of the Page After a Dialog
aliases:
    - Keyboard focus lost after a dialog
description: After you close a dialog that you opened from a button menu below a list, Tab starts at the top of the page. Fixed on the Beta line (1.9)
context_id: keyboard-focus-lost-after-menu-dialog
tags:
    - troubleshooting
    - web-ui
    - kb
---

# The Keyboard Focus Goes to the Top of the Page After a Dialog

>[!info] Fixed on the Beta line (1.9)
>Earlier versions still do this.

## Symptom

You work with the keyboard. You open a dialog from a menu of a button below a list, such as
**Queue Task**, and close it with **Cancel** or Esc. Then Tab starts again at the top of the page.

## Cause

The browser gives the focus back to the menu item that opened the dialog. The menu is closed by
then, so the item is hidden and cannot take the focus.

## Fix

Update the FOG server to a version that has the fix. The focus then goes to the arrow that opens
the menu.

## Workaround on earlier versions

Press Tab from the top of the page until you are at the button again.
