---
title: Installer Says the Main Server's Node Key Is Not Ready
aliases:
    - no storage node is registered at
    - The main server's node key is not ready
description: Why the installer did not find the storage node of a FOG server with two network cards, and what to do
context_id: installer-main-server-node-key-not-ready
tags:
    - troubleshooting
    - installation
    - storage-node
---

# Installer Says the Main Server's Node Key Is Not Ready

>[!info] FOG 1.8 and later
>The message shows in the FOG 1.9 Beta only. The fix for it is on `working-1.9`.
>The fix for the storage password is also on `dev-branch`, and in stable with the
>next release.

## Symptom

The FOG server has two network cards. The installer prints:

```
The main server's node key is not ready, so the signed file check of copied images does not work yet (failed: no storage node is registered at 172.16.22.2).
```

FOG 1.8 shows no message. The step **Ensuring node username and passwords
match** prints `Done`, but the storage node keeps its old user name and
password.

## Cause

The storage node of the server has the address of one card, and the installer
uses the address of the other card. The installer looked for the storage node at
its own address only. Both settings are correct.

## Fix

Update to a FOG version that has the fix, and run the installer. It then looks
at each address of the server.

The installer does not match a storage node that has a host name in **IP
Address**. Enter an IP address of the server there.
