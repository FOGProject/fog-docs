---
title: Host Import Logs "Database save failed ... insertId=0"
aliases:
    - Save completed but no valid ID was assigned (insertId=0)
    - MACAddressAssociation has failed to save after a host import
description: Why a host CSV import with groups, snapins, printers or modules logged a false "Database save failed" for each host's MAC, the fixed-in version, and why the data is correct
context_id: import-logs-database-save-failed-insertid-0
tags:
    - troubleshooting
    - hosts
    - import
---

# Host Import Logs "Database save failed ... insertId=0"

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2844)
>The fix is on `dev-branch` now, and in stable with the next release.

## Symptom

You import hosts from a CSV file, and the rows also name a group, a snapin, a printer or a module. The import completes, but the fault log shows one entry for each host:

```
Database save failed: Class: MACAddressAssociation, Table: hostMAC, ID: , Error: Save completed but no valid ID was assigned (insertId=0). Possible duplicate-key update or missing auto-increment.
```

The host history also shows a "has failed to save" line for the MAC.

## Cause

An import row with an association saves the host a second time. The second save writes the host's primary MAC again. The MAC row already exists and nothing in it changes, so the database reports no new row id. FOG read that as a failed save.

The hosts, their MAC addresses and their associations are stored correctly. Only the log entries are wrong.

## What happens now

When a save meets an existing row and changes nothing, FOG keeps that row's id and treats it as a save with no change. It writes no history line and no fault, the same as for any other save that changes nothing.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` is a supported update path. After the update, an import with associations logs no false failure.

## Workaround for older versions

None is needed. The data is correct. You can ignore these fault log entries for MACAddressAssociation after a host import.
