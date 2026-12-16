---
title: Storage Node Certificate — The Master's Answer Is Not Signed
aliases:
    - the master's answer is not signed
    - the master's answer did not verify
    - storage node certificate renewal refused
description: Why a storage node refuses the certificate its main FOG server sends, and how to fix it
context_id: storage-node-certificate-answer-not-signed
tags:
    - troubleshooting
    - storage-node
    - tls
    - certificates
---

# Storage Node Certificate — The Master's Answer Is Not Signed

>[!info] Applies to the storage node check added on `dev-branch` after FOG 1.7.2; in stable with the next release.

## Symptom

The storage node installer, or the node's daily certificate renewal, prints one
of these lines:

```
 * The master's answer is not signed, so it was not used. Update the master to this release, then retry. Nothing was changed.
```

```
 * The master's answer did not verify, so it was not used. Nothing was changed.
```

The node keeps the certificate it had before.

## Cause

A storage node asks the main FOG server for its web certificate. The main
server now signs its answer with the storage node password
(`FOG_STORAGENODE_MYSQLPASS`). The node checks that signature before it writes
the certificate or trusts the chain that comes with it.

- **"is not signed"**: the main server runs an older release, which sends no
  signature. This happens when a node is updated before its main server.
- **"did not verify"**: the answer has a signature, but it does not match. The
  node and the main server do not have the same storage node password, or
  something other than the main server answered the request.

## Fix

- **"is not signed"**: update the main FOG server to the same release as the
  node. Then run the installer on the node again, or wait for the next daily
  renewal.
- **"did not verify"**: make sure the storage node password on the node is
  the one in the main server's **FOG Configuration → FOG Settings →
  FOG_STORAGENODE_MYSQLPASS**. Then run the installer on the node again.

## Limit of the check

Every storage node holds the same storage node password. So the signature
stops anyone without that password. It does not stop a storage node that an
attacker controls from signing a false answer to another node.
