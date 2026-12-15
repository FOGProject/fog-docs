---
title: WinGet Cache Empties After a Database Read Error
aliases:
    - WinGet Cache Empties After a Database Read Error
    - softwarecache folder empty
    - cached WinGet installers deleted
description: On FOG 1.7.0 to 1.7.2, a failed database read during the software cache sync deletes every cached WinGet installer
context_id: winget-cache-empties-after-database-read-error
tags:
    - troubleshooting
    - software
    - fog-agent
---

# WinGet Cache Empties After a Database Read Error

>[!info] Applies to FOG 1.7.0 to 1.7.2

## Symptom

WinGet installs fail on hosts, or the hosts download the installer from the
Microsoft CDN again. The entry has **Cache on this server** on. The folder
`/opt/fog/softwarecache` on the FOG server is empty.

## Cause

The software cache sync reads the list of cached entries from the database.
When that read failed, the sync took the empty answer as "no entries". It then
deleted every cached installer, because no entry needed them.

## Fixed in

FOG 1.7.3. The fix is on `dev-branch` now. A failed read now stops the sync
and deletes nothing. No schema update and no FOG Agent update are needed.

## Workaround for older versions

No workaround is needed. The next good sync downloads the installers again.
