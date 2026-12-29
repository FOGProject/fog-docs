---
title: Log Viewer Shows No Log of Another Storage Node
aliases:
    - Log Viewer Unauthorized
description: The Log Viewer shows Unauthorized, or keeps the log of the server that you selected before, when you select a log of another storage node
context_id: log-viewer-other-node-unauthorized
tags:
    - troubleshooting
    - logs
    - storage
---

# Log Viewer Shows No Log of Another Storage Node

## Symptom

In **Logging → Log Viewer**, you select a log of another storage node. The page
keeps the log that you selected before, or it shows `Unauthorized`. The logs of
the main server show normally.

## Cause

The main server asks the storage node for the log. The node wanted a signed-in
user, and it does not know the users who are signed in to the main server.

## Fixed in

The fix is on `dev-branch` (fogproject#4288). Update the main server and the
storage node. If a log cannot be read, the page now shows the reason.

## Workaround for older versions

Read the file on the storage node:

```bash
ls /opt/fog/log
tail -n 50 /opt/fog/log/fogreplicator.log
```
