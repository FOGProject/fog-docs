---
title: Log Viewer Shows the Wrong Time for servicemaster.log
aliases:
    - servicemaster.log Wrong Time
description: The Log Viewer shows the lines of servicemaster.log some hours off, and the other FOG service logs show the right time
context_id: log-viewer-servicemaster-wrong-time
tags:
    - troubleshooting
    - logs
---

# Log Viewer Shows the Wrong Time for servicemaster.log

## Symptom

In **Logging → Log Viewer**, the lines of `servicemaster.log` are some hours
too early or too late. The other FOG service logs show the right time.

For example, at 8:23 AM in Chicago, a new line shows `2:23:12 AM CST`.

## Cause

FOG wrote `servicemaster.log` in the time zone that FOG displays. It writes the
other service logs in UTC, and the Log Viewer expects UTC. So it converted the
time of `servicemaster.log` twice. A server in UTC does not show the problem.

## Fixed in

The fix is on `dev-branch` (fogproject#4319). After the update, new lines have
the right time. Lines from before the update keep the wrong time in the Log
Viewer until FOG rotates the log.

The file itself now has UTC times, like the other service logs.

## Workaround for older versions

Read the file on the server. Its times are in the time zone that FOG displays:

```bash
tail -n 50 /opt/fog/log/servicemaster.log
```
