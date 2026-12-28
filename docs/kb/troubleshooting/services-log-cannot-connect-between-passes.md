---
title: Delete or Sync Service Logs "Cannot connect to database"
aliases:
    - Delete or Sync Service Logs "Cannot connect to database"
    - FOGFileDeleter Cannot connect to database
    - FOGSyncReplicator Cannot connect to database
description: FOGFileDeleter or FOGSyncReplicator logs "Cannot connect to database" between passes while the database is up
context_id: services-log-cannot-connect-between-passes
tags:
    - troubleshooting
    - services
    - replication
---

# Delete or Sync Service Logs "Cannot connect to database"

## Symptom

The FOGFileDeleter service or the FOGSyncReplicator service logs this message
between two passes, while the database is up:

```text
Cannot connect to database
```

## Cause

While a service waited for its next pass, it closed its database connection.
The wait then read a setting over that closed connection.

## Fix

Update FOG to a build that has the fix. The service now reads the setting at the
start of each pass, while the connection is open, and the wait uses that answer.

## Workaround for older versions

No workaround is needed. The services connect to the database again before they
do any work.
