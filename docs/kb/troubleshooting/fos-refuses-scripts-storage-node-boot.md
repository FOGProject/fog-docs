---
title: FOS Refuses Its Scripts When a Host Boots From a Storage Node
aliases:
    - Refusing to fetch the scripts FOS runs as root
    - FOS no fogpin storage node
description: Why a task fails with "Refusing to fetch the scripts FOS runs as root" when the host PXE-boots from a storage node, and how to fix it
context_id: fos-refuses-scripts-storage-node-boot
tags:
    - troubleshooting
    - fos
    - storage-node
    - pxe
    - tls
---

# FOS Refuses Its Scripts When a Host Boots From a Storage Node

>[!info] Applies to FOG 1.7.2 and earlier with FOS Latest (init 20261215 or later). Fixed on `dev-branch`; in stable with the next release.

## Symptom

A host PXE-boots from a storage node, for example at a remote site whose DHCP
next-server is that node. FOS starts, then stops with:

```
 * Cannot verify the TLS certificate of http://<fog server>/fog/, and the kernel
   command line has no fogpin=. Refusing to fetch the scripts FOS runs as root.
   Make the FOG server send fogpin=, or give it a certificate the init trusts.
An error has been detected!
```

The task never runs, and the host reboots after one minute. The same host
works when it boots from the main FOG server.

## Cause

FOS checks the FOG server's TLS key before it downloads the scripts it runs as
root. It checks the key against the `fogpin=` value on its kernel line.

The storage node builds that kernel line. Before the fix, it pointed FOS at the
main server over `http`, because the node's own boot menu was requested over
`http`. It also sent no `fogpin=`, because a node can pin only a key it serves
itself. So FOS had nothing to check the main server's key against, and it
refused.

## Fix

Update the FOG server and its storage nodes to `dev-branch` (or to the next
stable release). A storage node then sends `https` and the main server's pin,
taken from the main server's storage node record.

The pin is in that record once the main server's replicator has run, so check
that `FOGSyncReplicator` is running on the main server.

## Workaround

Point the site's DHCP next-server (option 66) at the main FOG server instead of
the storage node. The main server sends `https` and its own pin. The storage
node still serves the image and a multicast for its site.
