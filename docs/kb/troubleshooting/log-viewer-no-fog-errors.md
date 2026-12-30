---
title: Log Viewer Lists No Database Errors of FOG
aliases:
    - FOG Errors log missing
    - faults-web.log missing from the Log Viewer
description: The Log Viewer does not list faults-web.log and faults-service.log, the files where FOG writes its own errors
context_id: log-viewer-no-fog-errors
tags:
    - troubleshooting
    - logs
    - database
---

# Log Viewer Lists No Database Errors of FOG

## Symptom

A save fails with a database error, but the **File** list of the
**Log Viewer** has no log with the reason.

## Cause

FOG writes its own errors to files in the folders `faults` and
`root-faults`, in `/opt/fog/log`. The Log Viewer did not list them.

## Fixed in

`dev-branch` after 1.8.1.1299, and the next stable release.
The Log Viewer lists each file that the server has:

| Entry | File | What writes it |
|---|---|---|
| **FOG Errors (web pages)** | `faults/faults-web.log` | The web pages and the API |
| **FOG Errors (services)** | `faults/faults-service.log` | The FOG services |
| **FOG Errors (services of root)** | `root-faults/faults-service.log` | The FOG services that run as root |

A database error can quote the value that FOG tried to store. The log shows
`'...'` in its place. The name of the column or the key stays, so you can see
which field has the problem.

## Workaround for older versions

Read the file on the server:

```bash
sudo tail -n 50 /opt/fog/log/faults/faults-web.log
```
