---
title: Interface Languages
aliases:
    - Interface Languages
    - Languages
    - Translations
    - FOG_DEFAULT_LOCALE
description: which languages the FOG web interface offers, how to choose one, and how to contribute a translation
context_id: interface-languages
tags:
    - management
    - web-management
    - web-ui
---

# Interface Languages

The FOG web interface can show its text in several languages. Each user sets
their own language in **Preferences**. Users who set none, and the login page,
use the install's default language.

## The languages FOG offers

| Code | Language | Catalog |
|---|---|---|
| `de` | Deutsch | `de_DE.UTF-8` |
| `en` | English | `en_US.UTF-8` |
| `es` | Español | `es_ES.UTF-8` |
| `eu` | Euskal | `eu_ES.UTF-8` |
| `fr` | Français | `fr_FR.UTF-8` |
| `it` | Italiano | `it_IT.UTF-8` |
| `ja` | 日本語 | `ja_JP.UTF-8` |
| `pl` | Polski | `pl_PL.UTF-8` |
| `pt` | Português | `pt_BR.UTF-8` |
| `zh` | 中文 | `zh_CN.UTF-8` |

A catalog does not have to be complete. Any text that a catalog does not
translate shows in English.

>[!note] Polish is new in FOG 1.6
>Polish is in the list from FOG 1.6 onward. Its catalog starts empty, so the
>interface shows English until the translation is added.

## Choosing a language

- **Your language:** open the user menu, select **Preferences**, and pick a
  language under **Language**. Then select **Save**. FOG applies it at once,
  and at each sign-in after that. This works for every sign-in method:
  password, LDAP, OIDC, and **Remember Me**.
- **The install's default:** set `FOG_DEFAULT_LOCALE` under **FOG
  Configuration → FOG Settings**. The login page uses this language. So does
  every user who leaves **Language** at **Server default**.

Each user's language applies to their own account only.

>[!note] FOG 1.6 and later
>The language in **Preferences** is new in FOG 1.6. Earlier versions put a
>language list on the login page instead, which an OIDC sign-in never shows.

## Contributing a translation

Each language is one gettext catalog. The catalog lives at
`packages/web/management/languages/<locale>.UTF-8/LC_MESSAGES/messages.po` in
the [fogproject repository](https://github.com/FOGProject/fogproject).

To improve a language that FOG already offers:

1. Edit the `msgstr` entries in that language's `messages.po`. Poedit and
   similar tools read the file directly.
2. Check the file with `msgfmt -c messages.po`.
3. Open a pull request against `dev-branch`.

The installer compiles each `messages.po` into `messages.mo`. Do not commit the
`.mo` file.

To add a language that FOG does not offer yet, open an issue on the
fogproject repository. The language also needs a small code change, and a
maintainer makes it.
