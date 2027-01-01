---
title: Image Pulls Fail With HTTP 503 After a Storage Node Path Change
aliases:
    - The manifest request failed HTTP 503
    - Storage node image path changed
    - FOG cannot send image files from the folder
description: Why a storage node no longer sends images over HTTPS after its image path changed, and the two steps that fix it
context_id: storage-node-image-path-changed
tags:
    - troubleshooting
    - storage
---

# Image Pulls Fail With HTTP 503 After a Storage Node Path Change

>[!info] FOG names this cause from 1.9 on.
>See [fogproject#4714](https://github.com/FOGProject/fogproject/issues/4714).
>An older version has the same cause, but shows only the HTTP 503.

## Symptom

The image path of a storage node was changed in the web UI or through the API.
After that, other storage nodes cannot pull images from it over HTTPS. Their
replication log shows:

```text
pull failed: The manifest request failed: HTTP 503
```

From 1.9 on, the fault log of the changed node names both folders:

```text
FOG cannot send image files from the folder /images2 of this storage node: its web server is set up for the folder /images.
```

## Cause

The web server of a storage node sends image files only from the folder that the
FOG installer wrote into its configuration. A change in the web UI does not
change that configuration.

## What to do

On the storage node whose path changed:

1. In `/opt/fog/.fogsettings`, set `STORAGE_image_share_path` to the new path.
2. Run the FOG installer again.

The installer also writes the NFS exports for the new path. If the change was a
mistake, set the old path again in the web UI instead.
