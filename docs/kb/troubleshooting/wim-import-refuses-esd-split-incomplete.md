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
`Import WIM File Failed`. The message is one of these:

```text
This is an ESD file (solid compression), also when its name ends in .wim. Convert the edition you need on a Windows computer: dism /Export-Image ...
This is one part of a split WIM file (.swm). Export it to one file on a Windows computer: dism /Export-Image ...
image.wim is not complete. Wait until the copy is done, or copy it again.
```

This feature is in FOG 1.9 and later.

## Cause

The `image.wim` in the image folder is one of these:

- an ESD file;
- a split file;
- an incomplete file.

FOG cannot import these files. The refusal changes nothing.

## Fix

### ESD file

1. On a Windows computer, open a command prompt as administrator in the folder of the file.
2. List the editions and note the number of the one you need:

    ```text
    dism /Get-WimInfo /WimFile:install.esd
    ```

3. Export that edition. Replace `N` with its number, and `install.esd` with the name of your file:

    ```text
    dism /Export-Image /SourceImageFile:install.esd /SourceIndex:N /DestinationImageFile:image.wim /Compress:max /CheckIntegrity
    ```

### Split file

Do the same steps in the folder that holds every `.swm` part. Use this command
for the export:

```text
dism /Export-Image /SourceImageFile:install.swm /SWMFile:install*.swm /SourceIndex:N /DestinationImageFile:image.wim /Compress:max /CheckIntegrity
```

### Incomplete file

Wait until the copy is done. If it is done, copy the file again, or get a
complete copy of it.

### Import the result

Copy the new `image.wim` to the image folder and click **Read file** again. The
new file holds one edition, so its index is 1. See
[Import an existing WIM file](https://docs.fogproject.org/en/latest/management/web/wim-imaging/#import-an-existing-wim-file).
