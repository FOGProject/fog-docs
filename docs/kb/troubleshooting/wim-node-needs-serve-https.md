---
title: WIM Imaging Needs Serve Images Over HTTPS on the Storage Node
aliases:
    - WIM imaging needs "Serve images over HTTPS" on the storage node
description: Why the boot menu refuses a WIM task when the storage node does not serve images over HTTPS
context_id: wim-node-needs-serve-https
tags:
    - troubleshooting
    - windows
    - boot-menu
    - storage
---

# WIM Imaging Needs Serve Images Over HTTPS on the Storage Node

## Symptom

A host boots for a WIM task and does not start WinPE. The boot menu shows:

```
WIM imaging needs "Serve images over HTTPS" on the storage node <node name>.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

## Cause

The storage node that serves the task has **Serve images over HTTPS** turned
off. WinPE reads the image from the node over HTTPS only. A WIM deploy and a
WIM capture both need the setting.

## Fix

- Open the storage node. Check **Serve images over HTTPS** and save.
- Check that the node has a TLS pin. See
  [[kb/troubleshooting/wim-node-needs-tls-pin|WIM imaging needs a TLS pin for the node]].
- Boot the host again.

See [WIM imaging needs HTTPS](https://docs.fogproject.org/en/latest/management/web/storage-node/#wim-imaging-needs-https).
