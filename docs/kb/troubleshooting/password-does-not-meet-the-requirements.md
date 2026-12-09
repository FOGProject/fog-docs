---
title: Password "Does not meet the requirements."
aliases:
    - Does not meet the requirements.
    - Unable to set user passwords
    - FOG_USER_VALIDPASSCHARS
description: Why every password is refused on the User page, and how to fix the FOG_USER_VALIDPASSCHARS setting
context_id: password-does-not-meet-the-requirements
tags:
    - troubleshooting
    - users
    - passwords
    - settings
---

# Password "Does not meet the requirements."

## Symptom

You set a password for a FOG user, or you create a new user. Every password
is refused, however simple or complex, with this message under the password
field:

```
Does not meet the requirements.
```

## Cause

The setting `FOG_USER_VALIDPASSCHARS` (**FOG Configuration → FOG Settings →
User Management**) is a regular expression. The browser tests every password
against it.

The name reads like a list of allowed characters. A list typed there, such
as `1234567890ABC...xyz_()!@#$%^&*-=+`, is a pattern that no password can
match. In it, `$` means "end of text" and has more text after it.

## Fix

FOG Settings now refuses a value for `FOG_USER_VALIDPASSCHARS` that no
password can match, or that does not compile. It also refuses PCRE syntax
that the browser reads differently (`\A`, `\z`, `\p`, `[[:alpha:]]`, `(?i)`).
It shows why. The fix
is on `dev-branch` now (FOG 1.6, 2026-12-07), and it reaches `stable` with
the next release.

A value saved before the fix stays in place. Correct it as described below.

## Workaround for older versions

Set `FOG_USER_VALIDPASSCHARS` back to the default, `(?=.*){4,}`. That
pattern accepts any password. Set the minimum length with
`FOG_USER_MINPASSLENGTH`.

To require character types, use lookaheads. For example, this requires a
lowercase letter, an uppercase letter, and a digit:

```
^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$
```

See [[users#password-rules|Password rules]].
