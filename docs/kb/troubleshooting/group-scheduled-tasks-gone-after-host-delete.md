---
title: Group Scheduled Tasks Disappear After a Host Is Deleted
aliases:
    - Group Scheduled Tasks Disappear After a Host Is Deleted
    - Group schedule deleted with a host
description: Why deleting a host can delete the scheduled tasks of a group, and what to do
context_id: group-scheduled-tasks-gone-after-host-delete
tags:
    - troubleshooting
    - tasks
    - scheduling
    - groups
---

# Group Scheduled Tasks Disappear After a Host Is Deleted

>[!info] Fixed on dev-branch
>The fix is on `dev-branch` now ([fogproject#3206](https://github.com/FOGProject/fogproject/issues/3206)). It is in `stable` with the next release.

## Symptom

You delete a host. After the delete, one group has no scheduled tasks in **Tasks > Scheduled Tasks**. FOG shows no message. The group still exists, and its members did not change.

The group that loses its schedules has the same ID as the deleted host. For example, a delete of host 12 removes the schedules of group 12.

## Cause

FOG keeps host schedules and group schedules in one table. One column holds a host ID for a host schedule and a group ID for a group schedule. A second column tells the two kinds apart.

The host delete removed every schedule whose ID matched the host. It did not check the kind. So it also removed the schedules of the group with the same ID. A delete from the web UI and a delete through the API both did this.

## Fix

Update to `dev-branch`. A host delete now removes only the schedules of that host.

The update does not bring back a deleted schedule. Create the group's scheduled tasks again.

## Workaround for an older version

Before you delete a host, note its ID. Open **Groups** and look for a group with the same ID. If one exists, record its scheduled tasks. Create them again after the delete.
