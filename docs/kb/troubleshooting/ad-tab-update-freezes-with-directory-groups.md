---
title: Host Active Directory Tab Freezes on Update With the Directory Groups Plugin
aliases:
    - Host Active Directory tab Update does nothing
    - AD tab form stays greyed out after Update
    - "Cannot read properties of null (reading 'length')"
description: With the Directory Groups plugin active, Update on a host's Active Directory tab locks the form and saves nothing. The cause, the fixed-in version, and a workaround
context_id: ad-tab-update-freezes-with-directory-groups
tags:
    - troubleshooting
    - hosts
    - active-directory
    - plugins
    - web-ui
---

# Host Active Directory Tab Freezes on Update With the Directory Groups Plugin

>[!info] Applies to FOG 1.6.0 to 1.7.2 with the Directory Groups plugin v1.6.25 or later

## Symptom

The Directory Groups plugin is active. You open a host, go to **Active
Directory**, change a setting, and click **Update**. The fields go grey and
stay grey. Nothing is saved, and no message shows. The browser console shows:

```
TypeError: Cannot read properties of null (reading 'length')
```

Mass edit is not affected.

## Cause

The plugin adds its **Browse Directory** window inside the Active Directory
form. That window holds a domain list that stays empty until you open
**Browse Directory**. The form check before the save read the empty list as
`null` and stopped with an error. The form was already locked for the save,
so it stayed locked.

## Fixed in

FOG 1.7.3. The fix is on `dev-branch` now
(FOGProject/fogproject#2973). The form check now reads an empty list as
empty. If the form check fails for any other reason, the form and the
**Update** button unlock again.

## Workaround for older versions

Update the server to `dev-branch`. Or, after each page load:

1. Click **Browse Directory**.
2. Wait until the domain list shows a domain.
3. Click **Cancel**.
4. Click **Update**.
