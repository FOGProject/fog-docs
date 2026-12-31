---
title: Update MAC List Shows Nothing, and the Count Stays the Same
aliases:
    - Update MAC List shows nothing, and the count stays the same
    - MAC vendor list not updated
description: Why an update of the MAC vendor list changes nothing when the server cannot reach standards-oui.ieee.org
context_id: update-mac-list-shows-nothing
tags:
    - troubleshooting
    - web-ui
    - config
---

# Update MAC List Shows Nothing, and the Count Stays the Same

## Symptom

On **FOG Configuration → MAC Address List**, you start an update and select
**Confirm** in the **Update MAC Listing** dialog. Nothing shows, and the count at
**Current Records** stays the same.

## Cause

The server cannot reach `standards-oui.ieee.org`. FOG downloads the MAC vendor
list from that site. A failed download showed no error, so it looked like a
success.

## Fix

Update to a FOG version that has the fix. The confirm button then reads
**Update MAC List**, and the dialog stays open after a failure and shows the
reason. See
[MAC Address List](https://docs.fogproject.org/en/latest/management/web/config/#mac-address-list) for each message.

The fix only shows the reason. The server must still reach the site.

## Workaround

Open HTTPS from the FOG server to `standards-oui.ieee.org`. Then run the update
again. FOG downloads this file:

```
https://standards-oui.ieee.org/oui/oui.txt
```
