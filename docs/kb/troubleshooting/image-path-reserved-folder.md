---
title: Please Choose a Different Filename/Path as This Is Reserved
aliases:
    - Please choose a different filename/path as this is reserved
    - Image path in a reserved folder
description: Why FOG refuses an image path in the dev, postdownloadscripts or postinitscripts folder of the image store, and what to do
context_id: image-path-reserved-folder
tags:
    - troubleshooting
    - images
---

# Please Choose a Different Filename/Path as This Is Reserved

## Symptom

FOG refuses to save an image with this message:

```text
Please choose a different filename/path as this is reserved
```

New Image, Edit Image, the REST API and the CSV import give this message. The
REST API answers with error 400.

## Cause

The first folder of the image path is one of these names, in any letter case:

- `dev`
- `postdownloadscripts`
- `postinitscripts`

FOG uses these folders in the image store. `dev` holds the captures in progress.
The other two hold the scripts of the administrator. A capture or a delete of an
image in one of these folders would replace or remove the folder.

So FOG refuses `dev`, `Dev`, `dev/x`, `\dev` and `postinitscripts`.

## What to do

Use another folder name. FOG compares only the whole name of the first folder,
so it accepts `developer`, `dev2` and `lab/dev`.

## Images that already have such a path

A stored image keeps working until its path changes.

FOG refuses to restore a generation of such an image as a new image. The folder
of the new image would be inside the reserved folder too, such as `dev/x_gen3`.
To restore the generation:

1. On the storage node, move the image to a folder outside the reserved folder.
2. In Edit Image, change the image path to the new folder.
3. Restore the generation again.

See [Image Archive](https://docs.fogproject.org/en/latest/management/web/image-archive/).
