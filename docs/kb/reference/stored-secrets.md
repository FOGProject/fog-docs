---
title: Stored Secrets and stored.key
aliases:
    - Stored Secrets
    - stored.key
    - Stored Secret Key
description: How FOG encrypts the passwords it stores, what the key file protects, and how to back it up and restore it
context_id: stored-secrets
tags:
    - reference
    - security
    - backup
    - pki
---

# Stored secrets and stored.key

>[!info] FOG 1.9 and later
>This page applies to FOG 1.9 and later. Earlier versions store these passwords as plain text.

FOG must send some passwords to other systems, so it cannot store them as hashes. Examples are the AD join password and the LDAP bind password. From FOG 1.9, FOG encrypts each of these passwords before it writes them to the database. The key file is `/etc/fog/pki/secrets/stored.key`. The key is not in the database.

A copy of the database alone, such as a backup or a dump, no longer gives away these passwords.

>[!warning] Back up stored.key now
>If you lose `stored.key`, every encrypted password is unreadable. You must type each one again. A database backup cannot replace the key file.

## What is encrypted

- The host AD join password, the host product key, and the host client token and public key.
- The storage node FTP password and key.
- The FTP, AD default, proxy, directory bind, node API, agent content and API ETag settings.
- The passwords and tokens that the bundled plugins store: LDAP, Directory Groups, OIDC, ntfy, Pushbullet, Slack and Windows Keys.

## What is not encrypted

| Value | Why |
|---|---|
| `FOG_STORAGENODE_MYSQLPASS` | The installer reads it with SQL on a storage node, and it is plain in each node's own config. |
| API tokens and the host info key | They are stored as hashes. A hash holds no password. |
| The Capone key (FOG 1.8 and earlier) | It is not a credential. FOG matches the hardware value in SQL. |

## What happens when the key is missing

FOG fails closed. A value that FOG cannot open reads as empty. FOG never sends the encrypted text to another system.

- AD joins and LDAP binds refuse to run.
- Storage node logins fail.
- A legacy FOG Client host is refused until you reset its token. The FOG server answers `#!ist` for that host.
- OIDC, ntfy, Pushbullet and Slack do not send or sign in.
- FOG shows the notice "Stored secret key missing or wrong" above every page. See [[management/web/dashboard#Notices|Notices]].

A key from another server is the same case as a missing key. FOG detects it with a known test value (the setting `FOG_STORED_SECRET_CHECK`).

## Back up the key

Copy the whole folder `/etc/fog/pki/secrets/` to a place that is not next to your database backups. A backup that holds both the key and the database protects nothing.

```
sudo tar -C /etc/fog/pki -czf fog-secrets-backup.tar.gz secrets
```

Keep the archive private. It holds every key that is in that folder. Do this once after the upgrade. The installer never replaces an existing key, so the key stays the same after that.

## Restore the key

Restore `stored.key` before you import the database, and before you run the installer on a rebuilt server.

1. Put the saved `secrets/` folder back at `/etc/fog/pki/secrets/`.
2. Make sure the file is `root:<web user>` with mode `0640`, and the folder is mode `0710`. The installer sets this when it runs.
3. Import the database.
4. Run the installer or the updater.

If the installer already made a new key, replace the new `stored.key` with the old one. Then open the Dashboard, which checks again. The notice goes away when the key opens the stored values.

If you cannot find the old key, type each password again: the AD join password, the LDAP bind password, and each storage node login.

## Downgrade

An older FOG version cannot read an encrypted value. Do not downgrade unless you also restore a database backup taken before the upgrade.

See also [[stored-key-missing|Stored secret key missing or wrong]] and [[pki-zones|FOG PKI Infrastructure]].
