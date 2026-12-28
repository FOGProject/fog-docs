---
title: Archived Image Deploy Ends With "Nothing to check against"
aliases:
    - Nothing to check against
    - Archived Deploy Task Is Canceled
description: Why a deploy of an archived image version was accepted and then canceled, with Nothing to check against in the Image Verify log
context_id: archived-image-nothing-to-check-against
tags:
    - troubleshooting
    - images
    - storage-node
---

# Archived Image Deploy Ends With "Nothing to check against"

>[!info] Applies to FOG 1.9 and later

## Symptom

You deploy an archived generation. FOG accepts the task, the computer waits,
and FOG cancels the task. `/opt/fog/log/fogimageverify.log` says:

```
Nothing to check against
```

## Cause

The generation was archived before FOG had checked it. So FOG had no list of
its files.

## Fixed in

The fix is in `working-1.9` (FOGProject/fogproject#3551). FOG 1.9 is not
released yet.

- The **FOGImageVerify** service on the main server builds the list from the
  archive. It does this for new generations, for older ones, and before a
  deploy.
- Each pass builds at most 20 lists for each storage path. It never replaces a
  list.
- You can then deploy these generations from the main server.

The log says:

```
Recorded the checksums of archived generation <number> of image ID <ID> on <path>
```

When FOG cannot build a list, the log gives the reason:

```
The checksums of archived generation <number> of image ID <ID> on <path> are not recorded: <reason>
```

## A generation on a storage node

The main server does not accept a list from a storage node for an older
generation. The node must send the list while the generation is still the
newest one. On a `dev-branch` from after 2026-12-28, that is within about a
minute after the capture. An older FOG can take up to an hour, and a new
capture in that time leaves the older generation without a list.

FOG refuses such a deploy when you create the task:

```
FOG has no recorded checksums for this archived generation on its storage node, so it cannot deploy it. Restore the generation as a new image, and deploy that image.
```

[[management/web/image-archive#Restore a generation|Restore the generation]] as
a new image. Then deploy the new image.
