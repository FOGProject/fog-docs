---
title: Raw image multicast fails with "Multicast stream mismatch"
aliases:
    - Raw image multicast fails with "Multicast stream mismatch"
    - "Multicast stream mismatch: expected"
    - DD image multicast deploy fails
description: A multicast deploy of a Raw (sector by sector, DD) image stops on every client, because the server names the stream by the file name, not the stem
context_id: raw-image-multicast-stream-mismatch
tags:
    - troubleshooting
    - multicast
    - fos
---

# Raw image multicast fails with "Multicast stream mismatch"

A multicast deploy of a Raw image stops on every client. A unicast deploy of the same image works.

>[!info] FOG 1.6.0 and 1.6.1
>Fixed in FOG 1.7.0. FOGProject/fogproject#2422.

## Symptom

Each client stops at the start of the restore with:

```
Multicast stream mismatch: expected myimage but the server is sending myimage.000. The receiver is out of step with the sender, which would restore this image onto the wrong partition
```

FOS releases that include FOGProject/fos#308 show this text for the same fault. The computer is not late:

```
This computer joined the multicast session too late: the server is already sending myimage.000, and this deploy starts with myimage.
```

`myimage` is the image path. The image type is **Raw Image (Sector By Sector, DD, Slow)**. The IP family of the session does not matter.

## Cause

The FOG server labels each multicast stream with a name. FOS checks the name before it writes a partition.

FOS restores a Raw image from the files `myimage*`. It expects the stream name `myimage`. A Raw capture stores the image as `myimage.000`. The server sent the stream under that file name, so the names did not match.

The fixed server names a Raw image stream `myimage`. It sends all `myimage.000`, `myimage.001` ... files as that one stream.

## Workaround for 1.6.0 and 1.6.1

Deploy the Raw image with a unicast task, or update the server to FOG 1.7.0.

## Related

- [Multicast](https://docs.fogproject.org/en/latest/management/web/multicast/)
