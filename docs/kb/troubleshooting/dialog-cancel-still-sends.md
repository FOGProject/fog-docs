---
title: Cancel in a Dialog Does Nothing, or the Action Still Runs
aliases:
    - Cancel in a dialog does nothing
description: A fast click on Cancel in a dialog could be lost, and a fast click on the other button after it still counted. Fixed on dev-branch
context_id: dialog-cancel-still-sends
tags:
    - troubleshooting
    - web-ui
    - kb
---

# Cancel in a Dialog Does Nothing, or the Action Still Runs

>[!info] Fixed on dev-branch
>The fix is on `dev-branch`. It is in stable with the next release.

## Symptom

You click **Cancel** or press Esc while a dialog still opens, and the dialog stays open. Or you
cancel, and a second fast click lands on the other button, such as **Delete**. The action runs,
although you canceled it.

## Cause

A dialog fades in and out. During the fade-in, it ignored a request to close. During the
fade-out, its buttons still worked.

## Fix

Update the FOG server to a version that has the fix. Cancel, Esc and a close by the page are
final in every dialog, also in the dialogs of the plugins.

## Workaround on earlier versions

Wait until the dialog is fully open before you click **Cancel**.
