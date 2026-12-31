---
title: Login Page Hangs When an LDAP Directory Does Not Answer
aliases:
    - Login Page Hangs When an LDAP Directory Does Not Answer
    - FOG sign-in never finishes with LDAP
description: A directory that accepts the connection and does not answer holds the FOG login page
context_id: login-page-hangs-ldap
tags:
    - troubleshooting
    - ldap
    - authentication
---

# Login Page Hangs When an LDAP Directory Does Not Answer

## Symptom

A person signs in with a directory account. The login page does not answer. It
keeps loading.

## Cause

The LDAP server accepts the connection and then sends no answer. The LDAP plugin
set no time limit for that answer.

## Fixed in

fog-plugins v1.6.47 or later. FOG waits 10 seconds to connect and 60 seconds for
each answer. See
[Time limits](https://docs.fogproject.org/en/latest/management/web/ldap/#time-limits).

## Workaround

1. Sign in with a local FOG administrator account. FOG does not send the password
   of a local account to a directory.
2. Repair the directory, or change **LDAP Server Address** to a server that
   answers.
