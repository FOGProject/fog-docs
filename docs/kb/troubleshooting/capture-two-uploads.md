---
title: Capture Fails at the End — FOG Cannot Tell Which Upload Is the New Capture
aliases:
    - FOG cannot tell which upload is the new capture
    - No file was uploaded over HTTPS; the previous image is kept
description: Why FOG keeps the previous image at the end of a capture when the computer started more than once, and how to capture again
context_id: capture-two-uploads
tags:
    - troubleshooting
    - images
    - capture
---

# Capture Fails at the End — FOG Cannot Tell Which Upload Is the New Capture

## Symptom

A capture runs to the end. Then it fails with one of these messages:

```text
FOG cannot tell which upload is the new capture. It keeps the previous image. Cancel this task and create a new one. If a new task fails too, delete this folder on the storage node: <folder>
```

```text
No file was uploaded over HTTPS; the previous image is kept: <folder>. Cancel this task and create a new one.
```

The image from before the capture is still there and still deploys.

## Cause

A capture goes over HTTPS or over NFS. Each way has its own folder on the storage
node. When the computer starts more than once during one task, both folders can
hold files. FOG takes the newer capture. It refuses when it cannot be sure, so
that an incomplete upload never replaces a good image.

This happens when:

- the computer captured over HTTPS, got a new IP address, started again and
  captured over NFS
- the second capture went to another storage node
- the clock of the storage node changed between the two captures
- another computer wrote into the NFS capture folder of this computer

## Fix

1. Cancel the capture task.
2. Create a new capture task, and start the computer from the network.

If the new task fails with the first message too, the NFS folder has a time that
is not correct. The message names the folder. Make sure that no capture of this
computer runs. Then delete that folder on the storage node, and capture again.

## Fixed in

In FOG before 2026-12-28, an incomplete HTTPS upload from an earlier start could
replace the image after a complete capture over NFS. The fix is on `dev-branch`
now, and in stable with the next release.
