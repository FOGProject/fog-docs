---
title: Schema Update Page Shows Completed After an Error
aliases:
    - Schema update says completed but shows an error
    - Another schema update is running on this database
    - Schema Update Fail but completed
    - "The server answered 204 with no readable message"
    - Update not required shows Bad Response
description: On FOG 1.7.2 and earlier, the schema update page shows its completed panel even when the update failed or was refused. The cause, the fixed-in version, and what to do
context_id: schema-update-shows-completed-after-an-error
tags:
    - troubleshooting
    - database
    - web-ui
---

# Schema Update Page Shows Completed After an Error

>[!info] Applies to FOG 1.7.2 and earlier

## Symptom

You click **Install/Update now** on the database schema update page. An error
message shows, for example **Schema Update Fail** with "Another schema update
is running on this database. Wait for it to finish." The page also shows the
completed panel.

## Cause

The page treated only a server fault (HTTP 500 and up) as a failure. A refused
update (403), an update that another updater was already running (409), or a
failed step (400) still showed the completed panel. The error message is
correct. The completed panel is not.

## Fixed in

FOG 1.7.3. The fix is on `dev-branch` now (FOGProject/fogproject#2979). The
page now shows the completed panel only after a successful update.

## Workaround for older versions

Trust the error message, not the completed panel. Reload the page. If the
schema is still out of date, the page offers the update again. For "another
schema update is running", wait for that update to finish, then reload.

## A red "Bad Response" toast when no update is needed

>[!info] Applies to FOG 1.7.2 and earlier

You click **Install/Update now** when the schema is already current. The page
shows the completed panel and a red **Bad Response** toast: "The server
answered 204 with no readable message."

The schema is fine, and nothing failed. The server answered "Update not
required" with HTTP 204. A 204 carries no message, so the page reported an
unreadable answer.

Fixed in FOG 1.7.3. The fix is on `dev-branch` now
(FOGProject/fogproject#2983). The page now shows **Update Not Required**. No
workaround is needed: ignore the toast.
