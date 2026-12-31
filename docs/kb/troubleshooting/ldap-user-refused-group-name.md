---
title: LDAP User Refused After an Update — Group Name
aliases:
    - LDAP User Refused After an Update
    - LDAP group mapping no longer matches
description: Why a directory user can no longer sign in to FOG after the update to LDAP plugin v1.6.44, and how to correct the group mapping
context_id: ldap-user-refused-group-name
tags:
    - troubleshooting
    - ldap
    - authentication
---

# LDAP User Refused After an Update — Group Name

## Symptom

A person signed in to FOG with a directory account before the update. After the
update, FOG refuses the same user name and password.

## Cause

From LDAP plugin v1.6.44 on, a group mapping must be the exact name of the
group. Earlier versions also accepted a name that was only a part of the group's
DN. For example, a mapping `admins` also matched the group `fog-admins`.

## Fix

1. Open the server in **LDAP Management** and click the **Grants** tab. Correct
   each mapping that the page warns about.
2. Find the exact name of the person's group in your directory.
3. Open the mapped group in FOG and change its name to that exact name, or to
   the full DN of the group.
4. Let the person sign in again.

If the person had API tokens, enable them again on the account.

See [The group name must match exactly](https://docs.fogproject.org/en/latest/management/web/ldap/#the-group-name-must-match-exactly).
