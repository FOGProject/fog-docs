---
title: Task History Shows In-Progress for a Task That Failed
aliases:
    - Failed deploy shows In-Progress in Task History
    - Task History never shows Failed
description: Why a host's Task History showed In-Progress for a task that FOS reported as failed, and where to see the real state on an earlier version
context_id: task-history-shows-in-progress-after-failure
tags:
    - troubleshooting
    - tasks
    - hosts
---

# Task History Shows In-Progress for a Task That Failed

>[!info] FOG 1.6 and later
>The fix is on `dev-branch` now, in builds after 2026-12-04. It reaches stable with the next release.

## Symptom

FOS stops a task with an error, for example a failed mount or a canceled
disk selection. The task shows **Failed** in **Tasks**. But the host's
**Task History** tab still shows the task as `In-Progress`, and it never
shows `Failed`.

## Cause

When FOS reported an error, the server set the task to Failed. It wrote
no Failed entry to the task log. It also wrote the error entry before it
changed the state, so that entry recorded `In-Progress`. **Task History**
shows the state of each log entry, so the last state it showed was
`In-Progress`.

## Fix

Update to a FOG version that has the fix. A task that FOS fails then
shows a `Failed` entry in **Task History**. The error entry also shows
`Failed`.

Tasks that failed before the update keep their old entries.

## Workaround on earlier versions

Look at the task in **Tasks**. The task list shows the real state,
`Failed`. The **Logs** view of the task shows the error text that FOS
sent.

## See also

- [[1.6/management/web/hosts|Hosts]]
- [[management/web/tasks|Tasks]]
