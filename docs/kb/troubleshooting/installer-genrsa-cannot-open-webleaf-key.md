---
title: 'Installer Stops at "genrsa: Can''t open .webLeaf.key for writing, No such file or directory"'
aliases:
    - "genrsa: Can't open \"/etc/fog/pki/web/leaf/.webLeaf.key\" for writing"
    - Creating web server private key Failed
description: Why an upgraded FOG server stopped at the web server key on every installer run, and the one command that clears it
context_id: installer-genrsa-cannot-open-webleaf-key
tags:
    - troubleshooting
    - installation
---

# Installer Stops at "genrsa: Can't open .webLeaf.key for writing, No such file or directory"

>[!info] FOG 1.6 and later
>Fixed in FOG 1.7.0 ([pull request #2669](https://github.com/FOGProject/fogproject/pull/2669)).

## Symptom

On a server that was upgraded from an older FOG version, the installer stops near the end, on every run. The error log ends with:

```
genrsa: Can't open "/etc/fog/pki/web/leaf/.webLeaf.key" for writing, No such file or directory
```

The folder `/etc/fog/pki/web/leaf/` exists. Running the installer again gives the same error.

## Cause

Older FOG versions served the web interface with the client communication key, `.srvprivate.key`, in `/opt/fog/snapins/ssl/`. On those servers, `.webLeaf.key` is a symbolic link to that key.

The upgrade moves the communication key out of `/opt/fog/snapins/ssl/` and removes that folder. The link stays, and now points at nothing. The installer sees no web key, and tries to write a new one through the broken link. That fails, because the link's target folder is gone.

To confirm, run:

```
ls -l /etc/fog/pki/web/leaf/.webLeaf.key
```

The output shows `.webLeaf.key -> /opt/fog/snapins/ssl/.srvprivate.key`, and that file does not exist.

## Fix

Update to a FOG version that has the fix, then run the installer again. The installer now removes a link from `.webLeaf.key` or `.webLeaf.pem` to the communication keypair, when the link is broken or points at the communication key. It then makes a new web key and signs a new web certificate. A link to your own certificate, for example from Let's Encrypt, stays as it is.

## Workaround on earlier versions

Remove the broken link, then run the installer again:

```
rm /etc/fog/pki/web/leaf/.webLeaf.key
```

The installer makes a new web key and signs a new web certificate. The root CA and the client communication key do not change, so FOG clients do not need to trust the server again.

## See also

- [[macos-web-certificate-not-standards-compliant|Safari Rejects the FOG Web Certificate — Not Standards Compliant]]
