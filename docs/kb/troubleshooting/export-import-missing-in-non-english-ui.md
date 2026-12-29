---
title: Export and Import Menu Entries Missing When the UI Language Is Not English
aliases:
    - Export Host missing from the menu
    - Import Host missing from the menu
description: Why the Export and Import sub-menu entries showed only in English, and how to reach those pages on an earlier version
context_id: export-import-missing-in-non-english-ui
tags:
    - troubleshooting
    - 1_9-changes
    - import
    - export
    - language
---

# Export and Import Menu Entries Missing When the UI Language Is Not English

>[!info] FOG 1.6 and later
>The fix is in FOG 1.7.0.

>[!info] Applies to FOG 1.9 and later
>A user who may both export and import sees one **Import & Export** entry, not
>two separate entries. Bookmarks to the old pages still work.

## Symptom

The UI language is not English, for example Français or Deutsch. The
sub-menu of **Host Management** shows the list and create entries, but no
**Export** or **Import** entry. The same is true for groups, images, snapins,
printers, modules, software, users, storage groups and storage nodes. In
English the entries are there, for example **Export Host** and
**Import Host**.

## Cause

Earlier versions built the label from two pieces: the word "Export" and the
name of the page. The code looked up the name after it had already been
translated. In English the lookup found the name. In any other language it
found nothing, so the menu left the entry out.

## Fix

Update to a FOG version that has the fix. Each entry is now one whole phrase,
so it shows in every language. Until a translator adds the phrase for your
language, it shows in English.

## Workaround on earlier versions

The pages still work. Open them by their address. For hosts:

```
https://<fog-server>/fog/management/index.php?node=host&sub=export
https://<fog-server>/fog/management/index.php?node=host&sub=import
```

For another page, change `host` to the node of that page, for example
`group`, `image` or `snapin`. Or switch the UI language to English, use the
menu, and switch back.

## See also

- [[1.6/kb/reference/csv_import_export|CSV Import / Export]]
