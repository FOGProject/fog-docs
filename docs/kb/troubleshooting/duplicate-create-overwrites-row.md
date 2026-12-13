---
title: A Create With a Taken Unique Value Replaced the Existing Row
aliases:
    - A Create With a Taken Unique Value Replaced the Existing Row
    - POST overwrote an existing row
    - POST now answers 409 resource.duplicate
    - Web UI Add replaced an existing item
description: A REST POST, an import, or a web UI Add with a taken unique value replaced the existing row, and now answers 409 resource.duplicate
context_id: duplicate-create-overwrites-row
tags:
    - 1_6-changes
    - troubleshooting
    - web-ui
    - api
---

# A Create With a Taken Unique Value Replaced the Existing Row

>[!info] Applies to FOG 1.6

## Symptom

A REST `POST`, an import, or a web UI **Add** used a unique value that was
already taken. FOG replaced the existing row with the new data. The request
answered 200, or it answered 500.

After the fix, the same `POST` answers 409 with the problem code
`resource.duplicate`. The `errors` list names the field. The response does not
contain the value.

## Cause

FOG sent every new row to the database as `INSERT … ON DUPLICATE KEY UPDATE`.
When the new row collided with an existing row on a unique key, the database
updated the existing row instead of refusing the create.

## Fixed in

The fix is on `dev-branch` now. It is in stable with the next release.

- A create is a plain `INSERT`. A duplicate answers 409 `resource.duplicate`
  on `/api/v1` and on the unversioned routes. See
  [[1.6/kb/integrations/api-problems|API Problem Codes]].
- An import fails the row that collides on a unique key. The row is listed in
  the `warning` of the 202 answer. The existing row is not changed.
- A web UI **Add** page shows its own failure message with the field names.
- The existing name check still answers 409 `request.conflict`.

An update that moves a row onto a taken unique key still answers 500.

## Workaround

On a version without the fix, read the item before you create it. Check that
the unique value is free.

To change an existing row, send `PUT` or `PATCH` to that row. Do not send a
`POST` to the create route. After the fix, a client that used `POST` to
replace a row gets 409. Change that client to read first, then `PUT` or
`PATCH`.
