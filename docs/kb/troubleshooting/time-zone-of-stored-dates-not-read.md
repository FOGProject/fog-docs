---
title: No Database Connection — The Time Zone of the Stored Dates Could Not Be Read
aliases:
    - No Database Connection — The Time Zone of the Stored Dates Could Not Be Read
    - the time zone of the stored dates could not be read or set
description: Why FOG refuses its database connection when the database account cannot read the table storageEpoch, and how to give it that right
context_id: time-zone-of-stored-dates-not-read
tags:
    - 1_8-changes
    - troubleshooting
    - database
---

# No Database Connection — The Time Zone of the Stored Dates Could Not Be Read

>[!info] Applies from the January 11, 2027 stable release

## Symptom

The web interface shows the page for a database that is down, although the
database runs. The error log of the web server has this line:

```text
No database connection: the time zone of the stored dates could not be read or set: <reason>
```

## Cause

FOG reads from the table `storageEpoch` which time zone its stored dates use.
Without that value, FOG would store wrong times, so it refuses the connection.

- **The reason says `SELECT command denied`:** the database account of FOG has no
  right to read that table. The accounts that the FOG installer makes have it.
  An account that you made by hand can lack it.
- **Any other reason:** the database had a fault at that moment. FOG tries again
  with the next request.

## Fix

Give the account the right to read all tables of the FOG database. Use the
account name and the host from your own setup:

```sql
GRANT SELECT ON fog.* TO 'youraccount'@'yourhost';
```

## Related

- [Storage Node Log Shows "The node database was not found"](https://docs.fogproject.org/en/latest/kb/troubleshooting/node-database-not-found/)
