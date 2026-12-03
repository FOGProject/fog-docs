---
title: An Exported Cell Starts With an Apostrophe
aliases:
    - An exported cell starts with an apostrophe
    - CSV export adds an apostrophe
    - Apostrophe at the start of a CSV cell
description: Why a CSV export from FOG puts an apostrophe before a cell that starts with =, +, -, or @, and what to do about it
context_id: export-cell-starts-with-apostrophe
tags:
    - troubleshooting
    - reports
    - security
---

# An Exported Cell Starts With an Apostrophe

>[!info] FOG 1.6 and later
>This behavior is in FOG 1.6 dev-branch builds after 2026-12-03. It reaches `stable` with the next monthly stable release.

## Symptom

A cell in a CSV file from FOG starts with an apostrophe, for example
`'=SUM(A1)` or `'-host01`. You see it in a report's **CSV**, **CSV (All)**,
or **Copy** output, and in the **Copy** output of a management list.

The **CSV (All)** export on a management list (for example Hosts or Snapins)
does not add the apostrophe. **Import** reads that file back, so it keeps
each value exactly as stored.

## Cause

A spreadsheet runs a cell that starts with `=`, `+`, `-`, or `@` as a formula.
A cell that starts with a tab or a carriage return can do the same. Some
values in FOG come from client machines, for example host names, disk models,
and serial numbers. A client can set such a value to a formula. This is a
spreadsheet formula injection.

FOG adds a leading apostrophe to these cells. The spreadsheet then reads the
cell as text.

A plain negative number, such as `-5`, is not changed.

## Fix

You do not need to do anything. The apostrophe is not part of the stored
value. FOG adds it only to the export. A spreadsheet shows the text without
the apostrophe.

To remove the apostrophe from a file, use find and replace in your
spreadsheet or in a text editor. Do this only for a file that you trust.

## See also

- [[1.6/management/web/reports#Exporting|Exporting]]
