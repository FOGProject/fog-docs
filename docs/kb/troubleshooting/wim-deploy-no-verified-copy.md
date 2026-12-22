---
title: WIM Deploy Needs a Verified Copy of the Image on the Storage Node
aliases:
    - WIM deploy needs a verified copy of the image on the storage node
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

See [[kb/troubleshooting/deploy-refused-no-verified-copy|Deploy Refused — No Verified Copy]]
and [[1.6/management/web/images#Integrity verification|Integrity verification]].
