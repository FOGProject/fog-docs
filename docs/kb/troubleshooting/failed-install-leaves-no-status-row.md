---
title: A Failed Install Leaves No Status Row
aliases:
    - A Failed Install Leaves No Status Row
description: A software entry or snapin that fails with a large Windows exit code, such as 4294967295, gets no status row, so the host keeps showing the old result
context_id: failed-install-leaves-no-status-row
tags:
    - 1_6-changes
    - troubleshooting
    - software
    - snapins
    - fog-agent
---

# A Failed Install Leaves No Status Row

>[!info] Applies to FOG 1.6 and later

## Symptom

A software entry fails on a Windows host, but the host's **Software Status**
tab does not show the failure. The tab keeps the entry's old status, or shows
no row for the entry at all. The FOG Agent log shows the failure, with a large
exit code:

```
software "avast-business-agent": installed, exit 4294967295, outcome failed, installed ""
```

A snapin that fails the same way keeps its old state in the snapin history.

## Cause

Windows exit codes are unsigned 32-bit numbers. A program that exits with `-1`
reports `4294967295`. An HRESULT failure such as `0x80070643` reports
`2147944003`. The FOG database stores the exit code in a signed 32-bit column,
which holds values up to `2147483647` only. So the database refused the write.
The server did not report that error to the FOG Agent, so the agent counted
the result as delivered, and the row was never written.

## Fixed in

`dev-branch`, from [fogproject#2301](https://github.com/FOGProject/fogproject/pull/2301).
It reaches `stable` at the next monthly promotion.

- The server stores an exit code above `2147483647` as its signed form. So
  `4294967295` is stored as `-1`, and `2147944003` as `-2147023293`.
- A **Return Codes** table on a software entry or a snapin accepts either form.
  `4294967295=success` and `-1=success` mean the same code.
- If the server cannot store a result, it now returns an error. The FOG Agent
  logs the error and does not keep the result. On the next check-in it runs
  the software set again. A package that is already installed is reported
  as `converged` and is not installed again. A package that is still missing
  is installed again. A snapin whose result was not stored runs again.

## Workaround for older versions

Make the install script exit with a small positive code on failure, for
example `exit 1` instead of `throw` or `exit -1`. The status row then records
the failure.
