---
title: A List Keeps the Old Row Count
aliases:
    - Rows Per Page Does Not Change
    - FOG_VIEW_DEFAULT_SCREEN Has No Effect
description: Why a list such as Hosts kept an old number of rows after a settings change, and what changes after the update
context_id: list-keeps-old-row-count
tags:
    - troubleshooting
    - web-ui
    - settings
---

# A List Keeps the Old Row Count

## Symptom

You change **FOG_VIEW_DEFAULT_SCREEN**, for example from `25` to `50`. A list
such as **Hosts** or **Images** still shows 25 rows per page. A change of
**FOG_TABLE_SCROLL_MODE** from `infinite` to `paged` can also leave an odd row
count.

## Cause

FOG saves the layout of each list for each user. The saved layout held a row
count. That saved count replaced the new setting.

## Fixed in

The fix is on `dev-branch` now (FOGProject/fogproject#3559). It is in stable
with the next release.

After the update, each saved row count goes back to the default once. Later,
your own row count stays until one of the two settings changes. Then it goes
back to the default again. Your columns, their widths and the sort order stay.

## Workaround for older versions

Select the row count again in the selector above each list.

See [[management/web/list-layout|Arranging Lists]].
