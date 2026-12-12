---
title: A Wake-up Task Completes the Host's Queued Snapin Task
aliases:
    - Wake-up ends snapin task
    - Snapin task completes without running
    - Queued snapin task marked complete after Wake-up
description: Why a Wake-up task on a host with a queued snapin task marked that task complete, the fixed-in version, and how to avoid it on an older version
context_id: wake-up-completes-queued-snapin-task
tags:
    - troubleshooting
    - tasks
    - snapins
---

# A Wake-up Task Completes the Host's Queued Snapin Task

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2745)
>The fix is on `dev-branch` now, and in stable with the next release.
>Versions 1.6.0 and later before the fix have the problem.

## Symptom

A host has a queued snapin task. You start a **Wake-up** task on the same host.
The snapin task shows as complete, but the snapins did not run.

## Cause

A Wake-up task used the task that the host already held. It marked that task
in progress and then complete. The queued snapin task ended without running.

## What happens now

A Wake-up task writes its own task row and marks only that row complete. The
host keeps its queued snapin task, which runs as usual.

## Workaround for older versions

Do not start a Wake-up task on a host that has a queued snapin task. Start the
Wake-up first, then queue the snapin task.
