---
title: The Details of a List Row Are Cut Off on a Phone
aliases:
    - Details Row Cut Off
    - Blank Space at the End of a List
description: On a small screen, the opened details of a list row were cut off, and a long list ended in blank space
context_id: list-details-cut-off-on-a-phone
tags:
    - troubleshooting
    - web-ui
---

# The Details of a List Row Are Cut Off on a Phone

## Symptom

On a small screen, a list hides some columns. A tap on a row opens its details
with these columns. Then one or more of these happen:

- Long text ends in `...`.
- A list with one or two rows shows only a small part of the details.
- A long list ends in blank space.
- The line under the list has wrong numbers, for example
  `Showing 13 to 3 of 3 entries`.

## Cause

FOG used the rules of a normal row for the details: one line of text, and the
height of one row. It also counted the height of the details as rows.

## Fixed in

The fix is on `dev-branch` now. It is in stable with the next release.

## Workaround

Turn the phone sideways, or use a wider window. The list then hides fewer
columns.
