---
title: A Canceled Task or Snapin Becomes Active Again
aliases:
    - It Has Ended So Its State Cannot Change
    - Canceled Snapin Still Runs
    - API Edit Reopens a Completed Task
description: Why a canceled or completed task went back to an active state, why an API edit of an ended task now answers 409, and where to see who canceled a task
context_id: ended-task-becomes-active-again
tags:
    - troubleshooting
    - tasks
    - snapins
    - api
---

# A Canceled Task or Snapin Becomes Active Again

## Symptom

You see one of these:

- You cancel a snapin or a task, and it becomes active again when the computer
  checks in or sends its result.
- A script that edits a task through the API gets HTTP 409 with this message:

  ```
  It has ended, so its state cannot change. Create a new task instead.
  ```

- The audit log shows that tasks were canceled, but not which tasks.

## Cause

FOG accepted a new state for a task that had ended. A late request from the
computer, or an API edit, could put the task back to an active state.

## Fixed in

FOG 1.8.1.717 and later releases.

- A task, a snapin task or a snapin job that has ended stays ended. The end
  states are **Complete**, **Canceled**, **Failed** and **No Report**.
- An API edit that moves an ended task to another state gets HTTP 409. The same
  rule covers snapin tasks, snapin jobs, multicast sessions and queued file
  deletes. When one row of a bulk edit has ended, FOG changes no row of that edit.
- The audit log has one `task.cancel` row for each canceled task. The row names
  the task and who canceled it.

## What to do

To run the work again, create a new task. If a script changes the state of an
ended task, change the script so that it creates a task.
