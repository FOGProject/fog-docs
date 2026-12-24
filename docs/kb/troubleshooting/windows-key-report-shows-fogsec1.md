---
title: Windows Key Report Shows Text That Starts With fogsec1
aliases:
    - Windows Key Report Shows Text That Starts With fogsec1
    - Export Windows Keys shows fogsec1
description: Why the Windows Key report on FOG 1.9 shows sealed text in place of the key
context_id: windows-key-report-shows-fogsec1
tags:
    - troubleshooting
    - plugins
---

# Windows Key Report Shows Text That Starts With fogsec1

>[!info] Applies to FOG 1.9 and later

## Symptom

**Reports → Export Windows Keys** shows text that starts with `fogsec1:` in the
**Product Key** column. The CSV export holds the same text. The key list shows an
empty key.

## Cause

FOG 1.9 stores the key sealed. See [[stored-secrets|Stored Passwords and Keys]].
The report and the list did not open the sealed value first.

## Fixed in

fog-plugins v1.6.47 or later. The report and the list show the masked key with
its last five characters, as the edit page does. The report does not show the
full key.

## Workaround

None. The stored keys are not changed.
