---
title: Scheduled Tasks Remain After a Group Is Deleted
aliases:
    - Scheduled Tasks Remain After a Group Is Deleted
    - Group schedule left behind after group delete
description: Why a deleted group leaves its scheduled tasks behind, and how to remove them
context_id: scheduled-tasks-remain-after-group-delete
tags:
    - troubleshooting
    - tasks
    - scheduling
    - groups
---

# Scheduled Tasks Remain After a Group Is Deleted

>[!info] Fixed on dev-branch
>The fix is on `dev-branch` now ([fogproject#3208](https://github.com/FOGProject/fogproject/issues/3208)). It is in `stable` with the next release.

## Symptom

You delete a group that has scheduled tasks. The group is gone, but its scheduled tasks stay in **Tasks > Scheduled Tasks**.

When a leftover schedule is due, the FOG task scheduler log shows a line like `Skipping scheduled task 14: No hosts to task`. No task starts, and the scheduler keeps running.

## Cause

FOG keeps host schedules and group schedules in one table. The group delete removed the group's own links, but not its schedules. So each schedule stayed, pointing at a group that no longer exists.

## Fix

Update to `dev-branch`. A group delete now removes the scheduled tasks of that group. It keeps the scheduled tasks of a host that has the same ID as the group.

The update does not remove schedules that an earlier group delete left behind. Remove those by hand.

## Workaround for an older version

Before you delete a group, open **Tasks > Scheduled Tasks** and delete that group's schedules first. To clean up after a delete, delete each schedule whose group no longer exists.
