---
title: A Role That Can Only View Client Settings Could Save Them
aliases:
    - A role that can only view Client Settings could save them
    - Client Settings saved without the edit permission
    - service.view could change Client Settings
description: Why a role with only the view permission for Client Settings could save that page, the fixed-in version, and the workaround
context_id: client-settings-save-needs-edit
tags:
    - troubleshooting
    - kb
    - web-ui
    - permissions
    - security
    - fog-client
---

# A Role That Can Only View Client Settings Could Save Them

>[!info] Fixed in FOG 1.8.1.30 (FOGProject/fogproject#3070)
>FOG `dev-branch` now, stable with the next release.
>Every release from 1.6.0 through 1.8.1 has the problem. See security
>advisory [GHSA-m76c-wxrx-h7w8](https://github.com/FOGProject/fogproject/security/advisories/GHSA-m76c-wxrx-h7w8).

## Symptom

A signed-in user whose role allowed viewing Client Settings (FOG Configuration
→ Client Settings) could also save it. Saving needs the edit permission for
that page; viewing needs only the view permission. A role with view but not
edit could change which FOG client modules are on and their default values.

## Cause

Client Settings saves from its main view. The permission check treated the
save, which arrives on the page's own action, as a read, so it needed only the
view permission. No other management page saves from its main view.

This is a narrower case than the one in
[[page-default-view-skips-page-permission|A role could open a page it had no permission for]].
That fix, in 1.8.1, requires the page's own permission on a fallback; for
Client Settings the page's own permission is still the view permission, so it
did not close this.

## What happens now

Opening Client Settings needs the view permission. Saving it needs the edit
permission. A role that holds the edit permission is unchanged.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` (the Patches channel) is a supported
update path. The fix is on `dev-branch` as of 1.8.1.30 and reaches the Stable
channel at its next promotion. After the update, saving Client Settings needs
the edit permission.

## Workaround for older versions

Update the server to 1.8.1.30 or later, on either channel. Until then, grant
the view permission for Client Settings only to roles you would also trust to
change it.
