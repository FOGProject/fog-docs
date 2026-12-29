---
title: A Power Schedule Is Created Twice, or a Power Action Is Sent Twice
aliases:
    - Power schedule created twice
description: The second time you open the schedule dialog on a host or a group, FOG sends the form twice. Fixed on dev-branch
context_id: power-schedule-created-twice
tags:
    - troubleshooting
    - power-management
    - kb
---

# A Power Schedule Is Created Twice, or a Power Action Is Sent Twice

>[!info] Fixed on dev-branch
>The fix is on `dev-branch`. It is in stable with the next release.

## Symptom

On the power management tab of a host or a group, you open a dialog, close it and open it
again. Then you click **Create** once. FOG sends the form two times. A third opening sends it
three times. On a group, this applies to the scheduled and to the immediate power action.

## Cause

Each opening of the dialog added one more handler to the button.

## Fix

Update the FOG server to a version that has the fix.

## Workaround on earlier versions

Reload the page before you open the dialog again. Look at the list of the schedules, and delete
the ones that are there twice.
