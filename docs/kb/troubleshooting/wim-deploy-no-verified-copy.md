---
title: WIM Deploy Needs a Verified Copy of the Image on the Storage Node
aliases:
    - WIM deploy needs a verified copy of the image on the storage node
    - Waiting for WIM image verification
description: Why the boot menu refuses a WIM deploy when the storage node holds no verified copy of the image
context_id: wim-deploy-no-verified-copy
tags:
    - troubleshooting
    - windows
    - boot-menu
    - storage
    - images
---

# WIM Deploy Needs a Verified Copy of the Image on the Storage Node

## Symptom

A host boots for a WIM deploy and does not start WinPE. The boot menu shows:

```
WIM deploy needs a verified copy of the image on the storage node <node name>.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

If the menu shows **Waiting for WIM image verification**, nothing failed. See
[The host waits for verification](#the-host-waits-for-verification).

## Cause

A WIM deploy always reads a verified copy of the image. The node has no copy
that is **Verified** for the current capture. The capture is new and nobody
verified it, the copy is **Stale**, **Failed** or **Unavailable**, or the
FOGImageVerify service does not run on the node.

## Fix

- Open the image and click the **Integrity** tab. Find the state of the node.
- Click **Verify Image**, or wait for the node to check the image.
- Check the service on the node: `systemctl status FOGImageVerify`.
- Boot the host again.

## The host waits for verification

FOG verifies a new capture before a WIM deploy can use it. If the host boots
before that verification ends, the boot menu shows **Waiting for WIM image
verification**. The screen shows with every deploy policy, **Require Verified**
included.

- The host tries again every 15 seconds. When the copy is verified, the next
  try starts WinPE. You do not press a key.
- The deploy task stays in the queue while the host waits.
- To try again now, select **Retry deployment** or press `r`.
- To leave the screen, select **Exit iPXE** or press `x`. The task stays in the
  queue, and the next network boot tries it again.

If the wait does not end, check the service on the node:
`systemctl status FOGImageVerify`. If the verification fails, the next try shows
a refusal message in place of the wait screen.

See [[kb/troubleshooting/deploy-refused-no-verified-copy|Deploy Refused — No Verified Copy]]
and [Integrity verification](https://docs.fogproject.org/en/latest/management/web/images/#integrity-verification).
