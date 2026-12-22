---
title: Storage Node With an IPv6 Address Shows Offline
aliases:
    - IPv6 storage node offline
    - Storage node with an IPv6 address is not currently online
description: Why a storage node that has an IPv6 address shows offline although the node works, and how to fix it
context_id: storage-node-ipv6-shows-offline
tags:
    - troubleshooting
    - storage
    - ipv6
---

# Storage Node With an IPv6 Address Shows Offline

>[!info] Fixed on dev-branch
>The fix is on `dev-branch` ([issue #3295](https://github.com/FOGProject/fogproject/issues/3295)). It is in stable with the next release.

## Symptom

The **Storage Node IP** of a storage node is an IPv6 address. The node answers on the network, but FOG shows it as offline:

- The kernel versions of the node show `is not currently online`.
- The dashboard shows no disk usage for the node.
- When you change the connection details of the node, FOG warns `The node did not answer on the network`.

A storage node with an IPv4 address or a host name does not have this problem.

## Cause

FOG tests a node with a connection to its SSH port or its web port. The test split the IPv6 address at a colon and did not use the full address, so it always failed.

FOG also did not find the key of an IPv6 node when it signed a request to that node. The node refuses a request that is not signed with its key.

## Fix

Update the FOG server to a version that has the fix. Type the address of the node without square brackets, for example `fd00::5`.

## Workaround on earlier versions

Set the **Storage Node IP** of the storage node to its IPv4 address, or to a host name that has an IPv4 address.
