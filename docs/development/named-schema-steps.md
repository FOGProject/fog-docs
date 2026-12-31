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
It also covers the change to one file for each step.

## Why steps have names

A numbered step is identified only by its place in a list. The database stores
one number: how many steps it ran. Two branches that each add step 571 give
one number to two different steps. A server that ran one branch's 571, then
updated to code that carries the other branch's 571, skips that step. There is
no error. The missing table or column shows up later.

A named step carries its identity. So a database can run exactly the steps it
lacks, in any order of merges.

## Why each step is its own file

At first, every new step went to the end of one file, `commons/schema-named.php`.
Two branches that each added a step then changed the same lines, and Git
reported a conflict each time. Since December 20, 2026
([#3193](https://github.com/FOGProject/fogproject/issues/3193)), that file is
frozen, and each new step is its own file in `commons/schema-named/`. Two
branches add two files, and there is no conflict.

The steps in the frozen file stay there. Do not move them.

## How a database decides what to run

| Part | Where |
|---|---|
| Steps 1 to 570 | `packages/web/commons/schema.php`. Frozen: nothing is added |
| The first named steps | `packages/web/commons/schema-named.php`. Frozen: nothing is added |
| Every new step | `packages/web/commons/schema-named/<id>.php`, one file for each step |
| What a database ran | The `schemaVersion` table (the number, up to 570) and the `schemaNamedSteps` table (one row for each ID) |

The schema updater runs the numbered steps first. Then it reads the frozen file
and the directory as one list, and compares its IDs with the IDs in
`schemaNamedSteps`:

| ID is | Meaning | The updater |
|---|---|---|
| In the code, not in the table | Pending | Runs it, then records it |
| In both | Done | Does nothing |
| In the table, not in the code | The database ran newer FOG code | Runs nothing, and shows "This database ran schema steps this version does not know". Update FOG on this server |

The steps run in this order: first the frozen file, then the directory. In the
directory, a step runs after the steps that it requires. Between steps that do
not need each other, the file name decides.

The installer and the revert tool write a database's schema state as the
number, then `+` and the sorted IDs, for example
`570+gh2914-winpe-media,gh2959-host-site-scope`.

## Adding a step

> [!warning]
> Never add a step to `commons/schema.php` or to `commons/schema-named.php`.
> Never rename or remove a named step: every database that ran it records its
> ID.

Add one file, `packages/web/commons/schema-named/gh1234-short-slug.php`. It
returns one step:

```php
<?php
return [
    'id' => 'gh1234-short-slug',
    'requires' => ['gh1200-earlier-step'],
    'run' => function (): array {
        return ["CREATE TABLE IF NOT EXISTS ..."];
    },
];
```

- **File name**: the ID and `.php`. FOG refuses a file whose name is not its ID.

- **`id`**: `gh<issue>-<slug>`. Lowercase letters, digits and single hyphens,
  a letter first, 64 characters or fewer. Write it on a line of its own: the
  installer reads the IDs as text.
- **`requires`** (optional): the IDs this step needs. This is the only order that a
  step can rely on. Do not require a step from another branch that has not
  merged.
- **`run`**: a closure that returns a list of statements. A statement is a SQL
  string, or a callable that returns `true` or an error string.

The step must guard itself. It must succeed whether or not a step from another
branch ran first, and a second run must change nothing:

- Use `CREATE TABLE IF NOT EXISTS` and `INSERT IGNORE`.
- Read `information_schema` before an `ALTER`.
- Never treat an error, such as a duplicate column, as "already done".

A new column also needs the schema manifest regenerated, with
`bin/schema-manifest.php`.

Three tests check every step:

| Test | What it checks |
|---|---|
| `tests/schema-named-file.test.php` | Valid and unique IDs, file names that match, and each `requires` names a step that runs earlier |
| `tests/schema-named-runner-db.test.php` | Pending, done and unknown IDs, the ledger, and the run order |
| `tests/schema-named-self-guard-db.test.php` | Each step runs with only what it requires, and a second run changes nothing |

Plugins do not use these files. See [[plugin-schema-migrations|Plugin Schema Migrations]].
