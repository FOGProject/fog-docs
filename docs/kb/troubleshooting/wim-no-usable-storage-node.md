---
title: WIM Imaging Found No Usable Storage Node
aliases:
    - WIM imaging found no usable storage node for this task.
description: Why the boot menu refuses a WIM task when no enabled storage node can serve it
context_id: wim-no-usable-storage-node
tags:
    - troubleshooting
    - windows
    - boot-menu
    - storage
---

# WIM Imaging Found No Usable Storage Node

## Symptom

A host boots for a WIM task and does not start WinPE. The boot menu shows:

```
WIM imaging found no usable storage node for this task.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

## Cause

FOG finds no storage node that can serve the task. One of these is true:

- The task has no storage node.
- The storage node is disabled.
- The storage node is not the node that FOG assigned to the task.

## Fix

- Open the storage group of the image. Check that it has a node that is
  enabled.
- Start the task again, so that FOG assigns a node.
- Boot the host again.

See [WIM imaging needs HTTPS](https://docs.fogproject.org/en/latest/management/web/storage-node/#wim-imaging-needs-https).
