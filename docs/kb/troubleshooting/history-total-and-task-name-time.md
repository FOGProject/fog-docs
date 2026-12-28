---
title: A History Tab Counts Other Rows, or a Task Name Shows UTC Time
aliases:
    - History tab says 0 entries filtered from total entries
    - Task name shows UTC time
description: A host or group history tab says "filtered from" a total that is not its own, or the time in a task name is in UTC
context_id: history-total-and-task-name-time
tags:
    - troubleshooting
    - tasks
    - hosts
    - web-ui
---

# A History Tab Counts Other Rows, or a Task Name Shows UTC Time

This page covers two symptoms. One update fixes both.

## A history tab says "filtered from" a large total

### Symptom

A history tab of a host or a group shows a total that is not its own, for
example:

```text
0 entries (filtered from 465 total entries)
```

This affects the login, image and snapin history.

### Cause

The total counted every row that you can see, not only the rows of that host
or group.

### Fixed by the update

After the update, the total counts only the rows of that host or group. A new
host that has no history shows a total of 0. When you search a tab, "filtered
from" still shows. Its number is the total for that host or group without the
search.

### Workaround before the update

Ignore the "filtered from" number.

## The time in a task name is in UTC

### Symptom

The time at the end of a task name is in UTC, not in the server's time zone
(the **FOG_TZ_INFO** setting).

### Cause

FOG wrote the time in the name of a new task in UTC, the zone that it uses to
store dates.

### Fixed by the update

The time in the name of a new task uses **FOG_TZ_INFO**. For example, with
`America/Chicago`, a task made at 18:00 UTC in winter has a name that ends in
`12:00:00`. A multicast session that is made with such a name gets the same
time.

All users see the same stored name. So the name uses the time zone of the
server, not the time zone preference of the user who made the task.

Tasks made before the update keep their old names. Stored dates do not change.

### Workaround before the update

Read the created time of the task, not the time in its name.

## See also

- [[management/web/tasks|Tasks]]
- [[management/web/display-timezone|Display Timezone]]
