---
title: Import Does Nothing for a File That Is Not CSV or JSON
aliases:
    - Only a CSV or JSON file can be imported
    - Import button does nothing
description: Why an Import page showed no message for a file that is not CSV or JSON, and what FOG shows now
context_id: import-does-nothing-for-a-non-csv-file
tags:
    - troubleshooting
    - 1_9-changes
    - import
---

# Import Does Nothing for a File That Is Not CSV or JSON

>[!info] FOG 1.6 and later
>The fix is in FOG 1.7.0.

## Symptom

On an **Import** page, for example **Host Management → Import Hosts**, you
pick a file and click **Import**. Nothing happens, and no message shows. The
file is not a CSV or JSON file, for example a `.xlsx` or `.pdf` file.

>[!info] Applies to FOG 1.9 and later
>If your role may also export, the menu has one **Import & Export** entry in
>place of the separate import entry. The import part is below the export part
>on that page.

With the fix, the page shows this message instead:

```
Only a CSV or JSON file can be imported.
```

## Cause

Earlier versions answered such a file with a redirect back to the Import
page. The page sends the file in the background, so the browser sent the
file again at each redirect until it gave up. No message reached the page.

## Fix

Update to a FOG version that has the fix. Then save the file as CSV, or use
the JSON file that **JSON (All)** writes, and import it again.

## Workaround on earlier versions

Import only a file whose name ends in `.csv` or `.json`. In a spreadsheet
program, use **Save As** and pick CSV.

## See also

- [CSV Import / Export](https://docs.fogproject.org/en/latest/kb/reference/csv_import_export/)
