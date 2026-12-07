---
title: A Save Reports Success, but the Change Does Not Stick
aliases:
    - A Save Reports Success, but the Change Does Not Stick
description: When the database refuses a write, FOG writes a "Query failed at" line to the fault log; older builds reported success and logged nothing
context_id: save-succeeds-but-change-does-not-stick
tags:
    - 1_6-changes
    - troubleshooting
    - database
    - logs
---

# A Save Reports Success, but the Change Does Not Stick

>[!info] Applies to FOG 1.6 and later

## Symptom

You make a change in the web UI and FOG says that it worked. Then, after a
reload, the change is not there. Or a FOG Agent host keeps reporting old data,
and its log shows:

```
poll: HTTP 503, SQLSTATE[23000]: Integrity constraint violation: ... (status "error")
```

These are examples of the problem:

- A saved filter or a user preference is not saved.
- A boot PIN shows as revoked but still works.
- A database import says that it succeeded, but tables are missing.
- A schema update finishes, but a column still has its old type.
- The installed software, network or user-session data of a host does not
  change.

## Cause

The database refused the write. FOG did not check the result, so it told you
that the write worked. Its error log is off by default (`FOG_LOG_ERROR` is
`0`), so the refusal was not recorded anywhere.

## Find the refused statement

From the `dev-branch` builds after 2026-12-02, every statement that the
database refuses writes one line to the fault log. This happens whatever
`FOG_LOG_ERROR` is set to. Look there first.

In the web UI, go to **Logging → Log Viewer**. Pick the entry for
`faults-web.log` (the web UI and the API) or `faults-service.log` (the FOG
services). On the server, the same files are at:

```
/opt/fog/log/faults/faults-web.log
/opt/fog/log/faults/faults-service.log
```

A line looks like this:

```
[2026-12-02 10:14:03] Query failed at src/Managers/SavedFilterManager.php:479 FOG\Managers\SavedFilterManager::store: [1205] SQLSTATE[HY000]: General error: 1205 Lock wait timeout exceeded; try restarting transaction | UPDATE `savedFilters` SET `sfValue` = :val, `sfModifiedTime` = NOW() WHERE `sfID` = :id
```

- `src/Managers/SavedFilterManager.php:479` and the method name after it show
  where FOG sent the statement. When a model's own save sent it, a `via`
  part also names the code that called the save.
- `[1205]` is the MySQL error code. The text after it is the database's
  message.
- After `|` is the statement itself. Quoted values are replaced with `'?'`, so
  passwords and keys are never written to this file.
- If the same statement fails again and again, FOG writes it once every five
  minutes and adds `(repeated N times since last logged)`.

Post the line when you ask for help on the forum. It names the table, the
statement and the reason.

## Fixed in

`dev-branch`, from [fogproject#2319](https://github.com/FOGProject/fogproject/pull/2319).
It reaches `stable` at the next monthly promotion.

- Every refused statement writes a line to the fault log, as described above.
- These now report a refused write as a failure:
  - saved filters (the request answers 500 with a message)
  - user preferences
  - boot PIN revokes
  - schema updates (the update stops at that step)
  - database imports
  - registration profile menu entries
- The FOG Agent reports for installed software, printers, network and user
  sessions roll back completely when a write is refused. The server answers
  503, and the agent sends the report again on its next check-in.
- If the database cannot read the boot PIN and menu password lockout table,
  the address counts as locked. Before this fix, an unreadable table allowed
  unlimited guesses.

## Workaround for older versions

Turn on the error log for a short time, then do the failing action again:

1. Go to **FOG Configuration → FOG Settings → Logging Settings**, and set
   `FOG_LOG_ERROR` to `1`.
2. Do the action that does not stick.
3. Read `error_log_<dd-mm-yyyy>.log` in the `web` folder of the FOG log
   directory. On most installs, that is `/opt/fog/log/web/`. Read it as
   root. Builds before this change wrote it to `management/logs/` under the
   FOG web root.
4. Set `FOG_LOG_ERROR` back to `0`.

The error message in that log is correct. But in older builds, its `SQL:`
field can show a different statement than the one that failed. Its `Params:`
field shows the values that the statement sent, which can include passwords.
Do not post that field on the forum.
