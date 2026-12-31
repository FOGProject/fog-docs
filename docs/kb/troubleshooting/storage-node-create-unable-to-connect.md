---
title: Storage Node Add Says "Unable to connect using ip, user, and/or password provided!"
aliases:
    - Storage Node Add Says "Unable to connect using ip, user, and/or password provided!"
description: Adding a storage node blamed the password for every SSH failure, including a node that is off the network or an sshd that refuses the handshake
context_id: storage-node-create-unable-to-connect
tags:
    - storage
    - troubleshooting
    - 1_7-changes
---

# Storage Node Add Says "Unable to connect using ip, user, and/or password provided!"

>[!info] FOG 1.6
>This page describes FOG 1.6 and 1.7.

## Symptom

You add a storage node in **Storage Management**. The node is created, and the
page shows this warning:

```
Unable to connect using ip, user, and/or password provided!
```

The user name and password are correct.

## Cause

Adding a node tried one SSH login and showed the same message for every
failure. Three different things can fail:

- the node does not answer on the network;
- sshd on the node refuses the SSH handshake, so no credentials are sent;
- the node refuses the login.

Only the last one is about the user name or the password. Updating a node
already told the three apart.

## Fixed in

FOG 1.7.2, through fogproject#2866 (issue fogproject#2841).

Adding a node now runs the same checks as updating one, and names the step
that failed. See the table in
[The check when you save a node](https://docs.fogproject.org/en/latest/management/web/storage-node/#the-check-when-you-save-a-node).

## Workaround

On FOG 1.7.1 and earlier:

1. Keep the node that was created.
2. Open it, and click **Update** without changes.

The update runs the full check and shows which step failed.
