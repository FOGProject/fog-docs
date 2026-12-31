---
title: Capture Fails After the Upload — No Master Node
aliases:
    - capture storage node is not an enabled master node
    - storage group has no enabled master node
description: Why a capture fails at the end, or is refused, when its storage group has no enabled master node
context_id: capture-refused-no-master-node
tags:
    - troubleshooting
    - images
    - capture
    - storage
---

# Capture Fails After the Upload — No Master Node

## Symptom

The computer uploads the whole image. Then **Updating Database** fails with this
message, and the task ends with `Could not complete tasking (/bin/fog.upload)`:

```
The capture storage node is not an enabled master node
```

With the fix, FOG refuses the capture task when you create it:

```
The storage group of this capture has no enabled master node. Turn on "Storage Node Master" for one of its storage nodes.
```

If the master node is turned off after you create the task, the computer shows
this message before the upload, and waits. When another storage node is the master
node by then, the message is:

```
This computer started with storage node <name>, which cannot take the capture now. Restart the computer. If this message comes back, cancel the task and create it again.
```

## Cause

A capture goes to the master node of the storage group. A storage node that the
installer registers is not a master node. So a new storage group with one new
storage node has no master node until you choose one.

Before the fix, FOG made the task on another node of the group, and found the
problem only after the upload.

## Fix

- Open **Storage Nodes** and select the storage node that must take the captures.
- Turn on **Storage Node Master**, and check that the storage node is enabled.
- Click **Update**.
- Create the capture task again. When the computer waits already, the capture starts
  if you turned on the storage node that it started with. For another storage node,
  restart the computer. If the message comes back, cancel the task and create it
  again. A computer that starts from the FOS USB kit or a U-Boot file needs this.

A storage group has one master node. It sends its images to the other nodes of the
group. So choose the node that has the current images. See
[Master Node Status](https://docs.fogproject.org/en/latest/management/web/storage-node/#master-node-status).

## Fixed in

`dev-branch`, and the next stable release
([#4429](https://github.com/FOGProject/fogproject/issues/4429)).
