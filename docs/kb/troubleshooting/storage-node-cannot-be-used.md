---
title: Create Task Fail - No such route, or a Storage Node Cannot Be Used
aliases:
    - Storage node cannot be used
description: A task fails with "No such route." or scheduled tasks stop because one storage node has an empty setting or a password that FOG cannot open
context_id: storage-node-cannot-be-used
tags:
    - troubleshooting
    - storage
    - tasks
    - kb
---

# Create Task Fail - No such route, or a Storage Node Cannot Be Used

>[!info] Fixed on dev-branch
>The fix is on `dev-branch`, and in stable with the next release.

## Symptom

One or more of these occur:

- A new task shows `Create Task Fail` with `No such route.`
- Scheduled tasks do not start any more.
- No computer gets a wake request.

With the fix, FOG uses the other storage nodes. The error log of the FOG server names the
broken one:

```text
Storage node <name> (ID <number>) cannot be used. These settings are empty or cannot be read: <settings>. Set them on the page of the node.
```

A page that made the task can also show
`The wake request did not go to every storage node, so a computer can stay off.`

## Cause

An enabled storage node has an empty required setting, or a password that this FOG server
cannot open. The password can be unreadable after a restore of the database without the
`stored.key` file, see [Stored Secret Key Missing or Wrong](https://docs.fogproject.org/en/latest/kb/troubleshooting/stored-key-missing/).

Before the fix, one such node stopped each job that asks all storage nodes, also when the
other nodes were good.

## Fix

1. Open **Storage Nodes** and select the node that the message names.
2. Fill in the empty settings. If the message names the **Node Service Account Password**,
   enter the password again.
3. Click **Update**.

Before you have the fix, you can also turn off **Storage Node Enabled** for the broken node. The other
nodes then work again.

## A capture stops because of the storage node

A capture uses two storage nodes when the storage group has more than one master node: the
computer uploads to the node that it started with, and FOG saves the image on the node that it
selects for the image. FOG now checks that both use the same disk, for example the same NAS.

| Message | What to do |
|---|---|
| `Storage node ... does not answer over SSH. Repair that node.` | Start the node, and check its SSH service. |
| `FOG cannot sign in to storage node ... over SSH.` | Correct the **Node Service Account** or its password on the page of that node. |
| `FOG cannot use the folder dev of storage node ... over SSH.` | Check that the folder `dev` in the image path exists, and that the service account can write to it. |
| `This computer started with storage node ..., but the capture goes to storage node ..., which has another disk.` | Restart the computer. If the message comes back, keep only one master node in the storage group. |
| `The image was not saved. ...` | Repair what the message names, then capture the computer again. |

Before the upload, no image is changed, and the computer asks again until the problem is solved.
