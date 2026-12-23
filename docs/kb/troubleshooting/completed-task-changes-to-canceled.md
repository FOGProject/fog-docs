---
title: A Completed Task Changes to Canceled, or a Canceled Task Runs
aliases:
    - completed task shows canceled
    - canceled deploy still runs
    - task complete and task canceled webhooks both sent
description: Why a task could end twice when a cancel and a client request arrived at the same moment, what it looked like in Task History and in webhooks, and the fix
context_id: completed-task-changes-to-canceled
tags:
    - troubleshooting
    - tasks
    - webhooks
---

# A Completed Task Changes to Canceled, or a Canceled Task Runs

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#3436)

## Symptom

You cancel a task at the moment its client finishes or checks in. You then see
one of these:

- A completed task shows as **Canceled**, and Task History lists both states.
- A webhook receiver gets the completed event and the canceled event for one
  task.
- A canceled deploy still starts on the client and writes the disk.
- A canceled multicast session goes back to **In-Progress** with no host in it.

## Cause

FOG handled the two requests at the same time. Each request saved the state that
it had read before the other one finished. So the later request replaced the
result of the first.

## Fix

Update to a FOG version that has the fix. A task then ends once, and the first
request wins. A later cancel, completion or check-in does not change it.

If the client was already writing the disk when you canceled the task, the cancel
does not undo that work. The task stays **Canceled**, and the client can still
print **Done** on its screen. Deploy the image again if you are not sure what is
on the disk.

## Workaround on earlier versions

Before you cancel a task, check that its client is not finishing or starting.
After a cancel, look at the client screen. If imaging starts there, turn the
client off.
