---
title: The Legacy FOG Client or FOS Gets the Wrong AD Password or Product Key
aliases:
    - Domain join fails with the correct password on the legacy client
    - Imported product key stored as ciphertext
description: Why the legacy FOG Client and FOS could receive a garbled Active Directory password or product key, why a host import could store an encrypted key as ciphertext, the fixed-in version, and the workaround
context_id: stored-ad-password-or-key-sent-wrong
tags:
    - troubleshooting
    - hosts
    - active-directory
    - fog-client
---

# The Legacy FOG Client or FOS Gets the Wrong AD Password or Product Key

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2831)
>The fix is on `dev-branch` now, and in stable with the next release.
>FOG 1.7.1 and earlier 1.6 and 1.7 releases have the problem.

## Symptom

One of these happens:

- A host's domain join fails on the legacy FOG Client, or during imaging, with the correct password. The same password works with fog-agent.
- A product key fails to activate Windows.
- A product key that you imported in a host CSV shows as a long `hex|hex|hex` string, not as the key.

## Cause

FOG accepts a stored Active Directory password or product key in several forms: plain text, base64, or encrypted. The legacy client, FOS, the REST host output and the host import read these forms with a loose base64 test.

That test treated many plain values as base64. For example, the password `admin` was decoded to three unreadable bytes and sent in that form. An encrypted plain key was sent, or imported, as its ciphertext.

fog-agent already used a strict test, so it was not affected.

## What happens now

Every reader uses one strict decoder. A value counts as base64 only when it encodes back to exactly the same text. Plain values arrive as typed. Encrypted values arrive decrypted. A stored value that cannot be decrypted is treated as empty.

A plain value that is also valid base64, for example `QUJD`, still reads as base64. Do not store a plain password that is valid base64.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` is a supported update path. After the update, the legacy client and FOS receive the value as typed.

## The LDAP plugin

The LDAP plugin read its stored bind password with the same loose test. So a plain bind password such as `admin` was sent to the directory server as other bytes, and every LDAP sign-in failed with "Cannot bind to the LDAP server" in the web server's error log.

The fix is in FOGProject/fog-plugins#61. It works with every FOG 1.6 or later server, so an update of the plugins is enough. A server update is not necessary.

## Workaround for older versions

Store the Active Directory password and the product key base64-encoded, or encrypted the way the FOG web UI stores them. For an imported key, put the plain key in the CSV.
