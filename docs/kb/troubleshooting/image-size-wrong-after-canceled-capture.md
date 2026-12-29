---
title: The Host HDD Size of an image is 0 or too small after a canceled or failed capture
aliases:
    - Host HDD Size is 0
    - Host HDD Size too small after a failed capture
description: Why the stored size of an image was lost or cut short by a capture that did not finish, and how to get it back
context_id: image-size-wrong-after-canceled-capture
tags:
    - troubleshooting
    - images
    - capture
    - 1_9-changes
---

# The Host HDD Size of an image is 0 or too small after a canceled or failed capture

>[!info] Fixed in FOG 1.9

## Symptom

The **Host HDD Size** of an image is 0, or smaller than it must be. A capture of
the image was canceled or failed.

## Cause

Before FOG 1.9, FOG cleared the stored size of the image when a capture started,
and filled it while the capture ran. A capture that did not finish left the image
with no size, or with only a part of the new sizes. The image still had its old
files.

## In FOG 1.9

The stored size changes only when the capture finishes. Until then, the image
page shows the old size. A capture that is refused, fails or is canceled leaves
the size as it was.

## Fix

To repair an image that lost its size, on any FOG version, capture it again and
let the capture finish. An update alone does not bring the size back.

>[!warning] A new capture replaces the image
>Capture from a computer that has the content that you want in the image.
