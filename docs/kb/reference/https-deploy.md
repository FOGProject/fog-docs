---
title: HTTPS Image Deploy
aliases:
    - HTTPS Image Deploy
    - Serve images over HTTPS
    - HTTPS deploy
description: How FOS deploys an image from a storage node over HTTPS, when FOG offers it, how it checks every byte against the image manifest, how it fails, and how to go back to NFS. Also how a storage node pulls images from its master over HTTPS
context_id: https-deploy
tags:
    - 1_6-changes
    - 1_7-changes
    - reference
    - imaging
    - fos
    - storage
    - security
---

# HTTPS Image Deploy

>[!info] Applies to FOG 1.7 and later
>This page describes a feature introduced in FOG 1.7.0.

**Storage Management → Storage Node → Serve images over HTTPS.** The box is off
by default. See [[management/web/storage-node#Serve images over HTTPS (1.6)|Serve images over HTTPS]]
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

A token refusal is the one exception. On a first HTTP 401 for the manifest or a
metadata file, FOS asks the FOG server once for a new token. If the server sends
a token, FOS goes on over HTTPS. If it sends none, the deploy uses NFS. A second
401, or a 401 during a partition stream, fails the task.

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

- The post-init and post-download scripts do not come from the node. FOS
  fetches both from the script store on the FOG server
  (`/opt/fog/fos-scripts/`) over HTTPS, before it writes any disk. It checks
  the size and the SHA-256 of each file. A failed fetch fails the task. See
  [[kb/troubleshooting/fos-scripts-fetch-failed|FOS Stops With "The postinit scripts from the FOG server failed"]].
  An older FOS ignores `fosscripts=` and keeps reading the share. This
  applies to FOS 1.7.0 and FOG 1.7.0.
- A script that runs a file from a share reopens the hole. A script that
  sources a file from `/images`, or from a mount of `$storage`, runs a file
  that the script store does not protect. Put every file that a script runs
  in the script set.
- FOS still mounts the node's NFS share after it writes and checks the image,
  for the image files and the capture folder. So a node that serves HTTPS
  still needs a working NFS export. An older FOS mounts the share before the
  deploy and keeps it for the whole deploy.
- If that mount fails, the task fails after FOS writes the image, with
  `Could not mount images folder`.
- With a `web=` boot setting that uses `http://`, an attacker on the network
  can change the task settings. Use `https://` for `web=`.
- If FOS cannot read its task settings from the server, the deploy uses NFS
  with no check. An example is a client outside `FOG_HOSTKEY_ALLOWED_SOURCES`.
  The only sign is this line on the client console:
  `Could not read the task settings from the server`.
- Bytes reach the disk before their check. A failed check erases the
  partition. A power cut in the middle of the stream does not.

## Replication over HTTPS

A storage node can also pull its group's images from the group's master over
HTTPS. The master then does not push those images with FTP. Check **Pull
images over HTTPS** on the node. The master must have **Serve images over
HTTPS** checked. See
[[management/web/storage-node#Pull images over HTTPS (1.6)|Pull images over HTTPS]]
for the setting and the full list of conditions.

The node pulls an image only when the master holds a verified copy of the
image's current capture. The node reads the master's manifest. It fetches only
the files that are missing or that differ. It checks each file against the
manifest. It then removes the files that the manifest does not name.

### Register both nodes by IP address

The master and the node must both be registered by IP address.

- The master writes its pin only to a record with an IP address. A master
  registered by host name stores no pin, so its nodes stay on FTP.
- A node registered by host name does not pull, even with the box on. The
  master keeps pushing images to it with FTP, as before.
- The master accepts a pull only from the node's registered IP address. A node
  behind NAT cannot pull, because the master sees the NAT address. FOG cannot
  detect NAT. In FOG 1.10 and later, the master also accepts the node's
  [[management/web/storage-node#Replication address|replication address]].

Leave **Pull images over HTTPS** off on a node behind NAT. With the box on,
its pulls fail, and the master does not push the image with FTP.

### The master's pin is the trust anchor

The master writes the TLS pin of its own web certificate to its storage node
record. It does this at the start of each replication cycle. That pin is the
trust anchor for its nodes. A node checks the master's certificate against it.

### No FTP fallback

Once an image qualifies for a pull, the master does not push it with FTP. A
failed pull does not fall back to FTP. It shows as **Failed** for that node on
the image's **Integrity** tab, with the reason. The node tries again at the
next replication cycle. To go back to FTP, uncheck **Pull images over HTTPS**
on the node.

### Limits

- The master accepts a request only from the node's registered address. The
  node sends from that address, also when it has more than one network
  address. In FOG 1.10 and later, the master also accepts the node's
  replication address. The registered address must be an address of the node itself. If it
  is not, curl cannot bind to it, and the pull fails with a message that names
  the address:
  `cannot send from 10.0.0.7, the registered address of this node, because it is not an address of this machine`
- In FOG 1.10 and later, a node and its master can each have a
  [[management/web/storage-node#Replication address|replication address]] for
  the pull.
- The node signs each request with the storage node database password and the
  time. Keep the clocks of the master and the node within five minutes of each
  other.

### Paths around the replication checks

These four paths go around the checks. Each one is a known limit. None of
them gives more than the storage credential or write access to the FOG
database already gives.

- **The storage node password signs as any node.** Anyone who holds the
  storage node database password (`FOG_STORAGENODE_MYSQLPASS`) can sign a
  request as any node. Only the source address ties a request to one node.
  That password already reads the FOG database, so this gives nothing more.
- **A captured request replays for up to five minutes.** The replay must come
  from the same address. It reads only content that the node may already
  read, so this gives nothing more than the node's own access.
- **A database write can redirect a pull.** An account can write a node's pin
  or address in the FOG database. That account can send a pull to another
  server. Write access to the database already controls replication, so this
  gives nothing more.
- **A forged hash-cache row keeps a bad file.** A forged row can have the same
  size and times as a bad file. The node then keeps that file. Only write
  access to the database can add that row. That access already controls which
  images a node holds.

## Availability

The server side is in FOG 1.7.0. The
FOS side is in FOS 20261207-184727 and later, which is on Latest.
