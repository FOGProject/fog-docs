---
title: Deploy Fails — Calculated Filesystem Size Is Larger Than Device Size
aliases:
    - Calculated Filesystem Size Is Larger Than Device Size
description: An older FOS refuses an NTFS image that a newer FOS captured
context_id: deploy-calculated-filesystem-size-larger
tags:
    - troubleshooting
    - imaging
    - deploy
    - ntfs
    - fos
---

# Deploy Fails — Calculated Filesystem Size Is Larger Than Device Size

## Symptom

A deploy of a Windows (NTFS) image stops with this message, and the task shows
as failed:

```
Invalid image: calculated filesystem size is larger than device size.
```

The old content of the partition is already erased at this point.

## Cause

All of these are true:

- The image was captured with a FOS that has Partclone 0.3.56.
- The client runs an older FOS, with Partclone 0.3.47.
- FOG did not resize the NTFS partition, and its size is not a multiple of
  4,096 bytes.

The newer Partclone also stores the last part of such a partition. The older
one counts that part as too much.

An image that an older FOS captured deploys with both.

## How to fix it

Update FOS on the FOG server, then deploy the image again. Go to **FOG
Configuration** → **Kernel Update** and **Initrd Update** and install the
newest version. If a host has its own kernel or init in its settings, update
that file too.
