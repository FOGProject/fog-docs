---
title: Storage Node Could Not Be Read over SSH for a Short Time
aliases:
    - Storage Node SSH Refused for a Short Time
    - The storage node could not be read over SSH
    - OpenSSH PerSourcePenalties and FOG
description: Why OpenSSH refuses the FOG server for some seconds while the storage node is up, and how to prevent it
context_id: storage-node-not-read-over-ssh
tags:
    - troubleshooting
    - storage-node
    - ssh
---

# Storage Node Could Not Be Read over SSH for a Short Time

## Symptom

FOG works for a time, then an image page, a delete or another action on a storage
node fails:

```
The storage node DefaultMember could not be read over SSH.
```

After some seconds the same action works again. The log of the SSH server on the
node has lines like this:

```
srclimit_penalise ... connections without attempting authentication
```

## Cause

OpenSSH 9.8 and later refuses an address for some time after it opens many
connections with no sign-in. FOG tested the SSH port of a node to see whether the
node is online. Each test was such a connection, so enough of them blocked the FOG
server.

## Fixed in

`dev-branch` after 1.8.1, and the next stable release. In these versions FOG tests
the web port of the node first. It tests the SSH port only when the web port does
not answer. It keeps each answer for 30 seconds.

## Workaround

Do this on the storage node when you cannot update. It also helps for a node that has
no web port open, such as a NAS with OpenSSH 9.8 or later.

1. Open `/etc/ssh/sshd_config` as root.
2. Add this line. Use the IP address of your FOG server. Put it above the first
   `Match` line, if there is one.

    ```
    PerSourcePenaltyExemptList 192.0.2.10
    ```

3. Check the file with `sudo sshd -t`. It prints nothing when the file is correct.
4. Restart the SSH service. It is `ssh` on Debian and Ubuntu, and `sshd` on RHEL,
   Fedora, Rocky and Oracle Linux.
