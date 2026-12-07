---
title: Storage Node Not in Storage Management After Install
aliases:
    - Storage node never registers
    - "refused: no storage group exists to put this node in"
    - "failed: the master did not save the new node record"
description: Why a storage node install printed Done but the node did not appear in Storage Management
context_id: storage-node-not-registered
tags:
    - troubleshooting
    - installation
    - storage
---

# Storage Node Not in Storage Management After Install

>[!info] FOG 1.6 and later
>The fix is on `dev-branch` now ([issue #2523](https://github.com/FOGProject/fogproject/issues/2523)). It reaches stable with the next release.

## Symptom

The storage node installer prints this line:

```
Node being registered as <name>....Done
```

The node is not in **Storage Management** on the main server. Later steps then say that no storage node is registered at the node's address.

## Cause

The main server stored the new node with no storage group. The database requires a storage group for each node, so it refused the record. The main server did not check the result, and it told the installer that the registration worked.

## Fix

Update the main server to a FOG version that has the fix, then run the storage node installer again. The main server now puts the new node in the storage group with the lowest ID. If it cannot save the node, the installer prints **Failed** and one of these reasons:

- `refused: no storage group exists to put this node in`: create a storage group in **Storage Management**, then run the installer again.
- `failed: the master did not save the new node record`: read the fault log on the main server for the database error.

## Workaround on earlier versions

Add the node by hand. See [[1.6/management/web/storage-node#Adding the Node to the Management Portal|Adding the Node to the Management Portal]].
