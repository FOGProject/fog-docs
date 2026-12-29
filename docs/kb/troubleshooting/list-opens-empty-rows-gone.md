---
title: A List Opens Empty, With "Showing 212 to 180 of 180 Entries"
aliases:
    - A list opens empty
description: A list that has become shorter since your last visit opened with no rows until you scrolled. Fixed on dev-branch
context_id: list-opens-empty-rows-gone
tags:
    - troubleshooting
    - web-ui
    - kb
---

# A List Opens Empty, With "Showing 212 to 180 of 180 Entries"

>[!info] Fixed on dev-branch
>The fix is on `dev-branch`. It is in stable with the next release.

## Symptom

You open a list, such as **List All Hosts**, and it shows no rows. The text under the list has a
first number that is higher than the total, such as "Showing 212 to 180 of 180 entries". The rows
appear when you scroll.

When **View mode** is set to pages, the list says "No matching records found" and, for example,
"Showing 226 to 60 of 60 entries".

## Cause

FOG remembers the place where you left a list. When you left it near the end and rows were removed
since, that place is past the end of the list.

## Fix

Update the FOG server to a version that has the fix. The list then opens at its last rows. A list
with pages opens at its first page.

## Workaround on earlier versions

Scroll the list, or go to the first page.
