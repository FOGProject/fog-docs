---
title: WIM Imaging Needs an IP Address for the Storage Node
aliases:
    - WIM imaging needs an IP address for the storage node
description: Why the boot menu refuses a WIM task when the storage node has no IP address
context_id: wim-node-needs-ip-address
tags:
    - troubleshooting
    - windows
    - boot-menu
    - storage
---

# WIM Imaging Needs an IP Address for the Storage Node

## Symptom

A host boots for a WIM task and does not start WinPE. The boot menu shows:

```
WIM imaging needs an IP address for the storage node <node name>.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

## Cause

The **IP Address** field of the storage node is empty. WinPE connects to the
node by IP address.

## Fix

- Open the storage node. Enter its IP address in the address field, and save.
- Boot the host again.

See [Addresses](https://docs.fogproject.org/en/latest/management/web/storage-node/#addresses-16).
