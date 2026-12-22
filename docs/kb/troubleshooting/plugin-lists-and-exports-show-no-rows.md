---
title: Task State, Task Type or Directory Export Page Shows No Rows
aliases:
    - Task State list does not load
    - Task Type list does not load
    - Export Directory Groups is empty
description: Why four pages of the bundled plugins showed an error or an empty table, and which version fixes them
context_id: plugin-lists-and-exports-show-no-rows
tags:
    - troubleshooting
    - plugins
    - export
---

# Task State, Task Type or Directory Export Page Shows No Rows

## Symptom

One of these pages shows an error or an empty table, although the items exist:

- the list of the **Task State** plugin or of the **Task Type** plugin
- the export page of directory groups or of directory domains

## Cause

The script of the page named other columns than the page has. The Task State and
Task Type pages each loaded the script of the other one.

## Fixed in

Plugin release `v1.6.43`, which FOG 1.8.1 `dev-branch` installs, and later
releases. Update FOG, then reload the page.

## Workaround

None in the web UI. The items themselves are not affected, and tasks still use
them.
