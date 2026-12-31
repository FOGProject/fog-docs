---
title: Interface Languages
aliases:
    - Interface Languages
    - Languages
    - Translations
    - FOG_DEFAULT_LOCALE
    - 1.6/management/web/languages
    - interface-languages-versions
description: which languages the FOG 1.6 web interface offers, how each user sets their own, and how to contribute a translation
context_id: interface-languages
tags:
    - management
    - web-management
    - web-ui
---

# Interface Languages

>[!info] This page describes FOG 1.6.
>On 1.6 each user sets their own language in **Preferences**, and the login
>page has no language list. See the
>[1.5 version](https://docs.fogproject.org/en/1.5/management/web/languages/) of this page for FOG 1.5.

The FOG web interface can show its text in several languages. Each user sets
their own language in **Preferences**. The login page, and every user who sets
none, use the install's default language.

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
translate shows in English. The full Polish translation ships in FOG 1.7.0.
On FOG 1.6.1 and earlier, the Polish catalog is
empty, so Polski shows English.

## Choosing a language

- **Your language:** open the user menu, select **Preferences**, and pick a
  language under **Language**. Then select **Save**. FOG applies it at once,
  and at each sign-in after that. This works for every sign-in method:
  password, LDAP, OIDC, and **Remember Me**.
- **The install's default:** set `FOG_DEFAULT_LOCALE` under **FOG
  Configuration → FOG Settings**. The login page uses this language. So does
  every user who leaves **Language** at **Server default**.

Each user's language applies to their own account only. An administrator who
impersonates a user and saves a language changes that user's language, not
their own.

The language applies only to the web interface. FOS, the iPXE menu, the FOG
agent and API calls made with a token answer in English.

>[!note] Upgrading from an earlier build
>Earlier builds put a language list on the login page, and it applied for one
>session. An OIDC sign-in never shows the login page, so those users could
>not pick a language. That list is gone. Users who used it pick their language
>once in **Preferences**.

## Contributing a translation

The easiest way is
[Weblate](https://hosted.weblate.org/projects/fogproject/web-interface/). You
translate in the browser, and you need no Git. The translations go into the next
FOG release.

You can also change the file yourself.

Each language is one gettext catalog. The catalog lives at
`packages/web/management/languages/<locale>.UTF-8/LC_MESSAGES/messages.po` in
the [fogproject repository](https://github.com/FOGProject/fogproject).

To improve a language that FOG already offers:

1. Edit the `msgstr` entries in that language's `messages.po`. Poedit and
   similar tools read the file directly.
2. Check the file with `msgfmt -c messages.po`.
3. Open a pull request against the newest `working-*` branch. Weblate uses the same
   branch.

The installer compiles each `messages.po` into `messages.mo`. Do not commit the
`.mo` file.

To add a language that FOG does not offer yet, open an issue on the
fogproject repository. The language also needs a small code change, and a
maintainer makes it.
