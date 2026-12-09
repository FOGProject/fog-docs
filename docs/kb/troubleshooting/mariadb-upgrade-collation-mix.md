---
title: Upgrading MariaDB — Illegal mix of collations
aliases:
    - Illegal mix of collations
    - ERROR 1267
    - Upgrading MariaDB
    - utf8mb3_uca1400_ai_ci
description: How to upgrade the MariaDB server under FOG without a collation split, and what to do when a query fails with error 1267 Illegal mix of collations
context_id: mariadb-upgrade-collation-mix
tags:
    - troubleshooting
    - kb
    - database
    - installation
---

# Upgrading MariaDB — Illegal mix of collations

>[!info] FOG 1.6 and later
>This page applies to FOG 1.6. FOG 1.6 pins the collation of every table, so
>a normal MariaDB upgrade is safe.

## What to do

Upgrade MariaDB with the normal steps from the MariaDB vendor, including
`mariadb-upgrade`. Then open the FOG web interface. FOG runs any pending
schema step when you open it. Do not change `collation-server`.

You need no other FOG-specific step. If a FOG page shows error 1267 after the
upgrade, use the check below.

## Why a MariaDB upgrade can split the collations

A `CREATE TABLE` statement with `DEFAULT CHARSET=utf8` and no `COLLATE` takes
the default collation of the server. That default changed between MariaDB
11.4 and MariaDB 11.8. The measured results are:

| Server | Collation for `DEFAULT CHARSET=utf8` |
|---|---|
| MariaDB 10.5 | `utf8_general_ci` (the old spelling of the same collation) |
| MariaDB 11.4 | `utf8mb3_general_ci` |
| MariaDB 11.8 | `utf8mb3_uca1400_ai_ci` |
| MariaDB 12.3 | `utf8mb3_uca1400_ai_ci` |
| MySQL 8.0 and 8.4 | `utf8mb3_general_ci` |

The boundary is between 11.4 and 11.8. A MariaDB upgrade does not rewrite
existing tables. The old tables keep `utf8mb3_general_ci`. A table that you
create after the upgrade gets the new default. A join on a text column across
the two collations then fails:

```
ERROR 1267 (HY000): Illegal mix of collations (utf8mb3_general_ci,IMPLICIT) and (utf8mb3_uca1400_ai_ci,IMPLICIT) for operation '='
```

## How FOG 1.6 prevents this

Every FOG table names `DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci`.
The server default does not change a FOG table.

Schema step 342 repairs an install that is already split. It converts only
the tables with the wrong collation. It uses `ALTER TABLE ... CONVERT TO`. The
web updater runs it.

## Check the collations

Run this query on the database server:

```bash
sudo mysql -e "SELECT TABLE_NAME, TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'fog' AND TABLE_COLLATION <> 'utf8mb3_general_ci'"
```

On MariaDB 10.5, add `AND TABLE_COLLATION <> 'utf8_general_ci'` to the
query. Both spellings are correct there.

An empty result is correct. Every FOG table has the right collation.

## If the query lists tables

1. Open the FOG web interface. Log in as a full administrator.
2. If FOG shows the **Database Schema Installer / Updater** page, click
   **Install/Update**. See [[database-schema-update|Database Schema Updates]].
3. Run the query again. The result must be empty.

If the result is not empty after the update, ask for help on the FOG forums
or open a GitHub issue. Include the query output.
