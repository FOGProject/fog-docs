---
title: Group Wake-Up Refused — No Hosts Available to Task
aliases:
    - Group Wake-Up Refused — No Hosts Available to Task
    - "No hosts available to task"
description: 'A group Wake-Up or snapin task is refused with "No hosts available to task" when every host in the group already has an imaging task'
context_id: group-wake-up-refused-hosts-have-tasks
tags:
    - 1_8-changes
    - troubleshooting
    - groups
    - tasks
---

# Group Wake-Up Refused — No Hosts Available to Task

>[!info] Fixed on `dev-branch`, and in stable with the next release.

## Symptom

You start a **Wake-Up** task on a group. FOG creates nothing and shows:

```
No hosts available to task
```

Every host in the group already has a queued or running imaging task, for example a queued Deploy. A group snapin task fails in the same way. If at least one host has no task, the Wake-Up works and wakes every host in the group.

## Cause

FOG leaves a host that already has an imaging task out of a new group task, and refuses the task when no host is left. That rule is correct for a deploy or a capture. FOG applied it to every task type, also to Wake-Up, which does not start imaging.

## Fix

Update the FOG server to `dev-branch`, or to the next stable release.

Until you update, wake each host from its own page with **Wake-Up**.

A deploy or a capture is still refused when every host already has a task. See [Members that already have a task](https://docs.fogproject.org/en/latest/management/web/groups/#members-that-already-have-a-task).
