---
title: Export Software Page Shows No Table and No Export Buttons
aliases:
    - Export Software does not work
    - Exporting Software does not work
description: Why the Export Software page showed only its column headers, and how to export software on an earlier version
context_id: export-software-page-shows-no-table
tags:
    - troubleshooting
    - 1_9-changes
    - export
    - software
---

# Export Software Page Shows No Table and No Export Buttons

>[!info] FOG 1.8 and later
>The fix is on `dev-branch` now, and in stable with the next release.

## Symptom

Open **Software Management** → **Export Software**. The page shows the
title and a row of column names, but no list of software. The **CSV (All)**,
**JSON (All)**, **Copy**, **Excel** and **Print** buttons do not show. No
error message shows. The export pages of the other areas, such as
**Export Host**, work.

>[!info] Applies to FOG 1.9 and later
>If your role may also import software, the menu entry is **Import & Export**,
>not **Export Software**. The export part is at the top of that page.

## Cause

Each export page loads a script that draws its table and its buttons. The
Software area did not have that script. The page loaded the script of the
software list instead, and that script does not draw the export table.

## Fix

Update to a FOG version that has the fix. Updating to `dev-branch` is a
supported way to get it now.

## Workaround on earlier versions

The export itself still works. Sign in to the FOG web UI, then open this
address in the same browser:

```
https://<fog-server>/fog/management/index.php?node=software&sub=exportAll
```

The browser downloads a CSV file of all software entries. For a JSON file,
add `&format=json` to the end of the address.

## See also

- [CSV Import / Export](https://docs.fogproject.org/en/latest/kb/reference/csv_import_export/)
