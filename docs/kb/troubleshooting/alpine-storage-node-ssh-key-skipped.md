---
title: Alpine Storage Node — SSH Key Skipped or No Certificate
aliases:
    - alpine storage node no certificate
    - Installing the master's SSH key Skipped
    - alpine php84 not found
description: Why a storage node on Alpine Linux gets no SSH key and no web certificate from its main FOG server
context_id: alpine-storage-node-ssh-key-skipped
tags:
    - troubleshooting
    - storage-node
    - alpine
    - certificates
---

# Alpine Storage Node — SSH Key Skipped or No Certificate

>[!info] Fixed on `dev-branch`. The fix is in stable with the next release after FOG 1.8.1.

## Symptom

On a storage node that runs Alpine Linux, the installer prints this line and
gives no reason:

```
 * Installing the master's SSH key............................Skipped
```

The node also keeps its self-signed web certificate, because the main FOG
server never gets a request for a new one.

## Cause

Newer Alpine releases install PHP under a name with its version, such as
`php84`. They have no plain `php` command. Three steps of the installer, and
the daily certificate renewal, called `php`.

## Fix

Update the node to `dev-branch`, or to the next stable release, and run the
installer again. It finds the PHP that Alpine installed.

## Workaround

Give PHP its plain name as root, then run the installer again. Use the
version that your node has:

```
ln -s /usr/bin/php84 /usr/local/bin/php
```
