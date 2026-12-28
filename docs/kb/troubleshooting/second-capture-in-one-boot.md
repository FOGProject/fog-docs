---
title: A Capture Started Again in the Same Boot Ends With Old or Partial Files
aliases:
    - FOG could not get new upload settings from the server
    - Second Capture in a Debug Task
    - Could not read the capture upload settings from the server
description: A capture that was started again without a reboot could end with the files of the first try; FOS now asks the server again first
context_id: second-capture-in-one-boot
tags:
    - troubleshooting
    - images
    - capture
    - fos
---

# A Capture Started Again in the Same Boot Ends With Old or Partial Files

## Symptom

A capture stops with an error. You start it again on the same PC without a
reboot, for example with `fog` in a debug task. The second capture ends well,
but the image on the server has the files of the first try, or part of them.

A newer FOS can stop with this message instead:

```
FOG could not get new upload settings from the server, so nothing was captured. Check the network, then start the capture again.
```

## Cause

A capture over HTTPS gets an upload token when the PC boots. After the error,
FOS had removed its upload settings, so the second capture used NFS. The server
still waited for the HTTPS upload and used the files of the first try.

## Fixed in

The fix is in FOS (FOGProject/fos#354). Before a second capture, FOS asks the
server for new upload settings.

## What to do

- With the message above: check the network, then start the capture again.
  Nothing was captured, and the image on the server did not change.
- With an older FOS: reboot the PC before you start the capture again.
