---
title: Image Size on Server Is 0 or Belongs to Another Image
aliases:
    - Image size is 0 for an image in a subfolder
description: The size on the server is 0, or is the size of another image, when the path of the image has a subfolder
context_id: image-size-wrong-folder
tags:
    - troubleshooting
    - images
    - storage
---

# Image Size on Server Is 0 or Belongs to Another Image

## Symptom

An image has a path with a subfolder, such as `win/11`. Its size on the
server is 0, although the files are there. Or it shows the size of another
image. Capture and deploy work.

## Cause

The Image Size service used only the last part of the path. For `win/11` it
read the folder `/images/11`, not `/images/win/11`. When no folder had that
name, it stored 0.

## Fixed in

`dev-branch` after 1.8.1.1299, and the next stable release.
The service reads the full path of the image. The size is correct after the
next pass of the Image Size service.

## Workaround for older versions

None is needed. Only the size that FOG shows is wrong.
