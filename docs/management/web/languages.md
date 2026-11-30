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

The FOG web interface can show its text in several languages. Each user picks
a language on the login page. The language stays for that user's session.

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

- **On the login page:** pick the language in the **Language** list, then sign
  in.
- **The default for the login page:** set `FOG_DEFAULT_LOCALE` under **FOG
  Configuration → FOG Settings**. The login page selects this language first.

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
