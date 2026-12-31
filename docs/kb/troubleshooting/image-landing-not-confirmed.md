---
title: Image Capture Never Confirmed Landing
aliases:
    - Image Capture Never Confirmed Landing
    - 1.6/kb/troubleshooting/image-landing-not-confirmed
description: The image replicator warns that a capture into a group never confirmed landing, and the image is not copied to the other groups
context_id: image-landing-not-confirmed
tags:
    - images
    - replication
    - troubleshooting
    - 1_6-changes
---

# Image Capture Never Confirmed Landing

>[!info] FOG 1.8
>This page describes FOG 1.8 and later.

## Symptom

The image replicator log on a storage group's master shows this warning in
each cycle:

```
<image>: the capture into group <group> never confirmed landing (since <time>). <group> stays the only sender and the image is not copied to the other groups. Check the image folder on <node>, then use Confirm branch copy or Use primary copy on the image's Storage Groups tab.
```

On the image's **Storage Groups** tab, the badge reads **Newest copy:
*group* (landing not confirmed)**. The **Newest Copy** column on **Storage
Sync** shows the same text. The other storage groups do not get the image.

## Cause

A capture from a host at a site lands on that site's master. FOG then marks
that group as the holder of the newest copy, in two steps. It moves the
upload into the image folder, then it records the new image generation.

If the server stops between the two steps, or the database refuses the
second write, FOG cannot tell which copy is newest. The capture's group then
stays the only sender, so the primary group never overwrites a newer capture.
FOG shows this state 15 minutes after the capture, when no capture of the
image is pending.

## What to do

Check the image folder on the node the warning names. Then, on the image's
**Storage Groups** tab, click one of the two buttons. They show only to a
user with the `image.edit` permission.

- **Confirm branch copy:** the folder holds the new capture. That copy is the
  newest copy. The primary group gets it, then sends it to the other groups.
- **Use primary copy:** the folder is old or incomplete. The primary group's
  copy is the newest copy again, and it replaces the copy in the branch group.

To capture the image again also settles it.

See [[management/web/images#When the landing is not confirmed|Images: When the landing is not confirmed]].
