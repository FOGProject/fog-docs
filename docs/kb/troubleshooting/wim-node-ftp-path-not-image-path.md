---
title: WIM Capture Needs the FTP Path to Be the Image Path
aliases:
    - WIM capture needs the FTP path of the storage node to be its image path
description: Why the boot menu refuses a WIM capture when the FTP path of the storage node differs from its image path
context_id: wim-node-ftp-path-not-image-path
tags:
    - troubleshooting
    - windows
    - boot-menu
    - storage
---

# WIM Capture Needs the FTP Path to Be the Image Path

## Symptom

A host boots for a WIM capture and does not start WinPE. The boot menu shows:

```
WIM capture needs the FTP path of the storage node <node name> to be its image path.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

## Cause

The **FTP Path** of the storage node is not the same folder as its **Image
Path**. A capture over HTTPS goes to a staging folder. FOG then moves the
files into place with the FTP path. The two paths must be the same folder.

## Fix

- Open the storage node. Set **FTP Path** to the value of **Image Path**, and
  save. The default for both is `/images`.
- Boot the host again.
