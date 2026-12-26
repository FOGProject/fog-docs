---
title: Stored Secret Key Missing or Wrong
aliases:
    - Stored secret key missing or wrong
    - stored.key missing
description: What to do when FOG says the stored secret key is missing or wrong, or AD joins, LDAP binds and storage node logins fail after a restore
context_id: stored-key-missing
tags:
    - troubleshooting
    - security
    - backup
---

# Stored secret key missing or wrong

>[!info] FOG 1.9 and later
>This page applies to FOG 1.9 and later.

## Symptom

FOG shows this [[management/web/dashboard#Notices|notice]] above every page:

```
Stored secret key missing or wrong
AD joins, LDAP binds, storage-node logins fail. Restore /etc/fog/pki/secrets/stored.key.
```

The FOG error log shows one of these lines:

```
A stored secret did not open. Is stored.key missing or from another server?
Stored secrets were not sealed: stored.key is missing.
Stored secrets were not sealed: stored.key does not open the canary. It is from another server.
```

Hosts can also fail to join the domain, LDAP users cannot sign in, and storage nodes cannot log in. This usually follows a server rebuild or a database restore.

## Cause

FOG encrypts stored passwords with `/etc/fog/pki/secrets/stored.key`. The database holds the encrypted passwords. The key is not in the database. The key file is missing, or it is the key of another server. See [[stored-secrets|Stored secrets and stored.key]].

## Fix

1. Find the saved copy of `/etc/fog/pki/secrets/stored.key` from the old server.
2. Put it back at `/etc/fog/pki/secrets/stored.key`. If the installer made a new key, replace it.
3. Set the owner to `root` and the web user's group, and the mode to `0640`.
4. Open the Dashboard, which checks again. The notice goes away.

## Workaround if the old key is lost

Type each password again, in the place where you first set it: the AD join password, the LDAP bind password, the storage node login, and each plugin credential. FOG stores each new value under the current key. A legacy FOG Client host that is refused needs its token reset.

Fixed in: FOG 1.9.0 adds the key. Earlier versions do not use it.
