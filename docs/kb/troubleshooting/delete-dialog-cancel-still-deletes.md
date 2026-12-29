---
title: Cancel in a Delete Dialog, but the Items Are Still Deleted
aliases:
    - Cancel in a Delete Dialog, but the Items Are Still Deleted
    - I clicked Cancel in a delete dialog and the items were still deleted
description: A fast click on the confirm button after Cancel or Escape could still delete while the dialog faded, and what to do until you update
context_id: delete-dialog-cancel-still-deletes
tags:
    - troubleshooting
    - web-ui
---

# Cancel in a Delete Dialog, but the Items Are Still Deleted

## Symptom

"I clicked Cancel in a delete dialog, then quickly clicked the confirm button,
and the items were still deleted."

This affects these delete dialogs:

- **Delete selected** on list pages
- Delete on an edit page
- **Remove selected** on association tabs

The Escape key had the same fault as **Cancel**.

## Cause

The dialog fades in when it opens and fades out when it closes. It stays on
screen for about 0.3 seconds while it fades out, and its confirm button still
worked during that time. A click on **Cancel** during the fade-in was ignored.

## Fix

Update to a FOG version that has the fix. After **Cancel** or Escape, these
dialogs then never send the delete, also while the dialog fades:

- **Cancel** or Escape during the fade-in now closes the dialog.
- The confirm button goes off as soon as the dialog starts to close. It comes
  back on when you next open the dialog.

The fix also stops a second delete request from the **Delete selected** dialog.
Before, a click on its confirm button during the fade-in left the button on, so
a second click sent the delete again.

## Workaround for older versions

> [!warning]
> The confirm button can still delete after you click **Cancel** or press
> Escape. Do not click it again.

After **Cancel**, wait until the dialog is gone before you click again. If the
dialog stays on screen, your click came during the fade-in and was ignored.
Click **Cancel** again.
