---
title: Named Schema Steps
description: How FOG adds database schema steps after step 570, and how a database decides which steps to run
context_id: named-schema-steps
aliases:
    - Named Schema Steps
    - Schema Steps
tags:
    - development
    - schema
    - database
---

# Named Schema Steps

FOG changes its database through schema steps. Up to step 570, a step had only
a number. From step 571 on, every step has a name, and the database records
the names it ran. This page says why, how a database decides what to run, and
how to add a step.

The decision record is ADR 0064 in the fogproject repository
(`docs/adr/0064-a-schema-step-after-570-is-named-and-the-database-records-each-id.md`).
The rules for a new step are also in the header of
`packages/web/commons/schema-named.php`.

## Why steps have names

A numbered step is identified only by its place in a list. The database stores
one number: how many steps it ran. Two branches that each add step 571 give
one number to two different steps. A server that ran one branch's 571, then
updated to code that carries the other branch's 571, skips that step. There is
no error. The missing table or column shows up later.

A named step carries its identity. So a database can run exactly the steps it
lacks, in any order of merges.

## How a database decides what to run

| Part | Where |
|---|---|
| Steps 1 to 570 | `packages/web/commons/schema.php`. Frozen: nothing is added |
| Steps after 570 | `packages/web/commons/schema-named.php`, one ID each |
| What a database ran | The `schemaVersion` table (the number, up to 570) and the `schemaNamedSteps` table (one row for each ID) |

The schema updater runs the numbered steps first. Then it compares the IDs in
the file with the IDs in `schemaNamedSteps`:

| ID is | Meaning | The updater |
|---|---|---|
| In the file, not in the table | Pending | Runs it, then records it |
| In both | Done | Does nothing |
| In the table, not in the file | The database ran newer FOG code | Runs nothing, and shows "This database ran schema steps this version does not know". Update FOG on this server |

The installer and the revert tool write a database's schema state as the
number, then `+` and the sorted IDs, for example
`570+gh2914-winpe-media,gh2959-host-site-scope`.

## Adding a step

> [!warning]
> Never add a step to `commons/schema.php`. Never rename, reorder or remove a
> named step: every database that ran it records its ID.

Add one element to the end of the `steps` list in `commons/schema-named.php`:

```php
[
    'id' => 'gh1234-short-slug',
    'requires' => ['gh1200-earlier-step'],
    'run' => function (): array {
        return ["ALTER TABLE ..."];
    },
],
```

- **`id`**: `gh<issue>-<slug>`. Lowercase letters, digits and single hyphens,
  a letter first, 64 characters or fewer.
- **`requires`** (optional): the IDs this step needs. Each one must appear
  earlier in the file. Do not require a step from another branch that has not
  merged.
- **`run`**: a closure that returns a list of statements. A statement is a SQL
  string, or a callable that returns `true` or an error string.

The step must guard itself. It must succeed whether or not a step from another
branch ran first, and a second run must change nothing:

- Use `CREATE TABLE IF NOT EXISTS` and `INSERT IGNORE`.
- Read `information_schema` before an `ALTER`.
- Never treat an error, such as a duplicate column, as "already done".

Three tests check the file and every step:

| Test | What it checks |
|---|---|
| `tests/schema-named-file.test.php` | Valid and unique IDs, and each `requires` names an earlier step |
| `tests/schema-named-runner-db.test.php` | Pending, done and unknown IDs, the ledger, and the run order |
| `tests/schema-named-self-guard-db.test.php` | Each step runs with only what it requires, and a second run changes nothing |

Plugins do not use this file. See [Plugin Schema Migrations](https://docs.fogproject.org/en/latest/development/plugin-schema-migrations/).
