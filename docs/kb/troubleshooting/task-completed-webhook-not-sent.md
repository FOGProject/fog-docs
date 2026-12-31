---
title: No task.completed Webhook for a Task That Completed
aliases:
    - task.completed webhook is missing
    - Webhook not sent for a snapin task
    - Task History has no Complete entry
description: Why FOG sent no task.completed webhook for a snapin, multicast or Wake-up task that completed, the fix, and how to read the result on an earlier version
context_id: task-completed-webhook-not-sent
tags:
    - troubleshooting
    - tasks
    - webhooks
---

# No task.completed Webhook for a Task That Completed

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#3409)
>FOG 1.7.2 and later before the fix have the problem.

## Symptom

A task reaches **Complete**, but FOG sends no `task.completed` webhook for it.
The host's **Task History** tab has no `Complete` entry for the task.

These tasks can show the problem:

- a snapin task, when its last snapin ends
- a multicast task that the server completes
- a Wake-up task
- a task whose state you change with the REST API

## Cause

FOG sent the webhook and wrote the entry only when the client machine reported
the end of the task from FOS. A task that the server moved to **Complete** in
another way sent nothing.

## Fix

Update to a FOG version that has the fix. Each task that reaches **Complete**
then sends one `task.completed` webhook and gets one `Complete` entry. FOG does
not send webhooks for tasks that completed before the update.

After the update, FOG also reports a cancel that it could not finish. The page
shows an error, and the REST API answers `500`. Earlier versions could report
success while the task was still active. If you see the error, cancel the task
again.

## Workaround on earlier versions

Read the task from the REST API and check its state, instead of waiting for the
webhook.

## See also

- [Webhooks](https://docs.fogproject.org/en/latest/kb/integrations/webhooks/)
- [[management/web/tasks|Tasks]]
