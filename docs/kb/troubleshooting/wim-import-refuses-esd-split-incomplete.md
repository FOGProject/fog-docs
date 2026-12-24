---
title: WIM Import Refuses an ESD, Split or Incomplete File
aliases:
    - WIM import refuses an ESD, split or incomplete file
    - Read WIM File Failed
    - Import WIM File Failed
description: Why FOG refuses to import an image.wim that is an ESD file, a split file or an incomplete file
context_id: wim-import-refuses-esd-split-incomplete
tags:
    - troubleshooting
    - windows
    - images
---

# WIM Import Refuses an ESD, Split or Incomplete File

## Symptom

You click **Read file** or **Import** on the **WIM File** tab of an image. FOG
refuses the file, with the title `Read WIM File Failed` or
`Import WIM File Failed`. The message gives the reason.

This feature is in FOG 1.9 and later.

## Cause

The `image.wim` in the image folder is one of these:

- an ESD file;
- a split file;
- an incomplete file.

FOG cannot import these files. The refusal changes nothing.

## Fix

- **ESD file or split file:** the message gives a `dism` command that converts the file. Run that command.
- **Incomplete file:** get a complete copy of the file.

Then copy the result to the image folder as `image.wim`, and click **Read file**
again. See [[management/web/wim-imaging#Import an existing WIM file|Import an existing WIM file]].
