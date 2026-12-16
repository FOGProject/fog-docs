---
title: Storage Node HTTPS Fails — Unable to Verify the First Certificate
aliases:
    - unable to verify the first certificate storage node
    - storage node serves its own Web CA
description: Why a storage node's HTTPS certificate does not verify against the FOG root, and how to fix it
context_id: storage-node-https-unable-to-verify-first-certificate
tags:
    - troubleshooting
    - storage-node
    - tls
    - certificates
---

# Storage Node HTTPS Fails — Unable to Verify the First Certificate

>[!info] Applies to FOG 1.6.0 through 1.7.2. Fixed on `dev-branch`; in stable with the next release.

## Symptom

A client that trusts the FOG root (`ca.cert.pem` from the main FOG server)
cannot verify a storage node's HTTPS certificate. For example:

```
openssl s_client -connect <node ip>:443 -CAfile ca.cert.pem </dev/null
...
Verify return code: 21 (unable to verify the first certificate)
```

The same command against the main FOG server returns `Verify return code: 0 (ok)`.

## Cause

The storage node installer asks the main server for the node's web
certificate at the end of the install. The main server returns the
certificate and its own Web CA. Before the fix, the installer installed the
certificate but did not rebuild the chain file the web server sends. The node
then sent the main server's certificate with the node's **own** Web CA, which
did not sign it.

The node's daily certificate renewal already rebuilt the chain correctly, so
a node corrects itself at its first renewal. That happens when the certificate
has 30 days or fewer left.

## Fix

Update the storage node to `dev-branch` (or to the next stable release) and
run the installer on the node again.

## Workaround

On the storage node, as root, copy the main server's Web CA into the chain
files and reload the web server:

```
cd /etc/fog/pki/web
openssl x509 -in ca/.nodeChain.pem -out leaf/.webChain.pem
cat leaf/.webLeaf.pem leaf/.webChain.pem > leaf/.webFullChain.pem
systemctl reload apache2    # or httpd, or nginx
```

`ca/.nodeChain.pem` is the chain the main server returned. Its first
certificate is the main server's Web CA.
