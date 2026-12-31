---
title: WIM Imaging Needs a TLS Pin for the Storage Node
aliases:
    - WIM imaging needs a TLS pin for the storage node
description: Why the boot menu refuses a WIM task when FOG has no TLS pin for the storage node
context_id: wim-node-needs-tls-pin
tags:
    - troubleshooting
    - windows
    - boot-menu
    - storage
    - tls
---

# WIM Imaging Needs a TLS Pin for the Storage Node

## Symptom

A host boots for a WIM task and does not start WinPE. The boot menu shows:

```
WIM imaging needs a TLS pin for the storage node <node name>.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

## Cause

WinPE checks the TLS key of the storage node against a pin that FOG holds. FOG
has no pin for the node. The node has no address, does not answer on HTTPS, or
serves no key.

## Fix

- Open the storage node. Check its address, and check that it answers on HTTPS.
- Save the node so that FOG reads its TLS key again.
- Boot the host again.

See [The TLS pin of a node](https://docs.fogproject.org/en/latest/management/web/storage-node/#the-tls-pin-of-a-node).
