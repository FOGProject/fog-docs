---
title: Capture Refused — The Storage Node Does Not Answer or Refuses the Sign-in over SSH
aliases:
    - The storage node does not answer over SSH
    - FOG cannot sign in to the storage node over SSH, so the capture cannot start
description: What to do when a capture is refused because FOG cannot reach or sign in to the storage node over SSH
context_id: capture-refused-storage-node-ssh
tags:
    - troubleshooting
    - imaging
    - capture
    - storage-node
    - ssh
    - 1_9-changes
---

# Capture Refused — The Storage Node Does Not Answer or Refuses the Sign-in over SSH

>[!info] Applies to FOG 1.9 and later
>These messages concern a capture to an
>[[installation/server/native-storage-pools|additional storage pool]].

The FOG error log on the server names the storage node, also when the message
that you read does not.

## The storage node does not answer over SSH

### Symptom

FOG refuses a capture with one of these messages, where `<name>` is the storage
node:

```
The storage node <name> does not answer over SSH.
```

```
The storage node does not answer over SSH.
```

A user who may not see the storage node, and a computer at its boot, get the
message without the name.

### Cause

FOG could not connect to the SSH server of the node.

### Fix

1. Check that the node is on and that the FOG server can reach it over the
   network.
2. Check that the SSH server runs on the node.
3. Check the [[1.6/management/web/storage-node#The SSH port|SSH port]] that FOG
   uses for the node.
4. Start the capture again.

## FOG cannot sign in to the storage node over SSH

### Symptom

FOG refuses a capture with this message:

```
FOG cannot sign in to the storage node over SSH, so the capture cannot start. Check the storage account of the node.
```

### Cause

The node refused the sign-in, or the SSH host key of the node changed.

### Fix

1. Check the storage account of the node: its user name and password. See
   [[1.6/management/web/storage-node#SSH access to storage nodes (1.6)|SSH access to storage nodes]].
2. Look at the **SSH Host Key** row on the edit page of the node. If the key
   changed, follow [[1.6/management/web/storage-node#The SSH host key check|The SSH host key check]].
   Accept a new key only after you compare it on the node itself.
3. Start the capture again.
