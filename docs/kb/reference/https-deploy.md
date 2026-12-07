---
title: HTTPS Image Deploy
aliases:
    - HTTPS Image Deploy
    - Serve images over HTTPS
    - HTTPS deploy
description: How FOS deploys an image from a storage node over HTTPS, when FOG offers it, how it checks every byte against the image manifest, how it fails, and how to go back to NFS
context_id: https-deploy
tags:
    - 1_6-changes
    - reference
    - imaging
    - fos
    - storage
    - security
---

# HTTPS Image Deploy

>[!info] FOG 1.6 and later
>This page describes a feature introduced in FOG 1.6. On `dev-branch` now; in
>stable with the next release.

**Storage Management → Storage Node → Serve images over HTTPS.** The box is off
by default. See [[1.6/management/web/storage-node#Serve images over HTTPS (1.6)|Serve images over HTTPS]]
for the node setting, the TLS pin and the read token.

## What the switch does

When the switch is on and a deploy qualifies, FOS reads the image manifest and
every image file from the storage node over HTTPS. FOS pins the connection to
the node's key. FOS checks every byte against the manifest. FOS does not use
the NFS share to read the image.

## When FOG offers HTTPS

FOG offers HTTPS only when all of these are true:

- The task is a unicast deploy. A multicast deploy uses NFS.
- The node that serves the deploy has the switch on.
- The manifest of the image is verified for its current capture.

After a new capture, a node that serves HTTPS verifies the image within about a
minute. Until then, the deploy uses NFS. FOG shows no error.

Capture, hostless and USB-boot tasks also use NFS.

## It fails closed

Once FOG offers HTTPS, the deploy does not fall back to NFS. A file that
differs from the manifest, a transfer error or a bad manifest fails the task.

The partition that FOS was writing is not safe to boot. Bytes reach the disk
before FOS can check them. So FOS first erases the partition with `wipefs -a`.
The disk then cannot boot what FOS wrote. The error line says so.

A stream that FOS cannot decompress fails with this line (the node address
varies):

    Image failed to restore over HTTPS from storage node 10.88.0.4 and exited with exit code 1; /dev/vda1 was erased (wipefs -a), so it cannot boot what was written (writeImage)

A stream that decompresses but differs from the manifest fails with this line:

    The image data for d1p1.img from storage node 10.88.0.4 differs from the manifest; /dev/vda1 was erased (wipefs -a), so it cannot boot what was written (writeImage)

A failure before FOS writes to the disk leaves the disk unchanged. For example,
a node that answers 404 for a file gives this line:

    * HTTPS image read from storage node 10.88.0.4 failed (could not fetch d1.mbr (curl exit 0, HTTP 404)). Fix the node's web service, or uncheck "Serve images over HTTPS" on it to deploy over NFS.

## The way back to NFS

Uncheck **Serve images over HTTPS** on the node. The next deploy uses NFS.

## Older versions

- An older FOS never asks for the HTTPS values. It deploys over NFS as before.
- An older server sends no HTTPS values. FOS then deploys over NFS as before.

## Limits

- FOS mounts the node's NFS share after it writes and checks the image. The
  post-download scripts run from that mount. The post-init scripts also come
  from the share, at boot. So a node that serves HTTPS still needs a working NFS
  export. An older FOS mounts the share before the deploy and keeps it for the
  whole deploy.
- If that mount fails, the task fails after FOS writes the image, with
  `Could not mount images folder`. If the share has no `.mntcheck` file, the
  task fails with `Could not verify mount point for the post-download scripts`.
  The post-download scripts do not run in either case.
- With a `web=` boot setting that uses `http://`, an attacker on the network
  can change the task settings. Use `https://` for `web=`.
- If FOS cannot read its task settings from the server, the deploy uses NFS
  with no check. An example is a client outside `FOG_HOSTKEY_ALLOWED_SOURCES`.
  The only sign is this line on the client console:
  `Could not read the task settings from the server`.
- Bytes reach the disk before their check. A failed check erases the
  partition. A power cut in the middle of the stream does not.

## Availability

The server side is on `dev-branch` now; in stable with the next release. The
FOS side is in FOS 20261207-184727 and later, which is on Latest.
