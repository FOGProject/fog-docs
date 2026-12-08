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

## Post-init and post-download scripts

On an HTTPS deploy, FOS also reads the
[[post-init-scripts|post-init scripts]] and the
[[post-download-scripts|post-download scripts]] from the node over HTTPS. It
uses the same pin and the same task token as the image. This applies to a FOG
1.6 server from `dev-branch` after 2026-12-08, and FOS Latest.

- FOS reads the post-init scripts at boot, from `/images/dev/postinitscripts/`
  on the node. When `/images/postinitscripts/fog.postinit` exists, FOS reads
  `/images/postinitscripts/` instead. FOS mounts no NFS share for them.
- FOS reads the post-download scripts from `/images/postdownloadscripts/`
  before it writes to the disk.
- FOS runs the post-download scripts only from its own HTTPS copy in memory.
  `${postdownpath}` is `/tmp/fogscripts/postdownloadscripts/`. FOS never runs
  a script from the NFS share on an HTTPS deploy. FOS puts nothing over
  `/images/postdownloadscripts/`, so a script must name its own files through
  `${postdownpath}`. A hard-coded `/images/postdownloadscripts/...` path reads
  the NFS share, if it is mounted, and FOS does not check that copy.
- After FOS writes the image, it mounts the node's share at `/images`,
  read-only. The share is there only for data that a script reads, such as
  `/images/drivers`.
- FOS checks the size and the SHA-256 of each file against the list that the
  node sends. The FOG server names no hash for the scripts, so FOS trusts the
  node for their content, as NFS does.
- The node sends regular files only. It does not send a symlink, a device, a
  FIFO or a socket, or a file whose name holds a control character. It writes
  one line about them to its own log.
- The caps are 1000 files, 16 MiB for one file and 64 MiB for one folder. A
  folder over a cap fails the task.
- An empty or missing folder runs no script. FOS does not run the copy on the
  NFS share instead.

If the read-only mount fails, FOS prints this line and goes on. A script that
reads data from the share then does not find it:

    * No NFS share for the post-download scripts' data: <the mount error>

Any other script failure fails the task. FOS does not read the scripts over
NFS, and it does not ask the FOG server for a new token. A 401 for a script
means the task has ended. Each line names the node and the reason. For
example:

    * HTTPS image read from storage node 10.88.0.4 failed (the node does not serve the scripts over HTTPS (HTTP 404); update the FOG server). Fix the node's web service, or uncheck "Serve images over HTTPS" on it to deploy over NFS.
    * HTTPS image read from storage node 10.88.0.4 failed (the postdownload scripts listing request answered HTTP 413). Fix the node's web service, or uncheck "Serve images over HTTPS" on it to deploy over NFS.
    * HTTPS image read from storage node 10.88.0.4 failed (the postinit script fog.postinit differs from the node's own listing). Fix the node's web service, or uncheck "Serve images over HTTPS" on it to deploy over NFS.

## Older versions

- An older FOS never asks for the HTTPS values. It deploys over NFS as before.
- An older server sends no HTTPS values. FOS then deploys over NFS as before.
- An older FOS never asks for the scripts over HTTPS. It reads them over NFS as
  before, so the node still needs its NFS share.
- A newer FOS with an older FOG server gets HTTP 404 for the scripts. Every
  HTTPS deploy then fails with the "update the FOG server" line above. NFS
  deploys are not affected.

## Limits

- A node that serves HTTPS still needs a working NFS export. Capture,
  multicast, hostless and USB-boot tasks, every task that is not a deploy, and
  an older FOS read the scripts and the images over NFS.
- A post-download script that reads data outside its own folder, such as
  `/images/drivers`, reads it over NFS with no check.
- The post-init scripts run as root before FOS checks the image manifest. So
  whoever can change the node's post-init folder controls the deploy, on NFS
  and on HTTPS.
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
[[1.6/management/web/storage-node#Pull images over HTTPS (1.6)|Pull images over HTTPS]]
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
  detect NAT.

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
  address. The registered address must be an address of the node itself. If it
  is not, curl cannot bind to it, and the pull fails with a message that names
  the address:
  `cannot send from 10.0.0.7, the registered address of this node, because it is not an address of this machine`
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

The server side is on `dev-branch` now; in stable with the next release. The
FOS side is in FOS 20261207-184727 and later, which is on Latest.
