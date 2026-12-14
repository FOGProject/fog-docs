---
title: A Page or Client Request Shows "wrong final block length"
aliases:
    - wrong final block length
    - Provider routines bad decrypt JSON error
description: Why a host page, a host list or a FOG client request stops with an openssl error in JSON, the fixed-in version, and what to do
context_id: wrong-final-block-length-error
tags:
    - troubleshooting
    - hosts
    - active-directory
    - fog-client
---

# A Page or Client Request Shows "wrong final block length"

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2796)
>The fix is on `dev-branch` now, and in stable with the next release.
>FOG 1.7.1 and earlier 1.6 and 1.7 releases have the problem.

## Symptom

A host edit page, a host list in the API, or a FOG client check-in stops.
The response holds only an openssl error in JSON, for example:

```
{"error":"error:1C80006B:Provider routines::wrong final block length"}
```

The error code and text can differ, for example `bad decrypt`.

## Cause

FOG stores a host's Active Directory password and Windows product key
encrypted. One host holds a stored value that looks encrypted but is damaged.
FOG could not decrypt it, printed the openssl error, and ended the whole
request. So one bad host stopped a full host list.

## What happens now

FOG treats a value it cannot decrypt as empty. The request continues. The
openssl error goes to the PHP error log, without the value.

The host shows an empty product key or Active Directory password. A save of
the host's **General** tab then clears the damaged product key.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` is a supported update path. After the
update, the page and the client request work again.

## Workaround for older versions

Find the host with the damaged value, and enter its Active Directory password
and product key again. Each value must be saved fresh, so FOG stores a good
encrypted copy.
