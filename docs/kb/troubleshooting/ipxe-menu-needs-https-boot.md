---
title: iPXE Menu Says "This menu item needs HTTPS boot"
aliases:
    - This menu item needs HTTPS boot
    - Password-protected menu refused after Return
description: Why a password-protected iPXE menu item is refused after a custom item returns to the main menu, and how to keep HTTPS
context_id: ipxe-menu-needs-https-boot
tags:
    - troubleshooting
    - ipxe
    - boot-menu
    - passwords
---

# iPXE Menu Says "This menu item needs HTTPS boot"

>[!info] Applies to FOG 1.6 and later.

## Symptom

A password-protected menu item opens the first time. You go back to the main
menu with a custom **Return** item. You open the protected item again, and the
screen shows:

```
This menu item needs HTTPS boot. Ask your FOG administrator.
```

## Cause

FOG builds each menu with the protocol of the request that asked for it.
Every line FOG writes uses `${boot-url}`, so a menu that FOG reaches over
HTTPS stays on HTTPS.

A custom item that goes back to FOG over a fixed `http://` address breaks
this. For example:

```
chain http://${fog-ip}/${fog-webroot}/service/ipxe/boot.php?mac=${net0/mac}
```

After that line, the menu is on HTTP. FOG does not ask for a password over
HTTP, because the password would cross the network as plain text. So the
protected item is refused.

## Fix

Change the custom item to use `${boot-url}`:

```
chain -ar ${boot-url}/service/ipxe/boot.php
```

`${boot-url}` is set at the top of every FOG menu, with the protocol that the
menu came over.

On FOG 1.6 dev-branch builds after 2026-12-04, the menu item check warns about
such a line when you save the item. The warning gives the line number. It
does not block the save, and FOG does not change the script. See
[[ipxe#Checking a menu item's labels|Checking a menu item's labels]].

On builds after 2026-12-05, the **Parameters** editor lists the fixes under the
warning. Each fix has a **Copy** button. For a `chain` to `boot.php`, the first
fix is the whole line above. The other fix keeps the arguments and the `||`
handler of your line, and changes only the address. For example, this line:

```
chain http://${fog-ip}/${fog-webroot}/service/ipxe/boot.php?mac=${net0/mac} || goto fog.back
```

gets this address as the fix. Paste it in place of the old address:

```
${boot-url}/service/ipxe/boot.php?mac=${net0/mac}
```

See [[ipxe#Copy a fix for the HTTP return warning|Copy a fix for the HTTP return warning]].
