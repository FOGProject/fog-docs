---
title: "Interface Languages (1.5)"
aliases:
    - "Interface Languages (1.5)"
    - 1.5/management/web/languages
    - interface-languages-versions
    - interface-languages-1.5
description: FOG 1.5 offers eight interface languages, chosen per session from a list on the login page
context_id: interface-languages
tags:
    - management
    - web-management
    - web-ui
    - 1_5-legacy
---

# Interface Languages (1.5)

>[!info] This page describes FOG 1.5.
>See the [1.6 version](https://docs.fogproject.org/en/latest/management/web/languages/) of this page for FOG 1.6.

The FOG 1.5 web interface can show its text in eight languages. Each user picks
a language on the login page. The language stays for that session only.

## The languages FOG 1.5 offers

| Code | Language | Catalog |
|---|---|---|
| `de` | Deutsch | `de_DE.UTF-8` |
| `en` | English | `en_US.UTF-8` |
| `es` | Español | `es_ES.UTF-8` |
| `fr` | Français | `fr_FR.UTF-8` |
| `it` | Italiano | `it_IT.UTF-8` |
| `ja` | 日本語 | `ja_JP.UTF-8` |
| `pt` | Português | `pt_BR.UTF-8` |
| `zh` | 中文 | `zh_CN.UTF-8` |

Any text that a catalog does not translate shows in English.

## Choosing a language

- **On the login page:** pick the language in the **Language** list, then sign
  in. The choice lasts until you sign out.
- **The default for the login page:** set `FOG_DEFAULT_LOCALE` under **FOG
  Configuration → FOG Settings**. The login page selects this language first.

FOG 1.5 has no per-user language. FOG 1.6 adds one, in **Preferences**.

## Contributing a translation

FOG 1.5 is no longer maintained, so translations go to FOG 1.6. See
[Contributing a translation](https://docs.fogproject.org/en/latest/management/web/languages/#contributing-a-translation).
