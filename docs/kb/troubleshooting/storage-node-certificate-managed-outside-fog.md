---
title: Storage Node Re-Install Says Its Web Certificate Is Managed Outside FOG
aliases:
    - detected a web certificate managed outside FOG storage node
    - does not chain to this server's own CA
description: Why a storage node's installer calls the certificate its main FOG server issued "managed outside FOG", and how to fix it
context_id: storage-node-certificate-managed-outside-fog
tags:
    - troubleshooting
    - storage-node
    - tls
    - certificates
---

# Storage Node Re-Install Says Its Web Certificate Is Managed Outside FOG

>[!info] Applies to FOG 1.6.0 through 1.7.2. Fixed on `dev-branch`; in stable with the next release.

## Symptom

You run the installer again on a storage node. It prints:

```
 * Detected a web certificate managed outside FOG:
     /etc/fog/pki/web/leaf/.webLeaf.pem does not chain to this server's own CA
 * FOG will keep managing this vhost, but will not re-issue or
   re-key that certificate.
```

You did not install a certificate of your own.

## Cause

A storage node gets its web certificate from the main FOG server. The main
server's Web CA signs it. The installer's check for an outside certificate
tested the certificate only against the node's own CA, so the main server's
certificate failed the test. The installer then treated the certificate as
yours and relinked the certificate paths.

## Fix

Update the storage node to `dev-branch` (or to the next stable release) and
run the installer on the node again. The check now also accepts a certificate
that chains to the main server's chain, which the node keeps in
`/etc/fog/pki/web/ca/.nodeChain.pem`.

## Workaround

None is needed for the web server: it still serves the main server's
certificate. To make FOG manage the certificate again, update as above.
