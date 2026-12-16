---
title: An API Join Re-created a Deleted Row
aliases:
    - An API Join Re-created a Deleted Row
    - PUT join answers 404 not_found
description: A PUT /{class}/join that raced a delete re-created the deleted row or overwrote another row; from FOG 1.8 it answers 404 and writes nothing
context_id: api-join-re-created-a-deleted-row
tags:
    - 1_8-changes
    - troubleshooting
    - api
---

# An API Join Re-created a Deleted Row

>[!info] Applies to FOG 1.8 and later

## Symptom

A `PUT /fog/{class}/join` request edits several rows at once. While it ran,
another request deleted one of the matched rows. The join answered 202, and
one of these happened:

- The deleted row came back, with the values from the join body.
- On a class with one unique key, a different row changed. It was the row that
  held the unique value the join body sent.

From FOG 1.8, the same join answers 404 with the problem code
`<class>.not_found`, for example `imagetype.not_found`. Nothing is written for
any row in the request. The same answer comes on `/fog/...` and on
`/fog/api/v1/...`.

## Cause

The join first lists the rows that match the request. Then it loads each row
again to edit it. A row deleted between those two steps was not found on the
second load. The save that followed treated the row as new, and it wrote the
row back. On a class with one unique key, that write landed on the row that
held the same value.

## Fixed in

FOG 1.8 (fogproject#2929, scorecard row 77). The join checks each row when it
loads it. A missing row ends the request with 404, the same answer
`PUT /fog/{class}/{id}` gives for a missing row. The join runs in one database
transaction, so the edits of the rows before it are undone.

## Workaround

List the rows again, then send the join again without the deleted row. On a
version without the fix, do not run a join and a delete on the same rows at the
same time.
