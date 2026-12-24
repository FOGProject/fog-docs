---
title: The Path Requested Is Already in Use by Another Image
aliases:
    - The path requested is already in use by another image!
    - Two images with the same path
    - Duplicate image path
description: Why FOG refuses an image path that another image has, from the web page, the REST API or a CSV import, and what to do
context_id: image-path-already-in-use
tags:
    - troubleshooting
    - images
---

# The Path Requested Is Already in Use by Another Image

>[!info] Fixed on `dev-branch` (1.8.1.923), and in stable with the next release.
>See [fogproject#3693](https://github.com/FOGProject/fogproject/pull/3693).

## Symptom

FOG refuses to save an image with this message:

```text
The path requested is already in use by another image!
```

The web page shows it. The REST API answers with error 400. A CSV import fails
the row.

## Cause

Another image already has that folder. Two images with one folder share their
files, so a capture of one replaces the files of the other.

FOG compares folders, not text. `win`, `win/`, `/win` and `Win` are one folder.

Before the fix, the REST API and the CSV import accepted a folder that another
image had. The web page refused the same path, but did not treat `win/` or
`/win` as `win`.

## What to do

- Use a folder name that no other image has.
- In a script that copies an image over the REST API, send a new `path` for the
  copy. Do not send the path of the source image.
- In a CSV file, change the path in the failed row, and import that row again.

Images that already share a folder still save until you change the path. To
separate them, give one of them a new path. A path change moves no files, so
capture that image again.

A path inside or around the folder of another image gets a different message.
See
[[kb/troubleshooting/capture-refused-image-folder-holds-another-image|Capture or Image Path Refused]].
