---
title: 'Installer Shows "Moving this node''s record ... Failed" on a First Install'
aliases:
    - "refused: another storage node is already registered at"
    - "refused: this node has no report key, so it cannot move its own record"
    - Storage Management still lists this node at
description: Why a first FOG install with --server-ip reports a failed storage node move, and why nothing needs repair
context_id: installer-moving-node-record-failed
tags:
    - troubleshooting
    - installation
---

# Installer Shows "Moving this node's record ... Failed" on a First Install

>[!info] Fixed in FOG releases after 1.8.1.362 (FOGProject/fogproject#3353)

## Symptom

You install FOG for the first time with `--server-ip`, on a server that has more than one address. Near the end, the installer shows:

```
 * Moving this node's record from 10.0.2.15 to 172.31.0.1......Failed
   exited 1, so Storage Management still lists this node at 10.0.2.15.
 * The script said: refused: another storage node is already registered at 172.31.0.1
```

On a storage node, the last line is `refused: this node has no report key, so it cannot move its own record`.

## Cause

The installer first guesses the server's address from its default network interface. `--server-ip` then replaces the guess. The installer treats that as a server that moved, and asks FOG to move the storage node record from the guessed address. On a first install, no record was ever at that address. The same happens on a later run with `--no-upgrade`, because that run guesses the address again.

## Fix

Open **Storage Management**. If the node already shows the address you gave with `--server-ip`, nothing needs repair.

Update to a FOG version that has the fix, and the installer no longer shows this message when there is no record to move.

>[!important]
>If the node still shows the old address, the message is real. Set the node's IP Address in **Storage Management**, as the installer says.

## See also

- [[change-fog-server-ip-address|Change FOG Server IP Address]]
