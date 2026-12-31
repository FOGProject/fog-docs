---
title: Host Import Warns "authFailCount is set by the server" on Every Row
aliases:
    - authFailCount is set by the server; the imported value was ignored
    - Host import partially succeeded authFailCount
description: Why a host CSV that FOG exported warned about authFailCount on every row when imported into another FOG server, the fixed-in version, and the workaround
context_id: import-authfailcount-set-by-server-warning
tags:
    - troubleshooting
    - kb
    - web-ui
    - import
    - hosts
---

# Host Import Warns "authFailCount is set by the server" on Every Row

>[!info] Fixed in FOG releases after 1.8.1.199 (FOGProject/fogproject#3165)
>The fix is on the Patches channel (`dev-branch`) now, and on Stable with the
>next release. FOG 1.8.1.199 has the problem.

## Symptom

You export hosts with **CSV (All)** on one FOG server and import the file on
another. The import reports **Import Partially Succeeded** or **Import
Succeeded With Warnings**. Each row shows this warning:

```
authFailCount is set by the server; the imported value was ignored
```

The hosts are created. The file came from FOG and was not edited.

## Cause

The host export writes some columns that only the server sets, such as
`authFailCount`, `lastcheckin` and `sbstate`. The import never writes these
columns, so a file cannot set them. It warned for every cell that was not
empty. `authFailCount` is `0` for a host that never failed a handshake, so the
export writes `0` for nearly every host, and each row warned.

The value was not lost. A new host gets `0` for `authFailCount` anyway.

## What happens now

The import warns only when a server-set cell holds a value that the server
does not store for a new host. For example, a `lastcheckin` date or an
`authFailCount` of `3` still warns, because that value is not imported. A
`0` or an empty cell does not warn.

## Workaround for older versions

The warning is harmless, and the hosts import correctly. To remove it, delete
the `authFailCount` column from the CSV before you import it. Or update the
server to the Patches channel.

## See also

- [[pull-group-adds-existing-local-host|Pull Group Adds an Existing Local Host to the Pulled Group]]
- [Import Does Nothing for a File That Is Not CSV or JSON](https://docs.fogproject.org/en/latest/kb/troubleshooting/import-does-nothing-for-a-non-csv-file/)
