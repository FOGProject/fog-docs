---
title: 'Installer Shows "WARNING: schema step N in this database was applied from different code"'
aliases:
    - WARNING: schema step in this database was applied from different code
    - WARNING: schema step is recorded in this database, but this code has only
description: Why the schema update warns that a database step does not match the code, and how to check the step by hand
context_id: schema-step-applied-from-different-code
tags:
    - troubleshooting
    - kb
    - installation
    - database
---

# Installer Shows "WARNING: schema step N in this database was applied from different code"

>[!info] FOG 1.6 and later
>This check is in FOG 1.6 dev-branch builds after [pull request #2318](https://github.com/FOGProject/fogproject/pull/2318) merges. It reaches stable with the next monthly stable release.

## Symptom

The installer finishes the database step, then prints one of these lines:

```
WARNING: schema step 494 in this database was applied from different code than step 494 here. A data, index or type change in it may be missing.
```

```
WARNING: schema step 496 is recorded in this database, but this code has only 495 steps. The database ran newer or unmerged code.
```

`fog_schema_update_error.log` in the `web` folder of the FOG log directory
(usually `/opt/fog/log/web/`; the web root in older builds) and the PHP error log hold the
same message without the `WARNING:` start, for example `Schema step 494 in
this database was applied from different code than step 494 here.` That text
is in the server's language. While a schema update is pending, an administrator
who opens the schema update page also sees it in a warning box. The update itself still runs.

## Cause

FOG numbers its database changes ("schema steps") and stores only how many it
applied. It does not store which change each number was. Since this check
arrived, FOG also stores a fingerprint of each step it applies. The fingerprint
is taken from the step's text in `commons/schema.php`, without comments and
spaces. A comment or layout change does not change it.

The warning means the database holds a fingerprint for step N that does not
match step N in the code you installed. The usual cause is a test server that
ran a branch which was never merged, or was merged with different steps. The
database then counts that branch's step N as done, so the update never runs
the released step N.

The second message means the database recorded more steps than the code has.
The database ran newer code, or a branch, before this install.

FOG repairs a missing table or a missing column by itself after every update.
It does not repair a skipped change to row data, a missing index, or a changed
column type. That is why it warns.

## Fix

A changed step is reported once. FOG then records the fingerprint of the
installed step, so the next install does not repeat that warning.

A step that is ahead of the code is reported on every install until the code
has that step too. Install the code that the database ran, or a later release
that holds the step, to clear it.

Check the step by hand before you continue:

1. Open `commons/schema.php` in the installed web root and find the line
   `// 494` (use the step number from the warning).
2. Read what the step changes. If it creates a table or adds a column, FOG has
   already repaired it. If it inserts or changes rows, adds an index, or
   changes a column type, check the database for that change.
3. If the change is missing, run that statement against the FOG database.

On a test server, restoring a database backup from before the branch install
is the clean alternative.

## See also

- [[kb/troubleshooting/database-schema-update|Database Schema Updates]]
