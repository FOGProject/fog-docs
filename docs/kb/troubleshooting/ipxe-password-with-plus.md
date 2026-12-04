---
title: iPXE Menu Refuses a Password That Contains "+"
aliases:
    - That password is not valid
    - iPXE password plus sign
description: Why a correct password that contains "+" is refused at the iPXE boot menu, and what to do on older versions
context_id: ipxe-password-with-plus
tags:
    - troubleshooting
    - ipxe
    - boot-menu
    - passwords
---

# iPXE Menu Refuses a Password That Contains "+"

## Symptom

You type the correct password at the iPXE boot menu, and FOG refuses it.

For a menu item password, the screen shows:

```
That password is not valid.
```

For a FOG user login at the menu (for example **Deploy Image** or
**Join Multicast Session**), the login fails as an invalid login.

The password contains a plus sign (`+`). Other characters, such as `!`, `&`,
`$`, `%`, `#`, quotes and spaces, are not affected.

## Cause

iPXE sends what you type to the FOG server as a web form. iPXE does not encode
the `+` character in that form. The server reads an unencoded `+` as a space.
So `a+b` reached FOG as `a b`, and the password did not match.

The same applies to every value you type at the iPXE menu: a product key and a
multicast session name too.

## Fix

FOG now reads the values that iPXE sends exactly as typed, so a `+` stays a
`+`. The fix is on `dev-branch` now (FOG 1.6, 2026-12-04), and it reaches
`stable` with the next release.

## Workaround for older versions

Use a password without a `+`:

- For a menu item password, set a new password on the item in
  **iPXE Menu → (item) → Password**.
- For a FOG user who signs in at the iPXE menu, change that user's password.

A password that contains a space works on every version.
