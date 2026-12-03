---
title: Group Power Management Tab Shows No Schedules
aliases:
    - Group Power Management Tab Shows No Schedules
    - escapeHtml is not defined
description: The group Power Management tab lists no schedules because of a script error, although the schedules exist and still run
context_id: group-power-schedules-not-shown
tags:
    - 1_6-changes
    - troubleshooting
    - groups
    - power-management
    - web-ui
---

# Group Power Management Tab Shows No Schedules

>[!info] Applies to FOG 1.6

## Symptom

On a group's **Power Management** tab, the schedule table always shows
"No data available in table". This happens even after you create a
schedule and FOG shows "Group updated!". The browser console shows:

```
ReferenceError: escapeHtml is not defined
```

## Cause

A script error on the group page stops the table from drawing its rows.
The schedules are saved, and they still run at their set times. You
cannot see, select or delete them from the tab.

## Fixed in

On `dev-branch` now
([fogproject#2396](https://github.com/FOGProject/fogproject/pull/2396)),
and in stable with the next release. After the update, the tab lists the
group's schedules again.

## Workaround for older versions

Update the server to `dev-branch`. Until then, do not add the same
schedule twice: each **Create** adds a schedule that runs, even though
the table does not show it.
