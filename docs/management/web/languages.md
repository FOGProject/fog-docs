---
title: Interface Languages
description: FOG 1.6 sets the language per user in Preferences and adds Basque and Polish; FOG 1.5 picks it per session on the login page
context_id: interface-languages-versions
tags:
    - version-chooser
    - management
    - web-management
    - web-ui
---

# Interface Languages

FOG 1.6 sets the interface language per user, in **Preferences**, and it
applies at every sign-in, OIDC included. The login page has no language list
and uses `FOG_DEFAULT_LOCALE`. FOG 1.5 has a language list on the login page,
and the choice lasts one session. FOG 1.6 also adds Basque and Polish.

- [[1.6/management/web/languages|Interface Languages (1.6)]]
- [[1.5/management/web/languages|Interface Languages (1.5)]]

>[!info] Which version am I on?
>Check **FOG Configuration → FOG Settings → General → FOG_VERSION** in the
>web UI, or the version string printed at the top of `installfog.sh`.
