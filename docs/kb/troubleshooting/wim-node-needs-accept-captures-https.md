---
title: WIM Capture Needs Accept Captures Over HTTPS on the Storage Node
aliases:
    - WIM capture needs "Accept captures over HTTPS" on the storage node
description: Why the boot menu refuses a WIM capture when the storage node does not accept captures over HTTPS
context_id: wim-node-needs-accept-captures-https
tags:
    - troubleshooting
    - windows
    - boot-menu
    - storage
---

# WIM Capture Needs Accept Captures Over HTTPS on the Storage Node

## Symptom

A host boots for a WIM capture and does not start WinPE. The boot menu shows:

```
WIM capture needs "Accept captures over HTTPS" on the storage node <node name>.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

## Cause

The storage node has **Accept captures over HTTPS** turned off. WinPE uploads
`image.wim` to the node over HTTPS only. It does not use the NFS share.

## Fix

- Open the storage node. Check **Accept captures over HTTPS** and save.
- Check that **Serve images over HTTPS** is on, and that the node has a TLS pin.
- Boot the host again.

See [Accept captures over HTTPS](https://docs.fogproject.org/en/latest/management/web/storage-node/#accept-captures-over-https).
