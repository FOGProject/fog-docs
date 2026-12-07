---
title: Storage Node Certificate Refused — Name Outside the Web CA
aliases:
    - Storage Node Certificate Name Refused
    - Issued certificate does not verify
description: What to do when a storage node install says the master declined to issue a web certificate because of the CA's name constraints
context_id: storage-node-certificate-name-refused
tags:
    - troubleshooting
    - storage-node
    - certificates
    - pki
---

# Storage Node Certificate Refused — Name Outside the Web CA

> [!info] Applies to FOG 1.6 and later
> FOG 1.5 storage nodes do not ask the master for a certificate.

## Symptom

A storage node install prints `Skipped` at "Requesting a web certificate from
the master", with one of these lines.

Before the fix:

```
 * The master declined to issue a web certificate: the issued certificate does not verify against <path to the CA certificate> -- a requested name is probably outside the CA's name constraints
```

With the fix:

```
 * The master declined to issue a web certificate: the FOG Web CA does not permit the name(s) host.containers.internal. It permits names under: lab.test, fogserver. Rename this storage node to a hostname under one of them in Storage Management, or give it a PTR record under one of them, then retry.
```

The node keeps its own self-signed certificate, as storage nodes always did.

## Cause

The master's Web CA has name constraints: it may sign only the DNS names it
was set up with. The master picks the node's name from reverse DNS (the PTR
record for the node's address) first, and from the node's Name in Storage
Management second.

When the PTR name is outside the CA's names, the master signed it anyway, and
its own check then failed. A container host is a common case: a node reached
through a Podman or Docker bridge resolves to `host.containers.internal`.

## The fix

FOG checks the name before it signs. When the PTR name is outside the CA's
names, the master drops it and uses the node's Name instead. When no name
fits, the master refuses with the second message above, which lists the names
the CA permits.

- On `dev-branch`: now.
- On `stable`: with the next release.

## What to do

On a master with the fix, the install usually succeeds with no action.

If the second message appears, or the master does not have the fix yet:

- Rename the storage node in **Storage Management** to a hostname under one of
  the permitted names. Then re-run the installer on the node.
- Or give the node's address a PTR record under one of the permitted names.

To see the permitted names on the master:

```
sudo bash -c '. /opt/fog/.fog-pki; openssl x509 -noout -text -in "$PKI_WEB_CA_CERT"' | grep -A4 "Name Constraints"
```

See [[certificates]] for the CA layout.
